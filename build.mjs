// Dựng toàn bộ web thành file tĩnh trong dist/. Không cần cài thư viện nào.
import { readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const GOC = import.meta.dirname;
const GOP = process.argv.includes('--gop');            // gộp mọi trang vào một file để xem thử
const DIST = path.join(GOC, GOP ? 'dist-gop' : 'dist');
const d = JSON.parse(await readFile(path.join(GOC, 'data/truyen.json'), 'utf8'));
const MIEN = process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : '';

await rm(DIST, { recursive: true, force: true });
await mkdir(path.join(DIST, 'tinh'), { recursive: true });
await cp(path.join(GOC, 'anh'), path.join(DIST, 'anh'), { recursive: true, filter: f => !f.endsWith('.goi') });
// Mỗi chương là một file trang.goi gồm các ảnh nối nhau; tách ra thành từng ảnh
for (const p of d.phan) for (const c of p.chuong) {
  const goi = await readFile(path.join(GOC, 'anh', p.slug, c.slug, 'trang.goi'));
  let i = 0;
  for (const t of c.trang) await writeFile(path.join(DIST, 'anh', t.f), goi.subarray(i, i += t.b));
  if (i !== goi.length) throw new Error(`File trang.goi của ${p.slug}/${c.slug} bị lệch, hãy thêm lại chương này.`);
}
await cp(path.join(GOC, 'font'), path.join(DIST, 'font'), { recursive: true });

const R = GOP ? '' : '/';
async function tinh(file, sua = b => b) {
  const b = sua(await readFile(path.join(GOC, 'src', file))), e = path.extname(file);
  const f = `tinh/${path.basename(file, e)}-${createHash('sha1').update(b).digest('hex').slice(0, 8)}${e}`;
  await writeFile(path.join(DIST, f), b);
  return R + f;
}
// Mascot A Yao, đã viền kem để nổi trên nền tối. Bản đủ tư thế nằm trong src/ayao/
const AY = {};
for (const t of ['cheer', 'sleeping', 'bookmark', 'confused', 'idle', 'idle-tinh', 'running-nho']) AY[t] = await tinh(`ayao/${t}.webp`);
const CSS = await tinh('style.css', b => String(b).replaceAll('AYAO_CHAY', path.basename(AY['running-nho']))), JS = await tinh('app.js'), WEB = await tinh('web.webp'), LOGO = await tinh('logo.webp'), OG = await tinh('og.jpg'), ICON = await tinh('icon.png');

const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const A = f => R + 'anh/' + f;
const nha = GOP ? '#trang-chu' : '/';
const uPhan = p => GOP ? '#' + p.slug : `/truyen/${d.slug}/${p.slug}`;
const uChuong = (p, c) => GOP ? `#${p.slug}-${c.slug}` : `/truyen/${d.slug}/${p.slug}/${c.slug}`;
const khoa = (p, c) => `${p.slug}/${c.slug}`;
const phan = d.phan.filter(p => p.chuong.length);
if (!phan.length) throw new Error('Chưa có chương nào trong data/truyen.json');
const tongTrang = p => p.chuong.reduce((s, c) => s + c.trang.length, 0);
const mucLuc = ps => ps.flatMap(p => p.chuong.map(c => ({ k: khoa(p, c), u: uChuong(p, c), so: c.so, phan: p.so, n: c.trang.length })));

const I = {
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l13-7.5z"/></svg>',
  lui: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  toi: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
};
const logo = (cls = '') => `<img class="${cls}" src="${LOGO}" width="632" height="131" alt="${e(d.ten)}">`;
const ayao = (t, cls = '') => `<img class="ayao ${cls}" src="${AY[t]}" alt="" loading="lazy" decoding="async">`;
const ayaoNgoi = `<button class="ayao-ngoi" type="button" aria-label="Chào A Yao" data-vui="${AY.cheer}"><picture><source media="(prefers-reduced-motion:reduce)" srcset="${AY['idle-tinh']}"><img src="${AY.idle}" alt="A Yao, tiểu hồ ly của YaoYao"></picture></button>`;
const thanhTren = `<header class="dau"><a class="dau-logo" href="${nha}"><img src="${WEB}" width="599" height="120" alt="${e(d.web)}"></a></header>`;
const chanTrang = `<footer class="chan"><img src="${WEB}" width="599" height="120" alt="${e(d.web)}" loading="lazy"><p>${e(d.ten)}. Tác giả: ${e(d.tacGia)}.</p></footer>`;

// Tên phần trên bìa: tối đa hai dòng cân nhau, chữ tự nhỏ lại khi tên dài
function chuBia(ten) {
  const w = ten.split(' '), g = Math.ceil(w.length / 2);
  const dong = w.length > 1 ? [w.slice(0, g).join(' '), w.slice(g).join(' ')] : w;
  return `<b style="font-size:${Math.min(25, 190 / Math.max(...dong.map(x => x.length))).toFixed(1)}cqw">${dong.map(e).join('<br>')}</b>`;
}
const bia = (p, ut) => `<span class="bia"${GOP ? '' : ` style="view-transition-name:bia-${p.slug}"`}>
<img src="${A(p.bia.f)}" width="${p.bia.w}" height="${p.bia.h}" alt="Bìa phần ${p.so}: ${e(p.ten)}" style="background:${p.bia.mau}"${ut ? '' : ' loading="lazy"'} decoding="async">
${p.biaCoChu ? '' : `<span class="bia-chu" aria-hidden="true"><img src="${LOGO}" width="632" height="131" alt="">${chuBia(p.ten)}<i>Phần ${p.so}</i></span>`}</span>`;
const anhChuong = (c, k) => `<span class="canh"><img src="${A(c.anh.f)}" width="${c.anh.w}" height="${c.anh.h}" alt="" style="background:${c.anh.mau}" loading="lazy" decoding="async"><b>${e(c.ten)}</b><i class="vach" data-vach="${k}"></i></span>`;
const nutDoc = ps => `<a class="nut chinh" data-doc-tiep="${ps.length > 1 ? '' : ps[0].slug + '/'}" href="${uChuong(ps[0], ps[0].chuong[0])}">${I.doc}<span>Đọc từ chương 1</span></a>`;

function trangChu() {
  const p = phan.at(-1), nen = p.nen ?? p.bia;
  return { id: 'trang-chu', loai: 'chu', tua: `${d.web} | Đọc truyện ${d.ten}`, moTa: d.moTa, than: `${thanhTren}
<main>
<section class="man">
<picture><source media="(max-width:760px)" srcset="${A(p.bia.f)}"><img class="man-nen" src="${A(nen.f)}" width="${nen.w}" height="${nen.h}" alt="" fetchpriority="high"></picture>
<div class="man-chu"><h1>${logo('logo-lon')}</h1>
<p class="man-phan">Phần ${p.so}: ${e(p.ten)}</p>
<p class="gioi-thieu">${e(p.moTa)}</p>
<div class="hang-nut">${nutDoc(phan)}<a class="nut" href="${uPhan(p)}">Xem các chương</a></div></div>
</section>
<div class="cac-ke">
${phan.map((p, i) => `<section class="ke" aria-labelledby="ke-${p.slug}">
<h2 id="ke-${p.slug}"><a href="${uPhan(p)}">Phần ${p.so}: ${e(p.ten)}</a></h2>
<div class="truot">${i ? '' : ayaoNgoi}<button class="mui trai" aria-label="Cuộn sang trái" hidden>${I.lui}</button>
<ul class="day"><li class="o-bia"><a href="${uPhan(p)}">${bia(p)}</a></li>
${p.chuong.map(c => `<li class="o-chuong"><a href="${uChuong(p, c)}">${anhChuong(c, khoa(p, c))}<span class="ten-o">Chương ${c.so}: ${e(c.ten)}</span><span class="phu">${c.trang.length} trang</span></a></li>`).join('\n')}</ul>
<button class="mui phai" aria-label="Cuộn sang phải" hidden>${I.toi}</button></div></section>`).join('\n')}
</div></main>${chanTrang}` };
}

function trangPhan(p) {
  return { id: p.slug, loai: 'phan', duong: `truyen/${d.slug}/${p.slug}`, tua: `${p.ten}, phần ${p.so} | ${d.web}`, moTa: p.moTa, than: `${thanhTren}
<main class="phan">
<img class="phan-nen" src="${A((p.nen ?? p.bia).f)}" alt="" width="1920" height="1080">
<div class="phan-dau">${bia(p, true)}
<div class="phan-chu"><h1>${e(p.ten)}</h1><p class="phu">Phần ${p.so} của ${e(d.ten)}. ${p.chuong.length} chương, ${tongTrang(p)} trang.</p>
<p class="gioi-thieu">${e(p.moTa)}</p><div class="hang-nut">${nutDoc([p])}</div></div></div>
<h2>Các chương</h2>
<ol class="ds">
${p.chuong.map(c => `<li><a href="${uChuong(p, c)}">${anhChuong(c, khoa(p, c))}<span class="ds-chu"><strong>Chương ${c.so}: ${e(c.ten)}</strong><span class="ds-mota">${e(c.moTa)}</span><span class="phu" data-trang-thai="${khoa(p, c)}">${c.trang.length} trang</span></span></a></li>`).join('\n')}
</ol></main>${chanTrang}` };
}

function trangDoc(p, c, i) {
  const truoc = p.chuong[i - 1], sau = p.chuong[i + 1], id = `${p.slug}-${c.slug}`, n = c.trang.length;
  const nut = (x, ic, t) => x ? `<a class="tron" href="${uChuong(p, x)}" aria-label="${t}: ${e(x.ten)}">${ic}</a>` : `<span class="tron tat" aria-hidden="true">${ic}</span>`;
  return { id, loai: 'doc', duong: `truyen/${d.slug}/${p.slug}/${c.slug}`, tua: `${d.ten}, chương ${c.so}: ${c.ten} | ${d.web}`, moTa: c.moTa, khoa: khoa(p, c), sau: sau && uChuong(p, sau), than: `
<header class="doc-dau thanh"><a class="tron" href="${uPhan(p)}" aria-label="Về phần ${e(p.ten)}">${I.lui}</a>
<p><strong>Chương ${c.so}: ${e(c.ten)}</strong><span>${e(p.ten)}</span></p>
<label class="chon"><span class="an">Chọn chương</span><select id="chon-${id}">${p.chuong.map(x => `<option value="${uChuong(p, x)}"${x === c ? ' selected' : ''}>Chương ${x.so}</option>`).join('')}</select></label></header>
<main class="cuon"><h1 class="an">Chương ${c.so}: ${e(c.ten)}</h1>
${c.trang.map((t, j) => `<img src="${A(t.f)}" width="${t.w}" height="${t.h}" alt="Trang ${j + 1}" style="background:${t.mau}"${j < 2 ? '' : ' loading="lazy"'} decoding="async">`).join('\n')}
<section class="het"><div class="he-thong">${ayao(sau ? 'cheer' : 'sleeping', 'tren-bang')}<p>Chương ${c.so}: hoàn thành</p></div>
${sau ? `<a class="tiep" href="${uChuong(p, sau)}"${''}>${anhChuong(sau, khoa(p, sau))}<span class="nut chinh">${I.doc}<span>Đọc chương ${sau.so}</span></span></a><a class="nut" href="${uPhan(p)}">Xem các chương</a>`
    : `<p class="gioi-thieu">Đây là chương mới nhất của phần ${e(p.ten)}.</p><a class="nut" href="${uPhan(p)}">Xem các chương</a>`}</section></main>
<div class="bao" role="status" hidden>${ayao('bookmark')}<span></span><button type="button">Đọc từ đầu</button></div>
<nav class="doc-chan thanh" aria-label="Điều khiển đọc">${nut(truoc, I.lui, 'Chương trước')}
<input id="keo-${id}" class="keo" type="range" min="1" max="${n}" value="1" aria-label="Nhảy tới trang"><output>1/${n}</output>${nut(sau, I.toi, 'Chương sau')}</nav>` };
}

const trang = [trangChu(), ...phan.flatMap(p => [trangPhan(p), ...p.chuong.map((c, i) => trangDoc(p, c, i))])];
const muc = JSON.stringify(mucLuc(phan)).replace(/</g, '\\u003c');
const khung = t => `<div class="xem" id="v-${t.id}" data-loai="${t.loai}"${t.khoa ? ` data-khoa="${t.khoa}"` : ''}${t.sau ? ` data-sau="${t.sau}"` : ''}${GOP && t.loai !== 'chu' ? ' hidden' : ''}>${t.than}</div>`;
const goi = (t, than) => `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><title>${e(t.tua)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1${GOP ? '' : ',viewport-fit=cover'}">
<meta name="description" content="${e(t.moTa)}"><meta name="theme-color" content="#0b0e16">
${GOP ? `<meta name="claude:search" content="${e(d.web)}: web đọc truyện tranh ${e(d.ten)} kiểu Netflix: trang chủ, bìa từng phần, ảnh từng chương và trình đọc cuộn dọc nhớ chỗ đang đọc.">` : `<meta property="og:type" content="website"><meta property="og:site_name" content="${e(d.web)}"><meta property="og:title" content="${e(t.tua)}"><meta property="og:description" content="${e(t.moTa)}"><meta property="og:image" content="${MIEN}${OG}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${ICON}"><link rel="apple-touch-icon" href="${ICON}">
<link rel="preload" href="/font/bvp-vietnamese-400.woff2" as="font" type="font/woff2" crossorigin>
<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/truyen/*"},"eagerness":"moderate"}]}</script>`}
<link rel="stylesheet" href="${CSS}"></head>
<body>${than}
<script type="application/json" id="muc-luc">${muc}</script><script src="${JS}" defer></script></body></html>`;

if (GOP) await writeFile(path.join(DIST, 'index.html'), goi(trang[0], trang.map(khung).join('\n')));
else {
  for (const t of trang) {
    const f = path.join(DIST, (t.duong ?? 'index') + '.html');
    await mkdir(path.dirname(f), { recursive: true });
    await writeFile(f, goi(t, khung(t)));
  }
  const loi = { id: '404', loai: 'loi', tua: `Không có trang này | ${d.web}`, moTa: '', than: `${thanhTren}<main class="khong-co"><div class="he-thong do">${ayao('confused', 'tren-bang')}<p>Không có dữ liệu</p></div><p class="gioi-thieu">Đường dẫn này không có trang nào. Có thể chương đã đổi địa chỉ.</p><a class="nut chinh" href="/">Về trang chủ</a></main>` };
  await writeFile(path.join(DIST, '404.html'), goi(loi, khung(loi)));
}
console.log(`Đã dựng ${trang.length} trang vào ${path.basename(DIST)}/`);
