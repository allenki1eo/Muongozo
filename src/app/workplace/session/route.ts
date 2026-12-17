import { NextRequest } from 'next/server';
import { body, result, fail } from '@/enterprise/http';
import { workplace } from '@/enterprise/server';
export async function POST(req: NextRequest) {
  try {
    const { session, ...data } = workplace(await body(req), req.cookies.get('mz_member')?.value);
    const res = result(data);
    const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.get('host') ?? '');
    if (session !== undefined)
      res.headers.set(
        'Set-Cookie',
        'mz_member=' +
          session +
          '; Path=/workplace; Max-Age=' +
          (session ? 28800 : 0) +
          '; HttpOnly; SameSite=Strict' +
          (local ? '' : '; Secure'),
      );
    return res;
  } catch (e) {
    return fail(e);
  }
}
