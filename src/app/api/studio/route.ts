import { operatorAccess } from '@/lib/operator';
import { Invalid } from '@/studio/model';
import { commit, library, Conflict } from '@/studio/server';

export const dynamic = 'force-dynamic';
export function GET(req: Request) {
  const denied = operatorAccess(req.headers, req.method);
  if (denied) return denied;
  return Response.json(library(), { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(req: Request) {
  const denied = operatorAccess(req.headers, req.method);
  if (denied) return denied;
  const raw = await req.text();
  if (raw.length > 24000) return Response.json({ error: 'Lesson too large.' }, { status: 413 });
  try {
    const input = JSON.parse(raw);
    return Response.json(commit(input?.id, input?.revision, input?.command));
  } catch (e) {
    if (e instanceof Conflict)
      return Response.json(
        { error: 'Another tab changed this lesson. Reload before trying again.' },
        { status: 409 },
      );
    if (e instanceof Invalid || e instanceof SyntaxError)
      return Response.json({ error: 'Invalid lesson or action.' }, { status: 400 });
    throw e;
  }
}
