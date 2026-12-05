#!/usr/bin/env node
/*
 * 공공데이터 → data/programs.js 빌드 스크립트 (외부 패키지 없음, Node 18+)
 *
 * 사용법
 *  1) 중앙부처복지서비스 API 수집 (공공데이터포털 인증키 필요)
 *     SERVICE_KEY=<Decoding 인증키> node scripts/build-data.mjs --welfare --max 200
 *     · 원본 XML은 data/raw/welfare/ 에 저장되며, 이미 있으면 다시 받지 않습니다 (--refresh 로 강제 갱신)
 *  2) 한국장학재단 학자금지원정보 CSV 가져오기 (data.go.kr에서 내려받은 파일)
 *     node scripts/build-data.mjs --csv data/raw/scholarship.csv
 *  3) 저장된 원본만으로 다시 만들기
 *     node scripts/build-data.mjs
 *
 * 옵션
 *  --raw-dir <dir>     원본 캐시 위치 (기본: data/raw)
 *  --out <file>        출력 파일 (기본: data/programs.js)
 *  --overrides <file>  검수 정보 파일 (기본: data/overrides.json)
 *
 * 흐름: 원본(XML/CSV) → 정규화 → overrides.json 병합 → programs.js
 * 주의: API 상세 응답의 필드명과 요청변수명은 명세 확인 전 추정값입니다. (아래 DETAIL_KEYS, DETAIL_ID_PARAM)
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = parseArgs(process.argv.slice(2));
const RAW_DIR = path.resolve(ROOT, args["raw-dir"] || "data/raw");
const OUT = path.resolve(ROOT, args.out || "data/programs.js");
const OVERRIDES_FILE = path.resolve(ROOT, args.overrides || "data/overrides.json");

const WELFARE_URL = "https://apis.data.go.kr/B554287/NationalWelfareInformations";
const DETAIL_ID_PARAM = "servId"; // TODO: 상세조회 요청변수명을 data.go.kr 명세와 대조
const PAGE_SIZE = 100;

// 상세 응답에서 쓸 필드 후보 (명세 확인 후 맞는 이름만 남기세요)
const DETAIL_KEYS = {
  target: ["sprtTrgtCn", "tgtrDtlCn", "slctCritCn"],
  howto: ["aplyMtdCn", "aplyMtdDtlCn"],
  amount: ["alwServCn", "sprtCycNm"],
  period: ["aplyPrdCn", "aplyPrd"]
};

const CATEGORY_RULES = [
  [/장학|학자금/, "장학금"],
  [/주거|주택|월세|전세|임대|보증금|기숙사/, "주거지원"],
  [/긴급|위기|응급|재난|의료비/, "긴급지원"],
  [/교통|버스|정기권|대중교통/, "교통비 지원"],
  [/생활|생계|수당|급여|식료품/, "생활비 지원"]
];

const STATUS_RULES = [
  [/고등학생|고교/, "고등학생"],
  [/대학원/, "대학원생"],
  [/대학생|재학/, "대학생"],
  [/휴학/, "휴학생"],
  [/졸업|취업준비|구직/, "졸업·취업준비"]
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pad = (n) => String(n).padStart(2, "0");

/* ---------- 공통 유틸 ---------- */

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) continue;
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) out[a.slice(2)] = true;
    else { out[a.slice(2)] = next; i++; }
  }
  return out;
}

async function exists(p) {
  try { await fs.access(p); return true; } catch { return false; }
}

async function readJson(file, fallback) {
  if (!(await exists(file))) return fallback;
  let text = await fs.readFile(file, "utf8");
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1); // Windows 편집기의 BOM 제거
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`${path.basename(file)} 형식 오류: ${e.message}`);
  }
}

function decodeXml(s) {
  return s
    .replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, "$1")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'").replace(/&amp;/g, "&").trim();
}

// 리프 태그만 추출 (값에 '<'가 없거나 CDATA인 경우)
function flatTags(xml) {
  const o = {};
  for (const m of xml.matchAll(/<([A-Za-z_]\w*)>((?:<!\[CDATA\[[\s\S]*?\]\]>)|[^<]*)<\/\1>/g)) {
    if (!(m[1] in o)) o[m[1]] = decodeXml(m[2]);
  }
  return o;
}

// 목록 응답의 항목 블록 (<servList> 또는 <item>)
function xmlItems(xml) {
  return [...xml.matchAll(/<(item|servList)>([\s\S]*?)<\/\1>/g)].map((m) => flatTags(m[2]));
}

function parsePeriod(text = "") {
  const dates = [...text.matchAll(/(\d{4})\s*[.\-\/년]\s*(\d{1,2})\s*[.\-\/월]\s*(\d{1,2})/g)]
    .map((m) => `${m[1]}-${pad(m[2])}-${pad(m[3])}`);
  if (dates.length >= 2) return { start: dates[0], end: dates[1] };
  if (dates.length === 1) return { start: null, end: dates[0] };
  return { start: null, end: null };
}

const ymd = (s) => {
  if (!s) return null;
  if (/^\d{8}$/.test(s)) return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  return null;
};

const inferCategory = (text) => {
  const hit = CATEGORY_RULES.find(([re]) => re.test(text));
  return hit ? hit[1] : null;
};

const inferStatuses = (text) => STATUS_RULES.filter(([re]) => re.test(text)).map(([, s]) => s);

function providerOf(org) {
  if (/한국장학재단|교육부|보건복지부|고용노동부|국토교통부|부$|청$|처$/.test(org)) return "중앙정부";
  if (/대학교|대학|학교/.test(org)) return "학교";
  if (/재단|장학회|장학/.test(org)) return "재단";
  if (/특별시|광역시|도청|시청|군청|구청|시$|군$|도$|구$/.test(org)) return "지자체";
  return "민간기관";
}

// 카드 상단 표시용 지원 금액 요약 (원본은 benefitDetail에 보존)
function summarizeAmount(rawText) {
  if (!rawText) return "공고 원문 확인";
  const clean = String(rawText)
    .replace(/[○ㅇ◦●•\-*·]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const moneyMatch = clean.match(
    /((?:최대|연|월|총|약)?\s*\d[\d,.]*\s*(?:만\s*원|억\s*원|천\s*원|원|%)(?:\s*(?:이내|한도|지원|지급|감면|할인))?)/
  );
  if (moneyMatch) {
    return moneyMatch[1].trim();
  }

  const firstSentence = clean.split(/[.。]\s*/)[0];
  return firstSentence.length > 35 ? firstSentence.slice(0, 35) + "…" : firstSentence;
}

// 엔진이 요구하는 전체 필드 기본값 (자격 규칙은 원문 검수 전까지 비워 둔다)
function baseProgram() {
  return {
    statuses: null, regions: null, grades: null, minAge: null, maxAge: null, minGpa: null,
    employment: "any", householdTypes: null, incomeLimits: null, extraPerMember: 0,
    applyStart: null, applyEnd: null, recurring: false, updatedAt: null,
    docs: [{ name: "제출서류는 공고 원문 확인", how: "원문 링크의 신청방법 참고" }],
    steps: ["공고 원문 확인", "자격 확인", "신청"],
    rejectReasons: [],
    needsReview: true
  };
}

/* ---------- 중앙부처복지서비스 API ---------- */

async function callWelfare(key, params) {
  const qs = new URLSearchParams({ serviceKey: key, ...params });
  const res = await fetch(`${WELFARE_URL}?${qs.toString()}`);
  const text = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const code = text.match(/<resultCode>([^<]+)</) || text.match(/<returnReasonCode>([^<]+)</);
  if (code && !["00", "0", "NORMAL_CODE"].includes(code[1])) {
    const msg = (text.match(/<resultMsg>([^<]+)</) || text.match(/<returnAuthMsg>([^<]+)</) || [])[1];
    throw new Error(`API 오류 ${code[1]} ${msg || ""}`.trim());
  }
  await sleep(150); // 호출 간격
  return text;
}

async function cachedOrFetch(file, fetcher, refresh) {
  if (!refresh && (await exists(file))) return fs.readFile(file, "utf8");
  const text = await fetcher();
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, text, "utf8");
  return text;
}

async function syncWelfare(key, max, refresh) {
  const dir = path.join(RAW_DIR, "welfare");
  let fetched = 0;
  let failed = 0;
  let total = Infinity;
  for (let page = 1; (page - 1) * PAGE_SIZE < Math.min(total, max); page++) {
    const xml = await cachedOrFetch(
      path.join(dir, `list-${page}.xml`),
      () => callWelfare(key, { callTp: "L", pageNo: page, numOfRows: PAGE_SIZE }),
      refresh
    );
    const t = xml.match(/<totalCount>(\d+)<\/totalCount>/);
    total = t ? Number(t[1]) : 0;
    const items = xmlItems(xml);
    if (!items.length) break;
    for (const it of items) {
      if (fetched >= max) break;
      if (!it.servId) continue;
      try {
        await cachedOrFetch(
          path.join(dir, `detail-${it.servId}.xml`),
          () => callWelfare(key, { callTp: "D", [DETAIL_ID_PARAM]: it.servId }),
          refresh
        );
      } catch (e) {
        failed++;
        console.warn(`  상세 수집 실패 ${it.servId}: ${e.message}`);
      }
      fetched++;
    }
  }
  console.log(`복지서비스 수집: ${fetched}건 시도, 실패 ${failed}건 (전체 ${total}건 중)`);
}

function welfareToProgram(list, detail) {
  const name = list.servNm || "";
  const summary = list.servDgst || "";
  const category = inferCategory(`${name} ${summary}`);
  if (!name || !category) return null;
  const { start, end } = parsePeriod(pick(detail, DETAIL_KEYS.period));
  const rawAmount = pick(detail, DETAIL_KEYS.amount) || summary;
  return {
    id: `welfare-${list.servId}`,
    name,
    category,
    provider: "중앙정부",
    org: list.jurMnofNm || list.jurOrgNm || "",
    amount: summarizeAmount(rawAmount),
    benefitDetail: rawAmount || "",
    ...baseProgram(),
    statuses: inferStatuses(`${name} ${summary}`).length ? inferStatuses(`${name} ${summary}`) : null,
    applyStart: start,
    applyEnd: end,
    updatedAt: ymd(list.svcfrstRegTs),
    url: list.servDtlLink || "",
    channel: pick(detail, DETAIL_KEYS.howto) || "공고 원문 참조",
    reviewer: "원문 참조",
    source: `data.go.kr 중앙부처복지서비스 · ${list.servId}`,
    eligibilityText: pick(detail, DETAIL_KEYS.target) || summary
  };
}

const pick = (obj, keys) => keys.map((k) => obj[k]).find((v) => v && v.trim()) || "";

async function loadWelfareCache() {
  const dir = path.join(RAW_DIR, "welfare");
  if (!(await exists(dir))) return { items: [], skipped: 0 };
  const files = (await fs.readdir(dir))
    .filter((f) => /^list-\d+\.xml$/.test(f))
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
  const items = [];
  let skipped = 0;
  for (const f of files) {
    for (const list of xmlItems(await fs.readFile(path.join(dir, f), "utf8"))) {
      let detail = {};
      try {
        detail = flatTags(await fs.readFile(path.join(dir, `detail-${list.servId}.xml`), "utf8"));
      } catch { /* 상세가 없으면 목록 정보만 사용 */ }
      const p = welfareToProgram(list, detail);
      if (p) items.push(p); else skipped++;
    }
  }
  return { items, skipped };
}

/* ---------- 한국장학재단 학자금지원정보 CSV ---------- */

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (c !== "\r") field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

async function importScholarshipCsv(file) {
  const buf = await fs.readFile(file);
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(buf); // UTF-8 우선
  } catch {
    text = new TextDecoder("euc-kr").decode(buf); // data.go.kr CSV는 EUC-KR인 경우가 많음
  }
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);

  const rows = parseCsv(text).filter((r) => r.some((c) => c.trim()));
  const header = rows.shift().map((h) => h.trim());
  const col = (cands) => header.findIndex((h) => cands.some((c) => h.includes(c)));
  const map = {
    org: col(["운영기관", "기관명"]),
    name: col(["상품명", "장학명", "사업명"]),
    target: col(["신청대상", "지원대상"]),
    period: col(["신청기간", "접수기간"]),
    amount: col(["지원금액", "지원내용", "금액"]),
    url: col(["URL", "url", "홈페이지", "링크"])
  };
  if (map.org < 0 || map.name < 0) {
    throw new Error(`CSV 헤더에서 '운영기관'/'상품명' 열을 찾지 못했어요. 헤더: ${header.join(" | ")}`);
  }

  const src = path.basename(file);
  const items = [];
  let skipped = 0;
  rows.forEach((r, i) => {
    const get = (k) => (map[k] >= 0 ? (r[map[k]] || "").trim() : "");
    const name = get("name");
    const org = get("org");
    if (!name) { skipped++; return; }
    if (/대출/.test(name)) { skipped++; return; } // 대출 상품은 장학금 서비스 범위 밖
    const target = get("target");
    const rawAmount = get("amount");
    const { start, end } = parsePeriod(get("period"));
    const statuses = inferStatuses(target);
    items.push({
      id: `csv-${i + 1}-${pad(items.length + 1)}`,
      name,
      category: "장학금",
      provider: providerOf(org),
      org,
      amount: summarizeAmount(rawAmount),
      benefitDetail: rawAmount || "",
      ...baseProgram(),
      statuses: statuses.length ? statuses : null,
      applyStart: start,
      applyEnd: end,
      url: get("url") || (/한국장학재단/.test(org) ? "https://www.kosaf.go.kr" : ""),
      channel: "공고 원문 참조",
      reviewer: "원문 참조",
      source: `한국장학재단 학자금지원정보 · ${src}`,
      eligibilityText: target
    });
  });
  return { items, skipped };
}

/* ---------- 메인 ---------- */

async function main() {
  const stats = { welfare: 0, welfareSkipped: 0, csv: 0, csvSkipped: 0, overrides: 0 };
  let programs = [];

  if (args.welfare) {
    const key = process.env.SERVICE_KEY;
    if (!key) throw new Error("SERVICE_KEY 환경변수에 공공데이터포털 'Decoding' 인증키를 넣어 주세요.");
    await syncWelfare(key, Number(args.max || 200), Boolean(args.refresh));
  }

  const w = await loadWelfareCache();
  programs.push(...w.items);
  stats.welfare = w.items.length;
  stats.welfareSkipped = w.skipped;

  if (args.csv) {
    const c = await importScholarshipCsv(path.resolve(ROOT, args.csv));
    programs.push(...c.items);
    stats.csv = c.items.length;
    stats.csvSkipped = c.skipped;
  }

  const seen = new Set();
  programs = programs.filter((p) => (seen.has(p.id) ? false : seen.add(p.id)));

  if (!programs.length) {
    throw new Error("빌드할 데이터가 없어요. --welfare(인증키 필요) 또는 --csv <파일>을 지정하세요. programs.js는 바꾸지 않았습니다.");
  }

  const overrides = await readJson(OVERRIDES_FILE, {});
  programs = programs.map((p) => {
    const o = overrides[p.id];
    if (!o) return p;
    stats.overrides++;
    return { ...p, ...o };
  });

  const header =
    `/* 자동 생성 파일 — 직접 수정하지 마세요. scripts/build-data.mjs 로 다시 만듭니다.\n` +
    ` * 생성: ${new Date().toISOString()} · 항목 ${programs.length}건\n` +
    ` * needsReview 항목은 공고 원문 확인 전까지 '확인 필요'로 표시됩니다. */\n`;
  await fs.writeFile(OUT, header + "window.PROGRAMS = " + JSON.stringify(programs, null, 2) + ";\n", "utf8");

  console.log(`완료: ${programs.length}건 → ${path.relative(ROOT, OUT)}`);
  console.log(`  복지서비스 ${stats.welfare}건 (분류 안 됨 ${stats.welfareSkipped}건 제외)`);
  console.log(`  학자금 CSV ${stats.csv}건 (대출·빈 행 ${stats.csvSkipped}건 제외)`);
  console.log(`  검수 정보 적용 ${stats.overrides}건`);
}

main().catch((e) => {
  console.error("✖", e.message);
  process.exit(1);
});
