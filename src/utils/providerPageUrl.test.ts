import assert from 'node:assert/strict';
import test from 'node:test';
import { CODEX_API_PROVIDER_PRESETS } from './codexProviderPresets';
import { providerPageUrl } from './providerPageUrl';

test('provider pages have no referral tags or partner badges', () => {
  for (const preset of CODEX_API_PROVIDER_PRESETS) {
    assert.ok(preset.baseUrls.length > 0, preset.id);
    assert.ok(!('isPartner' in preset), preset.id);
    for (const link of [preset.apiKeyUrl, preset.website]) {
      if (!link) continue;
      const page = new URL(link);
      assert.doesNotMatch(page.pathname, /\/(invite|i)\//);
      for (const key of ['aff', 'ref', 'code', 'ic', 'ytag', 'invitecode', 'source']) {
        assert.equal(page.searchParams.has(key), false, preset.id);
      }
    }
  }
});

test('old provider pages lose referral tags without rewriting custom sites or API routes', () => {
  const site = 'https://www.crazyrouter.com';
  const tags = new URLSearchParams({ aff: 'test', ref: 'test', lang: 'zh' });
  assert.equal(providerPageUrl(site + '/register?' + tags), site + '/register?lang=zh');
  assert.equal(providerPageUrl('https://aigocode.com/invite/test'), 'https://aigocode.com');
  assert.equal(providerPageUrl('https://apikey.fan/'), 'https://apikey.fan/');
  for (const link of [site + '/v1?' + tags, 'https://example.org/register?' + tags]) {
    assert.equal(providerPageUrl(link), link);
  }
});
