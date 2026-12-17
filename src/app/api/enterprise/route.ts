import { operatorAccess } from '@/lib/operator';
import { provision } from '@/enterprise/server';
import { body, result, fail } from '@/enterprise/http';
export async function POST(req: Request) {
  const denied = operatorAccess(req.headers, req.method);
  if (denied) return denied;
  try {
    return result(provision(await body(req)));
  } catch (e) {
    return fail(e);
  }
}
