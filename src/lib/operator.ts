// Single-operator preview only. No default password, shared widget key or public writes.
export function operatorAccess(headers: Headers, method = 'GET'): Response | null {
  const password = process.env.MUONGOZO_OPERATOR_PASSWORD;
  if (!password || !/^[!-~]{20,128}$/.test(password)) {
    return new Response('Private preview is disabled.', { status: 404 });
  }
  if (headers.get('authorization') !== 'Basic ' + btoa('operator:' + password)) {
    return new Response('Operator sign-in required.', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Muongozo private preview"' },
    });
  }
  if (!['GET', 'HEAD'].includes(method)) {
    const site = headers.get('sec-fetch-site');
    const origin = headers.get('origin');
    if (
      (site && site !== 'same-origin') ||
      (origin &&
        !['https://', 'http://'].some((protocol) => origin === protocol + headers.get('host'))) ||
      (method !== 'DELETE' && headers.get('content-type')?.split(';')[0] !== 'application/json')
    ) {
      return new Response('Same-origin JSON required.', { status: 403 });
    }
  }
  return null;
}
