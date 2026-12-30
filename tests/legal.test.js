import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {createLegalHandler, renderLegal, legalIdentity} from '../api/legal.js';

const env = {LEGAL_OPERATOR_NAME:'Example <Operator>', LEGAL_OPERATOR_NIF:'TEST-ID', LEGAL_OPERATOR_ADDRESS:'Example address & town'};
function call(environment, query, method = 'GET') {
  const result = {headers:{}};
  const res = {
    setHeader(key, value) { result.headers[key] = value; },
    status(code) { result.status = code; return this; },
    json(body) {result.body = body; return this;},
    send(body) {result.body = body; return this;},
    end() {return this;}
  };
  createLegalHandler(environment)({method, query}, res);
  return result;
}
test('legal identity stays out of source, incomplete configuration is treated as draft', () => {
  assert.equal(legalIdentity({LEGAL_OPERATOR_NAME:'Example operator'}), null);
  const draft = call({}, {page:'notice',lang:'en'});
  assert.equal(draft.status, 503);
  assert.match(draft.body,/Draft pending confirmed legal operator details/);
  assert.equal(draft.headers['X-Robots-Tag'], 'noindex, follow');
  assert.equal(call({}, {format:'identity'}).status, 503);
  const full = call(env, {format:'identity'});
  assert.deepEqual(full.body, {operatorName:'Example <Operator>'});
  assert.equal(full.headers['Cache-Control'],'no-store');
});
test('both legal pages render in both languages and escape configured operator details', () => {
  for (const lang of ['en','es']) {
    const policy = call(env, {page:'privacy',lang});
    const notice = call(env, {page:'notice',lang});
    assert.equal(policy.status, 200);
    assert.equal(notice.status, 200);
    assert.match(policy.body, new RegExp('<html lang="'+lang+'">'));
    assert.match(policy.body, /Vercel.*Resend.*Bluehost/);
    assert.match(policy.body, lang === 'en' ? /six months/ : /seis meses/);
    assert.match(policy.body, /Example &lt;Operator&gt;/);
    assert.doesNotMatch(policy.body, /TEST-ID/);
    assert.match(notice.body, /TEST-ID/);
    assert.match(notice.body, /Example address &amp; town/);
    assert.doesNotMatch(notice.body, /Example <Operator>/);
    assert.doesNotMatch(notice.body, /Borrador pendiente|Draft pending/);
  }
  assert.equal(call(env,{page:'other',lang:'en'}).status,404);
  assert.equal(call(env,{page:'notice',lang:'en'},'POST').status,405);
});
test('all page footers link to both notices and routing covers both languages', () => {
  const root = new URL('../',import.meta.url);
  const pages = [new URL('index.html',root), ...readdirSync(root,{withFileTypes:true}).filter(e=>e.isDirectory()&&existsSync(new URL(e.name+'/index.html',root))).map(e=>new URL(e.name+'/index.html',root))];
  for (const page of pages) {
    const footer=readFileSync(page,'utf8').match(/<footer[\s\S]*?<\/footer>/)?.[0];
    assert.match(footer,/href="\/privacy-policy"/);
    assert.match(footer,/href="\/legal-notice"/);
  }
  const config=JSON.parse(readFileSync(new URL('vercel.json',root),'utf8'));
  for (const path of ['/privacy-policy','/politica-de-privacidad','/legal-notice','/aviso-legal']) {
    assert.ok(config.rewrites.find(r=>r.source===path));
    assert.ok(config.rewrites.find(r=>r.source===path+'/'));
  }
  const home=readFileSync(new URL('index.html',root),'utf8');
  assert.match(home,/I have read the privacy policy/);
  assert.match(home,/name="consent" required/);
});

test('preview may display a placeholder without publishing the tax ID or permitting a final notice', () => {
  const draftEnv={...env,LEGAL_OPERATOR_ADDRESS:'PENDING',VERCEL_ENV:'preview'};
  assert.equal(legalIdentity(draftEnv),null);
  const draft=call(draftEnv,{page:'notice',lang:'en'});
  assert.equal(draft.status,200);
  assert.match(draft.body,/Business address pending confirmation/);
  assert.match(draft.body,/Example &lt;Operator&gt;/);
  assert.match(draft.body,/Draft pending confirmed legal operator details/);
  assert.doesNotMatch(draft.body,/TEST-ID/);
  assert.deepEqual(call(draftEnv,{format:'identity'}).body,{operatorName:'Example <Operator>',configured:false});
  assert.equal(call({...draftEnv,VERCEL_ENV:'production'},{page:'notice',lang:'en'}).status,503);
});
