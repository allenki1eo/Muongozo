import { allowedOrigin, bridge, Rejection } from '@/enterprise/server';
import { body, result, fail } from '@/enterprise/http';
// Credentialless cross-origin boundary. Never accept operator or member cookies here.
function cors(req: Request) {
  const origin = req.headers.get('origin') ?? '';
  if (!allowedOrigin(origin)) throw new Rejection('Unregistered origin.', 403);
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}
export function OPTIONS(req: Request) {
  try {
    return new Response(null, { status: 204, headers: cors(req) });
  } catch (e) {
    return fail(e);
  }
}
export async function POST(req: Request) {
  let headers = {};
  try {
    headers = cors(req);
    return result(bridge(await body(req, true), req.headers.get('origin')!), headers);
  } catch (e) {
    return fail(e, headers);
  }
}
