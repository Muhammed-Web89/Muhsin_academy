import { LessonRecord } from './academy-types';

/** Normalizes Turkish characters into WinAnsi/ASCII-safe text for Type1 PDF Helvetica. */
function toPdfSafeText(input: string): string {
  const map: Record<string, string> = {
    ç: 'c',
    Ç: 'C',
    ğ: 'g',
    Ğ: 'G',
    ı: 'i',
    İ: 'I',
    ö: 'o',
    Ö: 'O',
    ş: 's',
    Ş: 'S',
    ü: 'u',
    Ü: 'U',
    â: 'a',
    Â: 'A',
    î: 'i',
    Î: 'I',
    û: 'u',
    Û: 'U',
    '—': '-',
    '–': '-',
    '·': '-',
    '’': "'",
    '‘': "'",
    '“': '"',
    '”': '"',
  };

  return input
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    .replace(/[^\x20-\x7E\n]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLine(line: string, maxChars = 78): string[] {
  const trimmed = line.trim();
  if (!trimmed) return [''];
  const words = trimmed.split(/\s+/);
  const out: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      out.push(current);
      current = word;
    }
  }
  if (current) out.push(current);
  return out;
}

/** Generates a valid standalone PDF 1.4 buffer containing the lesson's study notes. */
export function generateLessonPdfBuffer(lesson: LessonRecord): Buffer {
  const rawLines: string[] = [
    'MUHSIN ACADEMY - DERS CALISMA NOTU',
    `Kategori: ${lesson.badge}`,
    `Ders: ${lesson.title}`,
    `Sure: ${lesson.durationLabel}`,
    '------------------------------------------------------------',
    '',
    ...lesson.notesText.split('\n'),
  ];

  if (lesson.dialogues && lesson.dialogues.length > 0) {
    rawLines.push('', 'Diyalog Turkce Anlamlari:', '');
    for (const d of lesson.dialogues) {
      rawLines.push(`- ${d.speaker}: ${d.tr}`);
    }
  }

  rawLines.push(
    '',
    '------------------------------------------------------------',
    `Pekiştirme Sorusu: ${lesson.quiz.q}`
  );
  lesson.quiz.options.forEach((opt, i) => {
    rawLines.push(`  ${i + 1}) ${opt}`);
  });

  const wrapped: string[] = [];
  for (const line of rawLines) {
    wrapped.push(...wrapLine(toPdfSafeText(line), 76));
  }

  const linesPerPage = 44;
  const pages: string[][] = [];
  for (let i = 0; i < wrapped.length; i += linesPerPage) {
    pages.push(wrapped.slice(i, i + linesPerPage));
  }
  if (pages.length === 0) pages.push(['Muhsin Academy']);

  const objects: string[] = [];
  // 1: Catalog, 2: Pages, 3: Font
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj');

  const pageObjNums: number[] = [];
  const nextObjNumStart = 4;
  pages.forEach((_, idx) => {
    pageObjNums.push(nextObjNumStart + idx * 2);
  });

  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjNums
      .map((n) => `${n} 0 R`)
      .join(' ')}] /Count ${pages.length} >>\nendobj`
  );
  objects.push(
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj'
  );

  pages.forEach((pageLines, idx) => {
    const pageObjNum = nextObjNumStart + idx * 2;
    const contentObjNum = pageObjNum + 1;

    const ops: string[] = ['BT', '/F1 11 Tf', '50 760 Td', '15 TL'];
    pageLines.forEach((text, lineIdx) => {
      if (lineIdx === 0) {
        ops.push(`(${text}) Tj`);
      } else {
        ops.push(`T* (${text}) Tj`);
      }
    });
    ops.push('ET');
    const stream = ops.join('\n');

    objects.push(
      `${pageObjNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentObjNum} 0 R >>\nendobj`
    );
    objects.push(
      `${contentObjNum} 0 obj\n<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}\nendstream\nendobj`
    );
  });

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += `${obj}\n`;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'utf8');
}
