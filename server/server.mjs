import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { advise, sanitize, studioCall } from './advisor.mjs';
import { getPrograms } from './gov24.mjs';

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

const json = (res, code, data) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
};

let started = Date.now(), count = 0, active = 0;

http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const reqUrl = new URL(req.url || '/', 'http://localhost');
  const path = reqUrl.pathname;

  // 1. 서버 및 실시간 API 연동 상태 확인
  if (req.method === 'GET' && path === '/api/status') {
    const data = await getPrograms();
    return json(res, 200, {
      aiEnabled: ready,
      model: '팩트챗 추천 + 검토',
      liveApiEnabled: data.liveCount > 0,
      liveCount: data.liveCount,
      totalCount: data.programs.length
    });
  }

  // 2. JSON 형태로 실시간 공고 목록 조회 (필요 시 ?refresh=1 로 강제 갱신)
  if (req.method === 'GET' && path === '/api/programs') {
    const force = reqUrl.searchParams.get('refresh') === '1';
    const data = await getPrograms(force);
    return json(res, 200, data);
  }

  // 3. 기존 프론트엔드가 로드하는 /data/programs.js 를 실시간 병합 데이터로 동적 서빙
  if (req.method === 'GET' && path === '/data/programs.js') {
    const data = await getPrograms();
    const scriptBody = `window.PROGRAMS = ${JSON.stringify(data.programs)};\nwindow.PROGRAMS_META = ${JSON.stringify({ source: data.source, liveCount: data.liveCount, fetchedAt: data.fetchedAt })};`;
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(scriptBody);
  }

  // 4. AI 맞춤 상담 (실시간 불러온 공고 목록까지 포함하여 추천 및 비교)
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
      let input;
      try {
        input = sanitize(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        return json(res, 400, { error: 'input' });
      }
      if (!input.memos && !input.profile.need) return json(res, 400, { error: 'input' });

      const data = await getPrograms();
      return json(res, 200, await advise(input, primary, verifier, undefined, data.programs));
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
