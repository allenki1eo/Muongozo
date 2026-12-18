import { unzipSync } from 'fflate';

export async function extract(file: File, offline: boolean) {
  if (!file.size || file.size > 5 * 1024 * 1024) throw Error('Use a non-empty file up to 5 MB.');
  const ext = file.name.split('.').pop()?.toLowerCase();
  let medium = 'Text',
    content = '';
  if (ext === 'pdf') {
    if (offline) throw Error('Use Workplace to extract a PDF, or paste plain text here.');
    const response = await fetch('/workplace/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/pdf' },
      body: file,
    });
    const payload = await response.json();
    if (!response.ok) throw Error(payload.error || 'Could not extract this PDF.');
    medium = 'PDF';
    content = payload.content;
  } else if (ext === 'docx') {
    medium = 'DOCX';
    const name = 'word/document.xml';
    const doc = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter: (f) => f.name === name && f.originalSize <= 2_000_000,
    })[name];
    if (!doc || doc.byteLength > 2_000_000) throw Error('Use a smaller DOCX with a text body.');
    const xml = new TextDecoder().decode(doc);
    if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw Error('Unsupported document markup.');
    const tree = new DOMParser().parseFromString(xml, 'application/xml');
    if (tree.querySelector('parsererror')) throw Error('Cannot read this DOCX.');
    content = Array.from(tree.getElementsByTagNameNS('*', 'p'), (p) =>
      Array.from(p.getElementsByTagNameNS('*', 't'), (t) => t.textContent).join(''),
    )
      .filter(Boolean)
      .join('\n\n');
  } else if (ext && ['md', 'txt', 'vtt', 'srt'].includes(ext)) {
    content = await file.text();
    if (ext === 'vtt' || ext === 'srt') {
      medium = 'Transcript';
      content = content
        .split(/\r?\n/)
        .filter((l) => !/^WEBVTT|^\d+$|-->/.test(l.trim()))
        .join('\n')
        .replace(/<[^>]+>/g, '');
    }
  } else throw Error('Use DOCX, PDF, TXT, Markdown, SRT or VTT.');
  if (content.trim().length < 15) throw Error('No readable text. Paste an excerpt instead.');
  if (content.length > 30000)
    throw Error('Use a shorter document or paste an excerpt up to 30,000 characters.');
  return { medium, content, title: file.name.replace(/\.[^.]+$/, '').slice(0, 100) };
}
