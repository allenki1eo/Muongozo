import { suggest } from '@/enterprise/ai';
import { NextRequest } from 'next/server';
import { body, result, fail } from '@/enterprise/http';
import { workplace, answerQuestion } from '@/enterprise/server';
export async function POST(req: NextRequest) {
  try {
    const cmd = await body(req);
    const cookie = req.cookies.get('mz_member')?.value;
    if (cmd.action === 'askKnowledge') return result(await answerQuestion(cmd, cookie));
    if (cmd.action === 'suggest') return result({ proposal: await suggest(cmd, cookie) });
    const { session, ...data } = workplace(cmd, cookie);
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
