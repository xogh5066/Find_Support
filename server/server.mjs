import { enrichRegion, reviewSelectedRegion } from './region-review.mjs';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { advise, sanitize, studioCall } from './advisor.mjs';
import { getPrograms as getGov24Programs } from './gov24.mjs';
import { getBokjiroPrograms } from './bokjiro.mjs';
import { getLhPrograms } from './lh.mjs'; // [1. 추가] LH 어댑터 불러오기

const env = process.env;
const files = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/styles.css', 'styles.css'],
  ['/app.js', 'app.js'],
  ['/js/engine.js', 'js/engine.js']
]);
const types = { html: 'text/html', css: 'text/css', js: 'text/javascript' };

let ready = false, primary, verifier;
try {
  if (
    env.FACTCHAT_BASE_URL &&
    env.FACTCHAT_PRIMARY_ID &&
    env.FACTCHAT_VERIFIER_ID &&
    env.FACTCHAT_PRIMARY_ID !== env.FACTCHAT_VERIFIER_ID &&
    env.FACTCHAT_PRIMARY_KEY
  ) {
    primary = studioCall(env.FACTCHAT_BASE_URL, env.FACTCHAT_PRIMARY_ID, env.FACTCHAT_PRIMARY_KEY, 'primary');
    verifier = studioCall(env.FACTCHAT_BASE_URL, env.FACTCHAT_VERIFIER_ID, env.FACTCHAT_VERIFIER_KEY || env.FACTCHAT_PRIMARY_KEY, 'verifier');
    ready = true;
  }
} catch {}

let regionCall;
try {
  const id=env.FACTCHAT_REGION_ID;
  const key=env.FACTCHAT_REGION_KEY || env.FACTCHAT_PRIMARY_KEY;
  if (id && key && env.FACTCHAT_BASE_URL && ![env.FACTCHAT_PRIMARY_ID,env.FACTCHAT_VERIFIER_ID].includes(id))
    regionCall=studioCall(env.FACTCHAT_BASE_URL,id,key,'region');
} catch {}

// LH + 보조금24 + 복지로(중앙부처·지자체) + 기본 샘플 데이터를 중복 없이 병합
async function getAllPrograms(forceRefresh = false, rawById) {
  // [2-1. 수정] Promise.all 배열에 getLhPrograms(forceRefresh) 추가
  const [gov24, bokjiro, lh] = await Promise.all([
    getGov24Programs(forceRefresh),
    getBokjiroPrograms(forceRefresh),
    getLhPrograms(forceRefresh)
  ]);

  const seenIds = new Set();
  const merged = [];

  // [2-2. 수정] ...lh.programs를 배열에 추가하고 정규식에 'LH주거' 포함
  for (const item of [...lh.programs, ...bokjiro.programs, ...gov24.programs]) {
    if (seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    rawById?.set(item.id,item);
    merged.push(enrichRegion(item));
  }

  // [2-3. 수정] 반환값에 lhCount 및 전체 liveCount 합산 반영
  return {
    programs: merged,
    gov24Count: gov24.liveCount,
    bokjiroNationalCount: bokjiro.nationalCount,
    bokjiroLocalCount: bokjiro.localCount,
    lhCount: lh.programs.length,
    liveCount: gov24.liveCount + bokjiro.programs.length + lh.programs.length,
    fetchedAt: Math.max(gov24.fetchedAt || 0, bokjiro.fetchedAt || 0, lh.fetchedAt || 0) || null
  };
}

const json = (res, code, data) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
};

let started = Date.now(), count = 0, active = 0;

http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const reqUrl = new URL(req.url || '/', 'http://localhost');
  const path = reqUrl.pathname;

  if (req.method === 'GET' && path === '/api/status') {
    const data = await getAllPrograms();
    return json(res, 200, {
      aiEnabled: ready,
      model: '팩트챗 추천 + 검토',
      liveApiEnabled: data.liveCount > 0,
      sources: {
        gov24: data.gov24Count,
        bokjiroNational: data.bokjiroNationalCount,
        bokjiroLocal: data.bokjiroLocalCount,
        lh: data.lhCount // [3. 추가] 상태 API에서 LH 수집 건수 확인용
      },
      totalCount: data.programs.length
    });
  }

  if (req.method === 'GET' && path === '/api/programs') {
    const force = reqUrl.searchParams.get('refresh') === '1';
    return json(res, 200, await getAllPrograms(force));
  }

  if (req.method === 'GET' && path === '/data/programs.js') {
    const data = await getAllPrograms();
    const scriptBody = `window.PROGRAMS = ${JSON.stringify(data.programs)};\nwindow.PROGRAMS_META = ${JSON.stringify({ liveCount: data.liveCount, fetchedAt: data.fetchedAt })};`;
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(scriptBody);
  }

  if (req.method === 'POST' && path === '/api/advise') {
    if (!ready) return json(res, 503, { error: 'no_key' });
    if (Date.now() - started >= 60000) { started = Date.now(); count = 0; }
    if (count >= 12 || active >= 3) return json(res, 429, { error: 'rate_limited' });
    count++;
    active++;
    try {
      let n = 0;
      const chunks = [];
      for await (const b of req) {
        n += b.length;
        if (n > 12000) return json(res, 413, { error: 'input' });
        chunks.push(b);
      }
      let input, dataMode;
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (body.dataMode !== undefined && !['live', 'demo'].includes(body.dataMode)) return json(res, 400, { error: 'input' });
        dataMode = body.dataMode ?? 'live';
        input = sanitize(body);
      } catch {
        return json(res, 400, { error: 'input' });
      }
      if (!input.memos && !input.profile.need) return json(res, 400, { error: 'input' });

      const rawById = new Map();
      const data = await getAllPrograms(false, rawById);
      const programs = data.programs.filter(p => {
        const demo = p.dataKind === 'demo' || (p.dataKind == null && /^\[샘플\]/.test(p.name || ''));
        return demo === (dataMode === 'demo');
      });
      if (!programs.length) return json(res, 200, { dataMode, noPrograms: true });
      const result = await advise(input, primary, verifier, undefined, programs, dataMode === "live" && regionCall ? async selected => {
        const items = selected.map(p=>rawById.get(p.id)).filter(Boolean);
        await Promise.all(items.map(item=>reviewSelectedRegion(item,input.profile,regionCall)));
        return items.map(enrichRegion);
      } : undefined);
      return json(res, 200, { ...result, dataMode });
    } catch {
      console.warn('[advisor] advice_failed');
      return json(res, 502, { error: 'model_error' });
    } finally {
      active--;
    }
  }

  if (req.method === 'GET' && files.has(path)) {
    const f = files.get(path);
    try {
      const b = await readFile(new URL('../' + f, import.meta.url));
      res.writeHead(200, { 'Content-Type': types[f.split('.').pop()] + '; charset=utf-8' });
      return res.end(b);
    } catch {}
  }

  return json(res, 404, { error: 'not_found' });
}).listen(Number(env.PORT || 3000), '0.0.0.0');
