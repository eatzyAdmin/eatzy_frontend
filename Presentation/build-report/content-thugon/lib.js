// lib.js - lớp tương thích để dùng lại nội dung ĐA2 viết theo API cũ (docx-js) trên bộ sinh XML ox.js
const ox = require('../ox');
const AlignmentType = { LEFT: 'left', CENTER: 'center', RIGHT: 'right', JUSTIFIED: 'both' };
const figure = (k, c, f, o = {}) => ox.figure(k, c, f, { ...o, width: o.width ? (o.width > 30 ? Math.min(15.5, o.width * 0.0265) : o.width) : 15 });
const bullets = (items, ref, lvl) => ox.bullets(items, { level: typeof ref === 'number' ? ref : (lvl || 0) });
const numbered = items => ox.numbered(items);
const table = (k, c, h, r, w, o = {}) => ox.table(k, c, h, r, w, { ...o, size: o.size });
module.exports = { ...ox, AlignmentType, figure, bullets, numbered, table, mr: ox.mr, FONT: 'Times New Roman' };
