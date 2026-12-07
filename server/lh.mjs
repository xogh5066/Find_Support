const LH_NOTICE_URL = 'https://apis.data.go.kr/B552555/lhLeaseNoticeInfo1/lhLeaseNoticeInfo1';
const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6시간 캐시

let cache = {
  fetchedAt: 0,
  programs: []
};

function mapLhRegion(cnpNm = '') {
  const regionMap = [
    ['서울', '서울'], ['부산', '부산'], ['대구', '대구'], ['인천', '인천'],
    ['광주', '광주'], ['대전', '대전'], ['울산', '울산'], ['세종', '세종'],
    ['경기', '경기'], ['강원', '강원'], ['충북', '충북'], ['충청북', '충북'],
    ['충남', '충남'], ['충청남', '충남'], ['전북', '전북'], ['전라북', '전북'],
    ['전남', '전남'], ['전라남', '전남'], ['경북', '경북'], ['경상북', '경북'],
    ['경남', '경남'], ['경상남', '경남'], ['제주', '제주']
  ];
  for (const [kw, shortName] of regionMap) {
    if (cnpNm.includes(kw)) return [shortName];
  }
  return ['전국'];
}

function formatLhDate(raw = '') {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.length !== 8) return null;
  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
}

function normalizeLhItem(item, todayStr) {
  const noticeId = String(item.PAN_ID || item.AIS_TP_CD || Math.random().toString(36).slice(2, 8));
  const title = String(item.PAN_NM || 'LH 임대주택 모집공고').trim();
  const typeName = String(item.AIS_TP_CD_NM || '공공임대').trim();
  const regionName = String(item.CNP_CD_NM || '전국').trim();
  const statusText = String(item.PAN_SS || '공고중').trim();

  const applyStart = formatLhDate(item.PAN_NT_ST_DT);
  const applyEnd = formatLhDate(item.CLSG_DT);

  return {
    id: `lh-${noticeId}`,
    name: `[LH주거] ${title}`,
    category: '주거지원',
    provider: '중앙정부',
    org: `한국토지주택공사 (${regionName})`,
    amount: `${typeName} · 현재 상태: ${statusText}`,
    regionInput: {'공급 지역':String(item.CNP_CD_NM || '')},
    statuses: ['대학생', '대학원생', '휴학생', '졸업·취업준비'],
    regions: mapLhRegion(regionName),
    grades: null,
    minAge: 19,
    maxAge: 39,
    minGpa: null,
    employment: 'any',
    householdTypes: null,
    incomeLimits: null,
    extraPerMember: 0,
    applyStart,
    applyEnd,
    recurring: !applyEnd,
    updatedAt: todayStr,
    url: item.DTL_URL || 'https://apply.lh.or.kr',
    channel: 'LH 청약플러스 온라인 신청',
    reviewer: '한국토지주택공사 (소득·자산·무주택 요건 심사)',
    docs: [
      { name: '주민등록등본 및 가족관계증명서', how: '정부24 온라인 무료 발급' },
      { name: '재학증명서 또는 졸업증명서', how: '학교 포털 발급 (청년·대학생 계층 신청 시)' },
      { name: '소득·자산 증빙서류', how: 'LH 청약플러스 공고문 첨부 안내에 따라 제출' }
    ],
    steps: [
      'LH 청약플러스에서 공고문 및 공급형별 확인',
      '무주택·소득·자산 자격 기준 점검',
      '청약 접수 기간 내 온라인 신청',
      '서류제출 대상자 발표 후 증빙 제출'
    ],
    rejectReasons: [
      '본인 또는 세대구성원 주택 소유',
      '계층별 소득·총자산 기준 초과',
      '서류 제출 기한 내 미제출'
    ]
  };
}

export async function getLhPrograms(forceRefresh = false) {
  const apiKey = (process.env.LH_API_KEY || process.env.GOV24_API_KEY || '').trim();
  if (!apiKey) return { programs: [], count: 0, fetchedAt: null };

  const now = Date.now();
  if (!forceRefresh && cache.programs.length > 0 && now - cache.fetchedAt < CACHE_TTL_MS) {
    return cache;
  }

  const todayStr = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());

  try {
    // 공고중(PAN_SS=공고중)인 행복주택·전세임대 등 최신 모집공고 10건 조회
    const pages = await Promise.allSettled([1, 2, 3, 4].map(async page => {
      const url = `${LH_NOTICE_URL}?serviceKey=${encodeURIComponent(apiKey)}&PG_SZ=10&PAGE=${page}&PAN_SS=${encodeURIComponent('공고중')}&_type=json`;
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) return [];
      const body = await res.json();
      const block = Array.isArray(body) ? body.find(x => Array.isArray(x?.dsList)) : null;
      const rows = block?.dsList || body?.response?.body?.items?.item || [];
      return Array.isArray(rows) ? rows : [rows];
    }));
    const rows = pages.flatMap(p => p.status === 'fulfilled' ? p.value : []);
    const normalized = rows.filter(r => r?.PAN_NM && r.PAN_ID).map(r => normalizeLhItem(r, todayStr));
    const distinct = [...new Map(normalized.map(p => [p.id, p])).values()];
    if (normalized.length > 0) {
      cache = { fetchedAt: now, programs: distinct, count: distinct.length };
    }
    return cache;
  } catch (err) {
    console.warn('[lh] fetch_failed, fallback to cached:', err.message);
    return cache;
  }
}
