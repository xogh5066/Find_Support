import engine from "../js/engine.js";
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const GOV24_BASE_URL = 'https://api.odcloud.kr/api/gov24/v3';
const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6시간 캐시

// 기존 data/programs.js를 기본(Fallback 및 교내·재단 보완용)으로 로드
const ctx = { window: {} };
vm.runInNewContext(
  readFileSync(new URL('../data/programs.js', import.meta.url), 'utf8'),
  ctx
);
export const BASE_PROGRAMS = Array.isArray(ctx.window.PROGRAMS) ? ctx.window.PROGRAMS.map(p => ({ ...p, dataKind: "demo" })) : [];

let cache = {
  fetchedAt: 0,
  programs: BASE_PROGRAMS,
  liveCount: 0,
  source: 'sample'
};

// ---------------------------------------------------------
// 1. 보조금24 응답 -> programs.js 스키마 정규화 헬퍼
// ---------------------------------------------------------

function mapCategory(field = '', name = '', purpose = '') {
  const text = `${field} ${name} ${purpose}`;
  if (/장학|학자금|등록금|수업료|교육비/.test(text)) return '장학금';
  if (/주거|월세|전세|임대|기숙사|보증금|주택/.test(text)) return '주거지원';
  if (/긴급|생계|위기|재난|의료비|체불/.test(text)) return '긴급지원';
  if (/교통|대중교통|정기권|통학/.test(text)) return '교통비 지원';
  return '생활비 지원';
}

function mapProvider(orgType = '', orgName = '') {
  if (orgName.includes('재단')) return '재단';
  if (/대학교|대학|교육청|학교/.test(orgName) || orgType.includes('교육청')) return '학교';
  if (orgType.includes('지방자치단체') || /(특별시|광역시|특별자치시|도|시|군|구)$/.test(orgName)) return '지자체';
  if (orgType.includes('중앙행정기관') || /(부|처|청|위원회)$/.test(orgName)) return '중앙정부';
  return '민간기관';
}

export function gov24Location(title, serviceArea, orgName) {
  const primary = `${serviceArea || ''} ${title || ''}`;
  const at = (text, names) => names.some(n => new RegExp(`(?:^|[^가-힣])${n}(?=$|[^가-힣]|\\s*시|\\s*도)`).test(text));
  function parse(text) {
    const provinces = Object.keys(engine.DISTRICTS).filter(k => at(text,[k,...(engine.locationAliases[k] || [])]));
    const pairs = Object.entries(engine.DISTRICTS).flatMap(([k,ds])=>ds.filter(d=>at(text,[d])).map(d=>[k,d]));
    if (!provinces.length) for (const [k,d] of pairs) if (pairs.filter(x=>x[1]===d).length===1 && !provinces.includes(k)) provinces.push(k);
    const districts = Object.fromEntries(provinces.map(k=>[k,pairs.filter(x=>x[0]===k).map(x=>x[1])]));
    return {locations:provinces,locationDistricts:districts};
  }
  if (/^(전국|전국 대상|전국 공통)$/.test(String(serviceArea || '').trim())) return {locations:['전국'],locationDistricts:{}};
  const result=parse(primary);
  const org=parse(orgName);
  if (!result.locations.length && org.locations.length===1) {
    const k=org.locations[0];
    result.locations.push(k);
    result.locationDistricts[k]=engine.DISTRICTS[k].filter(d=>at(primary,[d]));
    if (!result.locationDistricts[k].length) result.locationDistricts[k]=org.locationDistricts[k];
  }
  return result;
}

function mapStatuses(target = '', name = '') {
  const text = `${target} ${name}`;
  const statuses = new Set();
  if (/고등학생|청소년/.test(text)) statuses.add('고등학생');
  if (/대학생|재학생|학부생/.test(text)) statuses.add('대학생');
  if (/대학원생|석사|박사/.test(text)) statuses.add('대학원생');
  if (/휴학생/.test(text)) statuses.add('휴학생');
  if (/취업준비|구직|미취업|청년|졸업/.test(text)) statuses.add('졸업·취업준비');

  // 특정 신분이 명시되지 않은 청년/일반 지원사업은 대학생·취준생 모두 포함
  if (statuses.size === 0) {
    return ['대학생', '대학원생', '휴학생', '졸업·취업준비'];
  }
  return [...statuses];
}

function parseDates(raw = '') {
  const text = String(raw || '').trim();
  const recurring = !text || /상시|수시|연중/.test(text);
  const matches = [...text.matchAll(/(20\d{2})[.\-/년\s]+(\d{1,2})[.\-/월\s]+(\d{1,2})/g)];

  const fmt = (m) => `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  if (matches.length >= 2) {
    return { applyStart: fmt(matches[0]), applyEnd: fmt(matches[matches.length - 1]), recurring: false };
  }
  if (matches.length === 1) {
    return { applyStart: null, applyEnd: fmt(matches[0]), recurring: false };
  }
  return { applyStart: null, applyEnd: null, recurring };
}

function parseDocs(raw = '') {
  const text = String(raw || '').trim();
  if (!text || ['-', '없음', '해당없음'].includes(text)) {
    return [{ name: '신분증 및 신청서', how: '공식 신청 페이지 또는 접수처 안내 확인' }];
  }
  const items = text
    .split(/[,/\n•·▪]+/)
    .map((s) => s.replace(/^\d+\.\s*/, '').trim())
    .filter((s) => s.length >= 2 && s.length <= 40)
    .slice(0, 6);

  if (items.length === 0) {
    return [{ name: text.slice(0, 35), how: '공고 상세 안내에 따라 발급·제출' }];
  }
  return items.map((name) => ({
    name,
    how: name.includes('등본') || name.includes('가족관계')
      ? '정부24 또는 주민센터 발급'
      : name.includes('소득') || name.includes('건강보험')
        ? '홈택스 또는 국민건강보험공단 발급'
        : name.includes('재학') || name.includes('성적')
          ? '학교 포털 또는 증명서 발급기 출력'
          : '공식 안내에 따라 준비'
  }));
}

function normalizeGov24Item(item, detail = {}, todayStr) {
  const serviceId = String(item['서비스ID'] || detail['서비스ID'] || '');
  const rawName = String(item['서비스명'] || detail['서비스명'] || '지원사업').trim();
  const purpose = String(item['서비스목적요약'] || detail['서비스목적'] || '').trim();
  const orgName = String(item['소관기관명'] || detail['소관기관명'] || '관계기관').trim();
  const targetText = String(detail['지원대상'] || item['지원대상'] || '').trim();
  const criteriaText = String(detail['선정기준'] || item['선정기준'] || '').trim();
  const benefitText = String(detail['지원내용'] || item['지원내용'] || purpose).trim();
  const combinedCriteria = `${targetText} ${criteriaText}`;

  const ageMatch = combinedCriteria.match(/만?\s*(\d{2})\s*세\s*[~～\-]\s*만?\s*(\d{2})\s*세/);
  const { applyStart, applyEnd, recurring } = parseDates(detail['신청기한'] || item['신청기한']);

  const householdTypes = [];
  if (/1인\s*가구|단독가구/.test(combinedCriteria)) householdTypes.push('1인 가구');
  if (/한부모/.test(combinedCriteria)) householdTypes.push('한부모 가정');

  return {
    id: `gov24-${serviceId}`,
    name: `[실시간] ${rawName}`,
    category: mapCategory(item['서비스분야'], rawName, purpose),
    provider: mapProvider(item['소관기관유형'], orgName),
    org: orgName,
    amount: benefitText.replace(/\s+/g, ' ').slice(0, 65) || '상세 공고 확인',
    regionInput: {'지원대상':targetText,'선정기준':criteriaText,'서비스 참고 지역':String(detail['서비스 참고 지역'] || item['서비스 참고 지역'] || detail['서비스지역'] || item['서비스지역'] || ''),'문의처':String(detail['문의처'] || item['문의처'] || '')},
    statuses: mapStatuses(targetText, rawName),
    regions: null,
    needsReview: true,
    ...gov24Location(rawName, detail['서비스 참고 지역'] || item['서비스 참고 지역'] || detail['서비스지역'] || item['서비스지역'], orgName),
    grades: null,
    minAge: ageMatch ? Number(ageMatch[1]) : null,
    maxAge: ageMatch ? Number(ageMatch[2]) : null,
    minGpa: null,
    employment: /미취업|구직자|실업자/.test(combinedCriteria) ? 'unemployed' : 'any',
    householdTypes: householdTypes.length > 0 ? householdTypes : null,
    incomeLimits: null,
    extraPerMember: 0,
    applyStart,
    applyEnd,
    recurring,
    updatedAt: todayStr,
    url: detail['온라인신청사이트URL'] || item['상세조회URL'] || `https://www.gov.kr/portal/rcvfvrSvc/dtlEx/${serviceId}`,
    channel: String(detail['신청방법'] || item['신청방법'] || '온라인 또는 방문 신청').slice(0, 40),
    reviewer: `${orgName} (${(criteriaText || targetText || '자격 요건 심사').slice(0, 45)})`,
    docs: parseDocs(detail['구비서류']),
    steps: ['지원 대상 및 선정기준 확인', '신청 채널 접수', '구비서류 제출', '심사 후 지원 지급'],
    rejectReasons: ['지원 대상 및 소득·거주 요건 미충족', '신청 기한 초과', '구비서류 누락']
  };
}

// ---------------------------------------------------------
// 2. 공공데이터포털 API 수집 및 캐싱
// ---------------------------------------------------------

async function fetchDetail(apiKey, serviceId) {
  const url = `${GOV24_BASE_URL}/serviceDetail?serviceKey=${encodeURIComponent(apiKey)}&page=1&perPage=1&cond%5B%EC%84%9C%EB%B9%84%EC%8A%A4ID%3A%3AEQ%5D=${encodeURIComponent(serviceId)}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return {};
    const body = await res.json();
    return Array.isArray(body?.data) && body.data[0] ? body.data[0] : {};
  } catch {
    return {};
  }
}

export async function getPrograms(forceRefresh = false) {
  const apiKey = (process.env.GOV24_API_KEY || '').trim();
  if (!apiKey) {
    return { programs: BASE_PROGRAMS, liveCount: 0, source: 'sample', fetchedAt: null };
  }

  const now = Date.now();
  if (!forceRefresh && cache.liveCount > 0 && now - cache.fetchedAt < CACHE_TTL_MS) {
    return cache;
  }

  const todayStr = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
  const keywords = ['장학', '월세', '전세', '보증금', '청년', '긴급', '생활비', '교통비', '통학'];
  
  try {
    // 지역명 검색은 공고명에 지역을 명시한 공고를 보완한다 (거주 자격 아님).
    const regionalTerms = Object.keys(engine.DISTRICTS);
    const queries = [...keywords.flatMap(kw => [1, 2, 3].map(page => [kw,page])), ...regionalTerms.map(kw => [kw,1])];
    const listResponses = [];
    const lookup = async ([kw,page]) => {
        try {
        const url = `${GOV24_BASE_URL}/serviceList?serviceKey=${encodeURIComponent(apiKey)}&page=${page}&perPage=40&cond%5B%EC%84%9C%EB%B9%84%EC%8A%A4%EB%AA%85%3A%3ALIKE%5D=${encodeURIComponent(kw)}`;
        const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
        if (!res.ok) return [];
        const body = await res.json();
        return Array.isArray(body?.data) ? body.data : [];
        } catch { return []; }
    };
    for (let i=0; i<queries.length; i+=12) listResponses.push(...await Promise.all(queries.slice(i,i+12).map(lookup)));

    // 중복 서비스ID 제거 후 최대 24건 상세 조회
    const uniqueMap = new Map();
    for (const rows of listResponses) {
      for (const row of rows) {
        const id = String(row['서비스ID'] || '');
        if (id && !uniqueMap.has(id)) uniqueMap.set(id, row);
      }
    }
    const targets = [...uniqueMap.values()];
    if (!targets.length && cache.liveCount) return cache;
    const details = await Promise.all(
      targets.slice(0, 24).map((item) => fetchDetail(apiKey, String(item['서비스ID'])))
    );

    const livePrograms = targets.map((item, idx) =>
      normalizeGov24Item(item, details[idx] || {}, todayStr)
    );

    // 실시간 공공데이터를 상단에 배치하고 기존 샘플(교내·민간재단 등)을 하단에 병합
    const merged = [...livePrograms, ...BASE_PROGRAMS];
    cache = {
      fetchedAt: now,
      programs: merged,
      liveCount: livePrograms.length,
      source: livePrograms.length > 0 ? 'gov24+sample' : 'sample'
    };
    return cache;
  } catch (err) {
    console.warn('[gov24] fetch_failed, fallback to cached/sample:', err.message);
    return cache;
  }
}
