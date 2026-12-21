// Old provider profiles may contain referral links. Only normalize known web
// pages, never API endpoints, custom hosts, or keys used to authorize requests.
const referralPages: Record<string, string> = {
  'www.packyapi.com/register': 'aff',
  'cubence.com/signup': 'code source',
  'www.right.codes/register': 'aff',
  'www.sssaicode.com/register': 'ref',
  'www.openclaudecode.cn/register': 'aff',
  'www.compshare.cn/coding-plan': 'ytag',
  'www.aicodemirror.com/register': 'invitecode',
  'www.crazyrouter.com/register': 'aff ref',
  'www.bigmodel.cn/claude-code': 'ic',
  'z.ai/subscribe': 'ic',
  'apikey.fan/register': 'aff',
  'apikey.fan/': 'aff',
};

export function providerPageUrl(value?: string | null): string {
  const raw = value?.trim() ?? '';
  if (!raw) return '';
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:') return raw;
    const page = url.host + url.pathname;
    if (page.startsWith('aigocode.com/invite/') || page.startsWith('aicoding.sh/i/')) {
      return url.origin;
    }
    if (url.hostname === 'apikey.fun' && ['/', '/register'].includes(url.pathname)) {
      url.hostname = 'apikey.fan';
    }
    const keys = referralPages[url.host + url.pathname];
    if (!keys) return raw;
    for (const key of keys.split(' ')) {
      if (url.searchParams.has(key)) url.searchParams.delete(key);
    }
    return url.href;
  } catch {
    return raw;
  }
}
