// Hàm dùng chung cho các lệnh thêm phần / thêm chương.
import { readFile, writeFile, mkdir, readdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import sharp from 'sharp';

export const GOC = import.meta.dirname;
const DATA = path.join(GOC, 'data/truyen.json');
export const docData = async () => JSON.parse(await readFile(DATA, 'utf8'));
export const ghiData = d => writeFile(DATA, JSON.stringify(d, null, 2) + '\n');

export function thamSo() {
  const o = { _: [] }, a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith('--')) o[a[i].slice(2)] = a[++i];
    else o._.push(a[i]);
  }
  return o;
}
export const dung = loi => { console.error('\n  ' + loi + '\n'); process.exit(1); };
export const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Lưu ảnh kèm mã băm trong tên, nhờ vậy trình duyệt được phép nhớ ảnh vĩnh viễn.
export async function luuAnh(nguon, thuMuc, ten, { rong = 1080, cat, tiLe, chatLuong = 82, gop } = {}) {
  let s = sharp(nguon).rotate();
  if (cat) s = sharp(await s.extract(cat).toBuffer());
  if (tiLe) {
    const m = await s.metadata();
    const w = Math.min(rong, m.width);
    s = s.resize(w, Math.round(w / tiLe), { fit: 'cover', position: sharp.strategy.attention });
  } else s = s.resize({ width: rong, withoutEnlargement: true });
  const { data, info } = await s.webp({ quality: chatLuong, effort: 6, smartSubsample: true }).toBuffer({ resolveWithObject: true });
  const { data: p } = await sharp(data).resize(1, 1).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const bam = createHash('sha1').update(data).digest('hex').slice(0, 8);
  await mkdir(path.join(GOC, 'anh', thuMuc), { recursive: true });
  const f = `${thuMuc}/${ten}-${bam}.webp`;
  if (gop) gop.push(data); else await writeFile(path.join(GOC, 'anh', f), data);
  return { f, w: info.width, h: info.height, ...(gop && { b: data.length }), mau: '#' + [...p].slice(0, 3).map(x => x.toString(16).padStart(2, '0')).join('') };
}

// Lấy ảnh từng trang: từ file PDF (mỗi trang một ảnh JPEG) hoặc từ một thư mục ảnh.
export async function layTrang(duong) {
  const st = await stat(duong).catch(() => dung(`Không tìm thấy: ${duong}`));
  if (st.isDirectory()) {
    const ds = (await readdir(duong)).filter(f => /\.(jpe?g|png|webp|avif)$/i.test(f))
      .sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
    if (!ds.length) dung('Thư mục này không có ảnh nào.');
    return ds.map(f => path.join(duong, f));
  }
  const { PDFDocument, PDFName, PDFRawStream } = await import('pdf-lib');
  const pdf = await PDFDocument.load(await readFile(duong), { updateMetadata: false });
  return pdf.getPages().map((trang, i) => {
    const xo = trang.node.Resources()?.lookup(PDFName.of('XObject'));
    const anh = (xo?.keys() ?? []).map(k => xo.lookup(k))
      .filter(o => o instanceof PDFRawStream && String(o.dict.lookup(PDFName.of('Filter'))).replace(/[\[\]\s]/g, '') === '/DCTDecode');
    if (anh.length !== 1) dung(`Trang ${i + 1} của PDF không phải một ảnh JPEG nguyên trang.\n  Xuất chương ra thư mục ảnh (001.jpg, 002.jpg...) rồi trỏ lệnh vào thư mục đó.`);
    return Buffer.from(anh[0].getContents());
  });
}
