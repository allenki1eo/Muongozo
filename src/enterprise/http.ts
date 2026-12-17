import { Rejection } from './server';
export async function body(req: Request, remote = false) {
  const origin = req.headers.get('origin');
  if (
    !remote &&
    ((origin &&
      origin !== 'https://' + req.headers.get('host') &&
      origin !== 'http://' + req.headers.get('host')) ||
      !['same-origin', 'none'].includes(req.headers.get('sec-fetch-site') || 'none'))
  )
    throw new Rejection('Use the same origin.', 403);
  if (req.headers.get('content-type')?.split(';')[0] !== 'application/json')
    throw new Rejection('Use JSON.', 415);
  const limit = remote ? 1200 : 50000;
  if (Number(req.headers.get('content-length')) > limit) throw new Rejection('Request too large.', 413);
  const text = await req.text();
  if (text.length > limit) throw new Rejection('Request too large.', 413);
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Rejection('Invalid request.');
  }
  if (!data || Array.isArray(data) || typeof data !== 'object') throw new Rejection('Invalid request.');
  return data;
}
export function result(data: unknown, headers: Record<string, string> = {}, status = 200) {
  return Response.json(data, { status, headers: { ...headers, 'Cache-Control': 'private, no-store' } });
}
export function fail(error: unknown, headers: Record<string, string> = {}) {
  return error instanceof Rejection
    ? result({ error: error.message }, headers, error.status)
    : result({ error: 'Service unavailable.' }, headers, 503);
}
