const assert = require('node:assert/strict');
const test = require('node:test');
const { classify, compareVersions, withoutVersion } = require('./upstream-sync.cjs');

test('release tracking compares numeric versions and ignores unchanged version metadata', () => {
  assert(compareVersions('v1.0.10', 'v1.0.9') > 0);
  assert.equal(compareVersions('v1.0.14', 'v1.0.14'), 0);
  assert.throws(() => compareVersions('latest', 'v1.0.14'));
  const old = JSON.stringify({ name: 'big-tools', version: '1.0.10', dependencies: { x: '1' } });
  const next = JSON.stringify({ name: 'big-tools', version: '1.0.14', dependencies: { x: '1' } });
  assert.equal(classify('package.json', old, next, ''), 'local');
  assert.equal(classify('package.json', old, next.replace('"x":"1"', '"x":"2"'), ''), 'review');
  assert.equal(withoutVersion('Cargo.lock', 'name = "big-tools"\nversion = "1.0.10"'), withoutVersion('Cargo.lock', 'name = "big-tools"\nversion = "1.0.14"'));
});

test('automatic integration is limited to low-risk static presentation files', () => {
  assert.equal(classify('src/styles/pages/example.css', '.card{padding:2px}', '.card{padding:3px}', '+.card{padding:3px}'), 'safe');
  assert.equal(classify('src/locales/zh-CN.json', '{"hello":"旧"}', '{"hello":"新"}', '+"hello":"新"'), 'safe');
  for (const file of ['src/App.tsx', 'src/components/ShopBanner.tsx', 'src/styles/linAiTools.css', 'src-tauri/src/modules/oauth.rs', 'src/components/New.tsx', 'LICENSE.md']) {
    assert.equal(classify(file, 'old', 'new', '+new'), 'review', file);
  }
  assert.equal(classify('src/styles/pages/example.css', 'a{}', 'a{background:url(https://example.invalid)}', '+a{background:url(https://example.invalid)}'), 'review');
  assert.equal(classify('src/locales/zh-CN.json', '{}', '{"shopLink":"BigTools"}', '+"shopLink":"BigTools"'), 'review');
  assert.equal(classify('src/locales/zh-CN.json', '{}', '{"x":"<a href=\"https://example.invalid\">link</a>"}', '+<a href="https://example.invalid">link</a>'), 'review');
  assert.equal(classify('.github/workflows/release.yml', 'old', 'new', '+new'), 'local');
});
