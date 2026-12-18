import { NextRequest } from 'next/server';
import { execFile } from 'node:child_process';
import { workplace, Rejection } from '@/enterprise/server';
import { fail, result } from '@/enterprise/http';

// Read a text PDF through a bounded stdin pipe. No filenames, shell or temp files.
const limit = 5 * 1024 * 1024;
export async function POST(req: NextRequest) {
  try {
    const cookie = req.cookies.get('mz_member')?.value;
    function staff() {
      const { state } = workplace({ action: 'read' }, cookie);
      if (!state || state.user.role === 'learner') throw new Rejection('Staff only.', 403);
    }
    staff();
    if (
      req.headers.get('origin') !== req.nextUrl.protocol + '//' + req.headers.get('host') ||
      !['same-origin', 'none'].includes(req.headers.get('sec-fetch-site') ?? 'none')
    )
      throw new Rejection('Use the same origin.', 403);
    if (req.headers.get('content-type') !== 'application/pdf') throw new Rejection('Select a PDF.', 415);
    const size = Number(req.headers.get('content-length'));
    if (!size || size > limit) throw new Rejection('Use a PDF under 5 MB.', 413);
    const bytes = Buffer.from(await req.arrayBuffer());
    if (bytes.length !== size || bytes.subarray(0, 5).toString() !== '%PDF-')
      throw new Rejection('Invalid PDF.');
    const content = await new Promise<string>((accept, reject) => {
      const proc = execFile(
        'pdftotext',
        ['-enc', 'UTF-8', '-', '-'],
        { timeout: 8000, maxBuffer: 150000, encoding: 'utf8' },
        (err, out) => {
          if (err)
            return reject(
              new Rejection(
                err.code === 'ENOENT'
                  ? 'PDF extraction is unavailable on this server. Paste the text instead.'
                  : 'Use a smaller, unlocked text PDF or paste its text.',
              ),
            );
          accept(out);
        },
      );
      proc.stdin?.on('error', () => {});
      proc.stdin?.end(bytes);
    });
    staff();
    if (content.trim().length < 15)
      throw new Rejection('No readable text. Use a text PDF or paste an OCR transcript.');
    return result({ content });
  } catch (e) {
    return fail(e);
  }
}
