// npm run them-phan -- --so 2 --ten "Tên phần" --bia bia.jpg [--nen nen.jpg] [--mota "..."] [--bia-co-chu co]
import { docData, ghiData, thamSo, dung, slug, luuAnh } from './thu-vien.mjs';
const t = thamSo(), d = await docData();
if (!t.so || !t.ten || !t.bia) dung('Cách dùng: npm run them-phan -- --so 2 --ten "Tên phần" --bia bia.jpg --nen nen.jpg --mota "Giới thiệu"');
const s = slug(t.ten), cu = d.phan.find(p => p.slug === s);
const bia = await luuAnh(t.bia, s, 'bia', { rong: 800, tiLe: 2 / 3 });
const nen = t.nen ? await luuAnh(t.nen, s, 'nen', { rong: 1920, chatLuong: 80 }) : null;
const p = { so: +t.so, slug: s, ten: t.ten, moTa: t.mota ?? cu?.moTa ?? '', biaCoChu: !!t['bia-co-chu'], bia, nen, chuong: cu?.chuong ?? [] };
d.phan = [...d.phan.filter(x => x.slug !== s), p].sort((a, b) => a.so - b.so);
await ghiData(d);
console.log(`Xong. Phần ${p.so}: ${p.ten} (mã: ${s})`);
