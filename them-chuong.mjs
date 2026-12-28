// npm run them-chuong -- --phan vang-nien-so-khoi --so 3 --ten "Tên chương" chuong-3.pdf
//   [--mota "..."]  [--anh 14 | --anh anh-bia.jpg]  [--cat trái,trên,rộng,cao]
import { rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { GOC, docData, ghiData, thamSo, dung, luuAnh, layTrang } from './thu-vien.mjs';
const t = thamSo(), d = await docData();
if (!t.phan || !t.so || !t.ten || !t._[0]) dung('Cách dùng: npm run them-chuong -- --phan vang-nien-so-khoi --so 3 --ten "Tên chương" chuong-3.pdf');
const p = d.phan.find(x => x.slug === t.phan) ?? dung(`Chưa có phần "${t.phan}". Các phần đang có: ${d.phan.map(x => x.slug).join(', ') || 'chưa có phần nào'}`);
const nguon = await layTrang(t._[0]), thuMuc = `${p.slug}/chuong-${t.so}`;
const cu = p.chuong.find(c => c.so === +t.so);
let biaNguon = nguon[0];
if (t.anh) biaNguon = /^\d+$/.test(t.anh) ? nguon[+t.anh - 1] ?? dung(`Chương chỉ có ${nguon.length} trang.`) : t.anh;
await rm(path.join(GOC, 'anh', thuMuc), { recursive: true, force: true });
const trang = [], gop = [];
for (const [i, n] of nguon.entries()) {
  trang.push(await luuAnh(n, thuMuc, String(i + 1).padStart(3, '0'), { gop }));
  process.stdout.write(`\r  Nén trang ${i + 1}/${nguon.length}`);
}
// Mọi trang gộp vào một file cho dễ đưa lên GitHub, build.mjs sẽ tách ra lại
await writeFile(path.join(GOC, 'anh', thuMuc, 'trang.goi'), Buffer.concat(gop));
let cat;
if (t.cat) { const [left, top, width, height] = t.cat.split(',').map(Number); cat = { left, top, width, height }; }
const anh = await luuAnh(biaNguon, thuMuc, 'bia', { cat, tiLe: 16 / 9, chatLuong: 86 });
const c = { so: +t.so, slug: `chuong-${t.so}`, ten: t.ten, moTa: t.mota ?? cu?.moTa ?? '', anh, trang };
p.chuong = [...p.chuong.filter(x => x.so !== c.so), c].sort((a, b) => a.so - b.so);
await ghiData(d);
console.log(`\nXong. ${p.ten}, chương ${c.so}: ${c.ten} (${trang.length} trang)`);
