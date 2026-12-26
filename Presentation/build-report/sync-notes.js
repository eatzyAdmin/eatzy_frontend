// sync-notes.js - chép lời thoại (talk-script.js) vào ghi chú người nói và danh sách tham khảo vào slides.md. Chạy: node sync-notes.js
const fs = require('fs'), path = require('path');
const { slides, refs, mmss } = require('./talk-script');
const f = path.join(__dirname, '../slides/slides.md'); let s = fs.readFileSync(f, 'utf8').replace(/\r/g, '');
let i = 0;
s = s.replace(/<!--(?: NOTE |\n\*\*\d\d:\d\d[\s\S]*?)-->/g, () => { const x = slides[i++]; return `<!--\n**${mmss(x.from)} – ${mmss(x.to)} · ${x.t}**\n\n${x.cue}\n\n${x.say.join('\n\n')}\n-->`; });
if (i !== slides.length) throw new Error(`slides.md có ${i} ghi chú, lời thoại có ${slides.length}`);
const HALF = 16, block = (a, b) => '<div class="refs">\n' + refs.slice(a, b).map((r, k) => `<p>[${a + k + 1}] ${r}</p>`).join('\n') + '\n</div>';
let j = 0;
s = s.replace(/<!-- REFS\d -->|<div class="refs">[\s\S]*?\n<\/div>/g, () => (j++ ? block(HALF) : block(0, HALF)));
fs.writeFileSync(f, s); console.log('đã ghi', i, 'ghi chú,', refs.length, 'tài liệu');
