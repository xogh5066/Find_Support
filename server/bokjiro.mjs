const NATIONAL_BASE_URL = 'https://apis.data.go.kr/B554287/NationalWelfareInformationsV001';
const LOCAL_BASE_URL = 'https://apis.data.go.kr/B554287/LocalGovernmentWelfareInformations';
const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6시간 캐시

let cache = {
  fetchedAt: 0,
  programs: [],
  nationalCount: 0,
  localCount: 0
};

// ---------------------------------------------------------
// 1. 순수 JS 경량 XML 파싱 헬퍼 (외부 라이브러리 불필요)
// ---------------------------------------------------------

function decodeXmlText(str = '') {
  return String(str)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractBlocks(xml, tagName) {
  const regex = new RegExp(`<${tagName}>([\\s\\S]*?)<\\/${tagName}>`, 'g');
  const results = [];
  let match;
  while ((match = regex.exec(xml)) !== null) {
    results.push(match[1]);
  }
  return results;
}

function extractTag(xml, tagName) {
  const regex = new RegExp(`<${tagName}>([\\s\\S]*?)<\\/${tagName}>`);
  const match = xml.match(regex);
  return match ? decodeXmlText(match[1]) : '';
}

// ---------------------------------------------------------
// 2. 복지로 XML 필드 -> programs.js 스키마 정규화
// ---------------------------------------------------------

function mapCategory(thema = '', name = '', summary = '') {
  const text = `${thema} ${name} ${summary}`;
  if (/장학|학자금|등록금|교육비|수업료/.test(text)) return '장학금';
  if (/주거|월세|전세|임대|보증금|주택/.test(text)) return '주거지원';
  if (/긴급|생계|위기|재난|의료비|실직/.test(text)) return '긴급지원';
  if (/교통|통학|정기권/.test(text)) return '교통비 지원';
  return '생활비 지원';
}

function mapRegions(ctpvNm = '', sggNm = '', orgName = '') {
  const regionMap = [
    ['서울', '서울'], ['부산', '부산'], ['대구', '대구'], ['인천', '인천'],
    ['광주', '광주'], ['대전', '대전'], ['울산', '울산'], ['세종', '세종'],
    ['경기', '경기'], ['강원', '강원'], ['충북', '충북'], ['충청북', '충북'],
    ['충남', '충남'], ['충청남', '충남'], ['전북', '전북'], ['전라북', '전북'],
    ['전남', '전남'], ['전라남', '전남'], ['경북', '경북'], ['경상북', '경북'],
    ['경남', '경남'], ['경상남', '경남'], ['제주', '제주']
  ];
  const combined = `${ctpvNm} ${sggNm} ${orgName}`;
  const found = new Set();
  for (const [kw, shortName] of regionMap) {
    if (combined.includes(kw)) found.add(shortName);
  }
  return found.size > 0 ? [...found] : ['전국'];
}

function mapStatuses(lifeArray = '', targetText = '', name = '') {
  const text = `${lifeArray} ${targetText} ${name}`;
  const statuses = new Set();
  if (/청소년|고등학생/.test(text)) statuses.add('고등학생');
  if (/대학생|재학생/.test(text)) statuses.add('대학생');
  if (/대학원생/.test(text)) statuses.add('대학원생');
  if (/휴학생/.test(text)) statuses.add('휴학생');
  if (/청년|취업|구직|미취업/.test(text)) statuses.add('졸업·취업준비');

  if (statuses.size === 0) {
    return ['고등학생', '대학생', '대학원생', '휴학생', '졸업·취업준비'];
  }
  return [...statuses];
}

function parseBokjiroDocs(detailXml = '') {
  const formBlocks = extractBlocks(detailXml, 'basfrmList');
  const names = formBlocks
    .map((block) => extractTag(block, 'servSeDetailNm'))
    .filter((n) => n && n.length >= 2 && n.length <= 40)
    .slice(0, 6);

  if (names.length === 0) {
    return [{ name: '신분증 및 복지서비스 신청서', how: '복지로 온라인 또는 읍·면·동 행정복지센터 안내 확인' }];
  }
  return names.map((name) => ({
    name,
    how: '복지로 신청 페이지 서식 다운로드 또는 행정복지센터 비치'
  }));
}

function normalizeBokjiroItem(itemXml, detailXml = '', scope = 'national', todayStr) {
  const servId = extractTag(itemXml, 'servId');
  const rawName = extractTag(itemXml, 'servNm') || '복지서비스';
  const summary = extractTag(itemXml, 'servDgst');
  const thema = extractTag(itemXml, 'intrsThemaArray');
  const lifeArray = extractTag(itemXml, 'lifeArray');
  const householdRaw = extractTag(itemXml, 'trgterIndvdlArray');

  const isLocal = scope === 'local';
  const ctpvNm = extractTag(itemXml, 'ctpvNm');
  const sggNm = extractTag(itemXml, 'sggNm');
  const deptNm = extractTag(itemXml, 'bizChrDeptNm');
  const ministryNm = extractTag(itemXml, 'jurMnofNm');

  const orgName = isLocal
    ? [ctpvNm, sggNm, deptNm].filter(Boolean).join(' ') || '지방자치단체'
    : ministryNm || '보건복지부·관계부처';

  const targetText = extractTag(detailXml, 'tgtrDtlCn') || summary;
  const criteriaText = extractTag(detailXml, 'slctCritCn');
  const benefitText = extractTag(detailXml, 'alwServCn') || summary;
  const applyMethod = extractTag(detailXml, 'aplyMtdDc') ||
    (extractTag(itemXml, 'onapPsbltYn') === 'Y' ? '복지로 온라인 또는 행정복지센터 방문 신청' : '행정복지센터 방문 신청');

  const combined = `${targetText} ${criteriaText}`;
  const ageMatch = combined.match(/만?\s*(\d{2})\s*세\s*[~～\-]\s*만?\s*(\d{2})\s*세/);

  const householdTypes = [];
  if (/1인\s*가구|단독가구/.test(`${householdRaw} ${combined}`)) householdTypes.push('1인 가구');
  if (/한부모/.test(`${householdRaw} ${combined}`)) householdTypes.push('한부모 가정');

  const detailLink = extractTag(itemXml, 'servDtlLink') ||
    `https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52011M.do?wlfareInfoId=${servId}`;

  return {
    id: `bokjiro-${scope}-${servId}`,
    name: `[복지로] ${rawName}`,
    category: mapCategory(thema, rawName, summary),
    provider: isLocal ? '지자체' : '중앙정부',
    org: orgName,
    amount: benefitText.slice(0, 65) || '상세 기준 확인',
    regionInput: {'지원대상':extractTag(detailXml,'tgtrDtlCn'),'선정기준':criteriaText},
    statuses: mapStatuses(lifeArray, targetText, rawName),
    regions: isLocal ? mapRegions(ctpvNm, sggNm, orgName) : ['전국'],
    grades: null,
    minAge: ageMatch ? Number(ageMatch[1]) : null,
    maxAge: ageMatch ? Number(ageMatch[2]) : null,
    minGpa: null,
    employment: /미취업|구직|실직/.test(combined) ? 'unemployed' : 'any',
    householdTypes: householdTypes.length > 0 ? householdTypes : null,
    incomeLimits: null,
    extraPerMember: 0,
    applyStart: null,
    applyEnd: null,
    recurring: true,
    updatedAt: todayStr,
    url: detailLink,
    channel: applyMethod.slice(0, 40),
    reviewer: `${orgName} (${(criteriaText || targetText || '복지 자격 심사').slice(0, 45)})`,
    docs: parseBokjiroDocs(detailXml),
    steps: ['지원대상 및 선정기준 확인', '복지로 또는 행정복지센터 신청', '소득·재산 조사 및 심사', '지원 결정 및 급여 지급'],
    rejectReasons: ['소득인정액 선정기준 초과', '가구원 및 거주 요건 미충족', '타 복지급여 중복 수혜 제한']
  };
}

// ---------------------------------------------------------
// 3. 중앙부처 + 지자체 복지서비스 비동기 수집 및 캐싱
// ---------------------------------------------------------

async function fetchDetailXml(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    return res.ok ? await res.text() : '';
  } catch {
    return '';
  }
}

export async function getBokjiroPrograms(forceRefresh = false) {
  // 별도 키(BOKJIRO_API_KEY)가 없으면 기존 공공데이터포털 키(GOV24_API_KEY)를 공통 사용
  const apiKey = (process.env.BOKJIRO_API_KEY || process.env.GOV24_API_KEY || '').trim();
  if (!apiKey) {
    return { programs: [], nationalCount: 0, localCount: 0, fetchedAt: null };
  }

  const now = Date.now();
  if (!forceRefresh && cache.programs.length > 0 && now - cache.fetchedAt < CACHE_TTL_MS) {
    return cache;
  }

  const todayStr = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
  const keywords = ['긴급', '청년', '주거', '월세', '장학', '생활비', '교통비'];

  try {
    // 중앙부처 & 지자체 목록 병렬 호출
    const tasks = keywords.flatMap(kw => [1, 2, 3].flatMap(page => [
      fetch(`${NATIONAL_BASE_URL}/NationalWelfarelistV001?serviceKey=${encodeURIComponent(apiKey)}&callTp=L&pageNo=${page}&numOfRows=30&srchKeyCode=003&searchWrd=${encodeURIComponent(kw)}`, { signal: AbortSignal.timeout(8000) })
        .then(async (r) => ({ scope: 'national', xml: r.ok ? await r.text() : '' }))
        .catch(() => ({ scope: 'national', xml: '' })),
      fetch(`${LOCAL_BASE_URL}/LcgvWelfarelist?serviceKey=${encodeURIComponent(apiKey)}&pageNo=${page}&numOfRows=30&srchKeyCode=003&searchWrd=${encodeURIComponent(kw)}`, { signal: AbortSignal.timeout(8000) })
        .then(async (r) => ({ scope: 'local', xml: r.ok ? await r.text() : '' }))
        .catch(() => ({ scope: 'local', xml: '' }))
    ]));

    const responses = await Promise.all(tasks);
    const uniqueItems = new Map();

    for (const { scope, xml } of responses) {
      if (!xml) continue;
      for (const itemXml of extractBlocks(xml, 'servList')) {
        const servId = extractTag(itemXml, 'servId');
        const key = `${scope}:${servId}`;
        if (servId && !uniqueItems.has(key)) {
          uniqueItems.set(key, { scope, servId, itemXml });
        }
      }
    }

    const targets = [...uniqueItems.values()];
    const detailTargets = [...targets.filter(t => t.scope === 'local').slice(0, 12), ...targets.filter(t => t.scope === 'national').slice(0, 8)];

    // 상세 정보(선정기준, 지원대상, 구비서류) 병렬 조회
    const details = await Promise.all(
      detailTargets.map(({ scope, servId }) => {
        const detailUrl = scope === 'national'
          ? `${NATIONAL_BASE_URL}/NationalWelfaredetailedV001?serviceKey=${encodeURIComponent(apiKey)}&callTp=D&servId=${encodeURIComponent(servId)}`
          : `${LOCAL_BASE_URL}/LcgvWelfaredetailed?serviceKey=${encodeURIComponent(apiKey)}&servId=${encodeURIComponent(servId)}`;
        return fetchDetailXml(detailUrl);
      })
    );

    const detailByItem = new Map(detailTargets.map((t, i) => [t, details[i]]));
    const programs = targets.map(t =>
      normalizeBokjiroItem(t.itemXml, detailByItem.get(t) || '', t.scope, todayStr)
    );

    const nationalCount = programs.filter((p) => p.id.startsWith('bokjiro-national-')).length;
    const localCount = programs.filter((p) => p.id.startsWith('bokjiro-local-')).length;

    if (programs.length > 0) {
      cache = { fetchedAt: now, programs, nationalCount, localCount };
    }
    return cache;
  } catch (err) {
    console.warn('[bokjiro] fetch_failed, fallback to cached:', err.message);
    return cache;
  }
}
