// seqwrap.js - ngắt dòng thông điệp của sơ đồ tuần tự theo khoảng cách giữa hai cột, để hình đủ hẹp mà chữ in vẫn từ 8 pt.
// Dùng: node seqwrap.js <tên-không-đuôi ...>   (ghi đè diagrams/<tên>.mmd)
const fs = require('fs'), path = require('path');
const LIM = +process.env.LIM || 850, W = { ' ': 4.4, i: 3.6, l: 3.6, j: 3.6, t: 4.4, f: 4.4, r: 5.3, m: 13.3, w: 11.5, I: 4.4, '.': 4.4, ',': 4.4, '/': 4.4, ':': 4.4, '(': 5.3, ')': 5.3, '-': 5.3 };
const tw = s => [...s].reduce((a, c) => a + (W[c] || (/[A-ZĐ_]/.test(c) ? 11 : 8.9)), 0);
function wrap(t, max) {
  const words = t.replace(/<br\s*\/?>/g, ' ').replace(/\/ (?=[a-z{])/g, '/').split(' ').flatMap(w => tw(w) <= max ? [w] : w.replace(/([\/_.(])(?=.)/g, '$1\u0001').split('\u0001').map((x, i, a) => i < a.length - 1 ? x + '\u0002' : x));
  const lines = ['']; for (const raw of words) { const glue = raw.endsWith('\u0002'), w = raw.replace('\u0002', ''); const i = lines.length - 1, cand = lines[i] ? lines[i] + (lines[i].endsWith('\u0003') ? '' : ' ') + w : w;
    if (tw(cand.replace(/\u0003/g, '')) > max && lines[i]) lines.push(w + (glue ? '\u0003' : '')); else lines[i] = cand.replace(/\u0003/g, '') + (glue ? '\u0003' : ''); }
  return lines.map(l => l.replace(/\u0003/g, '')).join('<br/>');
}
for (const id of process.argv.slice(2)) {
  const f = path.join(__dirname, 'diagrams', id + '.mmd'); let L = fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(l => !/^%%\{init/.test(l));
  const P = L.map(l => l.match(/^\s*(?:participant|actor)\s+(\w+)/)).filter(Boolean).map(m => m[1]);
  const step = Math.floor((LIM - 20) / P.length), width = step - 14;
  L = L.map(l => { let m;
    if ((m = l.match(/^(\s*)(participant|actor)(\s+\w+ as )(.*)$/))) return m[1] + m[2] + m[3] + wrap(m[4].replace(/-<br\/>/g, '-\u0004'), width - 12).replace(/\u0004/g, '<br/>');
    if ((m = l.match(/^(\s*)(\w+)(-?->>|-?-\))(\w+):\s*(.*)$/))) { const n = Math.abs(P.indexOf(m[2]) - P.indexOf(m[4])) || 1; return `${m[1]}${m[2]}${m[3]}${m[4]}: ${wrap(m[5], n * step - 16)}`; }
    if ((m = l.match(/^(\s*Note over )([\w,]+):\s*(.*)$/))) { const q = m[2].split(',').map(x => P.indexOf(x)); const n = Math.abs(q[0] - q[q.length - 1]) + 1; return `${m[1]}${m[2]}: ${wrap(m[3], n * step - 26)}`; }
    return l; });
  fs.writeFileSync(f, `%%{init: {"sequence": {"diagramMarginX": 10, "diagramMarginY": 6, "actorMargin": 14, "width": ${width}, "height": 50, "messageMargin": 24, "boxMargin": 6, "noteMargin": 6, "wrap": false, "mirrorActors": false}}}%%\n` + L.join('\n'));
}
