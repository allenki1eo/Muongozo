import { operatorAccess } from '@/lib/operator';
import { NextRequest } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { logEvent, ensureDefaultOrg } from '@/lib/store';
import { buildSystemPrompt, streamChatResponse } from '@/lib/claude';
import { retrieveKnowledge } from '@/lib/knowledge';

export async function POST(req: NextRequest) {
  const denied = operatorAccess(req.headers, req.method);
  if (denied) return denied;
  if (!process.env.ANTHROPIC_API_KEY)
    return Response.json({ error: 'AI preview is not configured.' }, { status: 503 });
  const org = ensureDefaultOrg();
  const orgId = org.id;
  const { messages, context, sessionId } = (await req.json()) as {
    messages: { role: 'user' | 'assistant'; content: string }[];
    context?: {
      url?: string;
      pageTitle?: string;
      screenshot?: string;
      triggeredBy?: import('@/lib/types').ChatContext['triggeredBy'];
    };
    sessionId?: string;
  };

  if (
    !Array.isArray(messages) ||
    !messages.length ||
    messages.some((m) => typeof m?.content !== 'string')
  ) {
    return Response.json({ error: 'Invalid messages' }, { status: 400 });
  }
  const lastMessage = messages.at(-1)?.content || '';
  const knowledgeContext = retrieveKnowledge(orgId, lastMessage);
  const systemPrompt = buildSystemPrompt(org, knowledgeContext, context);
  const sid = sessionId || uuidv4();

  logEvent({
    id: uuidv4(),
    orgId,
    sessionId: sid,
    type: 'message_sent',
    data: {
      hasKnowledge: knowledgeContext.length > 0,
      triggeredBy: context?.triggeredBy || 'user',
      messageLength: lastMessage.length,
    },
    timestamp: new Date().toISOString(),
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        await streamChatResponse(messages, systemPrompt, undefined, (chunk) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: chunk })}\n\n`));
        });
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      } catch (err) {
        const msg = 'Unable to reach the AI preview.';
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: msg })}\n\n`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
