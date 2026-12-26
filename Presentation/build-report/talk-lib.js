// Hàm trợ giúp dựng tài liệu Word theo định dạng báo cáo UIT (A4, Times New Roman 13, giãn dòng 1,5).
const fs = require('fs');
const path = require('path');
const D = require('C:/Users/OWNER/source/Eatzy/StructPaper/node_modules/.pnpm/docx@9.15.2/node_modules/docx');
const {
  Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle, ShadingType, HeadingLevel, ImageRun,
  SequentialIdentifier, TableOfContents, PageBreak, LevelFormat, Math: DMath, MathRun, MathFraction, MathSubScript, MathSuperScript, MathRoundBrackets,
  VerticalAlign, TableLayoutType, TabStopType,
} = D;

const FONT = 'Times New Roman';
const PAGE_W = 11906, MARGIN_L = 1440, MARGIN_R = 1133;
const CONTENT_W = PAGE_W - MARGIN_L - MARGIN_R; // 9333 DXA
const reg = { tbl: {}, fig: {}, tblN: 0, figN: 0 };

function resetCounters(keepReg) { reg.tblN = 0; reg.figN = 0; if (!keepReg) { reg.tbl = {}; reg.fig = {}; } }
const tref = k => 'Bảng ' + (reg.tbl[k] || '?');
const fref = k => 'Hình ' + (reg.fig[k] || '?');

// ---- chữ có định dạng nhanh: **đậm**, _nghiêng_, `mã`
function runs(text, o = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), font: FONT, size: o.size, bold: o.bold, italics: o.italics, color: o.color }));
    const t = m[0];
    if (t.startsWith('**')) out.push(new TextRun({ text: t.slice(2, -2), bold: true, font: FONT, size: o.size, italics: o.italics, color: o.color }));
    else if (t.startsWith('`')) out.push(new TextRun({ text: t.slice(1, -1), font: 'Consolas', size: (o.size || 26) - 3, color: '1F3864' }));
    else out.push(new TextRun({ text: t.slice(1, -1), italics: true, font: FONT, size: o.size, bold: o.bold, color: o.color }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), font: FONT, size: o.size, bold: o.bold, italics: o.italics, color: o.color }));
  return out;
}

const P = (text, o = {}) => new Paragraph({
  children: runs(text, o), alignment: o.align || AlignmentType.JUSTIFIED,
  spacing: { before: o.before ?? 0, after: o.after ?? 120, line: o.line ?? 360 },
  indent: o.indent, keepNext: o.keepNext, keepLines: o.keepLines,
});
const H1 = (text, o = {}) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: o.pageBreak !== false, children: [new TextRun({ text, font: FONT })] });
const H2 = text => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text, font: FONT })] });
const H3 = text => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun({ text, font: FONT })] });
const H4 = text => new Paragraph({ children: [new TextRun({ text, font: FONT, bold: true, italics: true })], spacing: { before: 120, after: 80 }, keepNext: true });

const bullets = (items, ref = 'bul', lvl = 0) => items.map(t => new Paragraph({
  numbering: { reference: ref, level: lvl }, children: runs(t), alignment: AlignmentType.JUSTIFIED, spacing: { after: 60, line: 340 },
}));
const numbered = (items, ref) => items.map(t => new Paragraph({
  numbering: { reference: ref, level: 0 }, children: runs(t), alignment: AlignmentType.JUSTIFIED, spacing: { after: 60, line: 340 },
}));

// ---- bảng
function table(key, caption, header, rows, widths, o = {}) {
  reg.tblN++; reg.tbl[key] = reg.tblN;
  const total = widths.reduce((a, b) => a + b, 0);
  const scale = CONTENT_W / total;
  const w = widths.map(x => Math.round(x * scale));
  const bd = { style: BorderStyle.SINGLE, size: 4, color: '808080' };
  const borders = { top: bd, bottom: bd, left: bd, right: bd };
  const size = o.size || 22;
  const cell = (t, i, isH, rowShade) => new TableCell({
    width: { size: w[i], type: WidthType.DXA }, borders, verticalAlign: VerticalAlign.CENTER,
    shading: isH ? { fill: 'D9E2F3', type: ShadingType.CLEAR, color: 'auto' } : (rowShade ? { fill: rowShade, type: ShadingType.CLEAR, color: 'auto' } : undefined),
    margins: { top: 50, bottom: 50, left: 90, right: 90 },
    children: String(t).split('\n').map(line => new Paragraph({
      children: runs(line, { size, bold: isH }), alignment: (isH || (o.center && o.center.includes(i))) ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { before: 0, after: 0, line: 276 },
    })),
  });
  const trs = [new TableRow({ tableHeader: true, cantSplit: true, children: header.map((h, i) => cell(h, i, true)) })];
  rows.forEach((r, ri) => trs.push(new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, i, false, o.zebra && ri % 2 ? 'F5F7FA' : null)) })));
  const cap = new Paragraph({
    style: 'Caption', keepNext: true,
    children: [new TextRun({ text: 'Bảng ', font: FONT, bold: true, italics: false }), new SequentialIdentifier('Bảng'), new TextRun({ text: ': ' + caption, font: FONT, italics: false })],
    alignment: AlignmentType.CENTER, spacing: { before: 160, after: 100 },
  });
  const tbl = new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: w, rows: trs, layout: TableLayoutType.FIXED });
  const out = [cap, tbl];
  if (o.note) out.push(new Paragraph({ children: runs(o.note, { size: 22, italics: true }), spacing: { before: 60, after: 160 }, alignment: AlignmentType.LEFT }));
  else out.push(new Paragraph({ children: [], spacing: { after: 120 } }));
  return out;
}

// ---- hình
function pngSize(file) { const b = fs.readFileSync(file); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; }
function figure(key, caption, file, o = {}) {
  reg.figN++; reg.fig[key] = reg.figN;
  const { w, h } = pngSize(file);
  const maxW = o.width || 600; // px ~ 96 dpi
  const ww = Math.min(maxW, 620), hh = Math.round(ww * h / w);
  const out = [
    new Paragraph({ children: [new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: ww, height: hh }, altText: { title: caption, description: caption, name: key } })], alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 60 } }),
    new Paragraph({
      style: 'Caption', alignment: AlignmentType.CENTER, spacing: { before: 40, after: 200 },
      children: [new TextRun({ text: 'Hình ', font: FONT, bold: true, italics: false }), new SequentialIdentifier('Hình'), new TextRun({ text: ': ' + caption, font: FONT, italics: false })],
    }),
  ];
  if (o.source) out.splice(2, 0, new Paragraph({ children: runs(o.source, { size: 20, italics: true }), alignment: AlignmentType.CENTER, spacing: { after: 160 } }));
  return out;
}

// ---- công thức (OMML) và khối mã
function eq(children, label) {
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 100, line: 300 }, children: [new DMath({ children }), ...(label ? [new TextRun({ text: '      (' + label + ')', font: FONT })] : [])] });
}
const mr = t => new MathRun(t);
const frac = (n, d) => new MathFraction({ numerator: n.map(x => typeof x === 'string' ? mr(x) : x), denominator: d.map(x => typeof x === 'string' ? mr(x) : x) });
const sub = (b, s) => new MathSubScript({ children: [mr(b)], subScript: [mr(s)] });
const sup = (b, s) => new MathSuperScript({ children: [mr(b)], superScript: [mr(s)] });

function code(lines) {
  const arr = Array.isArray(lines) ? lines : lines.split('\n');
  return arr.map((l, i) => new Paragraph({
    children: [new TextRun({ text: l === '' ? ' ' : l, font: 'Consolas', size: 19 })],
    shading: { fill: 'F2F2F2', type: ShadingType.CLEAR, color: 'auto' }, spacing: { before: 0, after: 0, line: 250 },
    border: { left: { style: BorderStyle.SINGLE, size: 12, color: '2F5496', space: 6 } }, indent: { left: 120 }, keepLines: true,
    ...(i === arr.length - 1 ? {} : {}),
  })).concat([new Paragraph({ children: [], spacing: { after: 100 } })]);
}
const note = (text) => new Paragraph({
  children: runs(text, { size: 24 }), alignment: AlignmentType.JUSTIFIED,
  shading: { fill: 'FFF8E5', type: ShadingType.CLEAR, color: 'auto' }, border: { left: { style: BorderStyle.SINGLE, size: 18, color: 'C58B00', space: 8 } },
  spacing: { before: 100, after: 160, line: 320 }, indent: { left: 140 },
});
const spacer = () => new Paragraph({ children: [], spacing: { after: 120 } });
const center = (text, o = {}) => new Paragraph({ children: [new TextRun({ text, font: FONT, bold: o.bold, size: o.size, italics: o.italics, allCaps: o.caps })], alignment: AlignmentType.CENTER, spacing: { before: o.before || 0, after: o.after ?? 120, line: o.line || 276 } });

module.exports = { D, FONT, CONTENT_W, PAGE_W, MARGIN_L, MARGIN_R, reg, resetCounters, tref, fref, runs, P, H1, H2, H3, H4, bullets, numbered, table, figure, eq, mr, frac, sub, sup, code, note, spacer, center, TableOfContents, PageBreak, Paragraph, TextRun, AlignmentType, DMath, MathRoundBrackets };
