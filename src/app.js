{
const KHOA = 'yaoyao:tien-do';
const doc = () => { try { return JSON.parse(localStorage.getItem(KHOA)) || {}; } catch { return {}; } };
const ghi = (k, v) => { try { const o = doc(); o[k] = { ...o[k], ...v, luc: Date.now() }; localStorage.setItem(KHOA, JSON.stringify(o)); } catch {} };
const muc = JSON.parse(document.getElementById('muc-luc').textContent);
let dung = new AbortController();

// Vạch tiến độ trên ảnh chương và nút "Đọc tiếp"
function tienDo(v) {
  const o = doc();
  for (const m of muc) {
    const t = o[m.k]; if (!t) continue;
    v.querySelectorAll(`[data-vach="${m.k}"]`).forEach(x => x.style.width = (t.xong ? 100 : t.trang / m.n * 100) + '%');
    v.querySelectorAll(`[data-trang-thai="${m.k}"]`).forEach(x => x.textContent = t.xong ? `${m.n} trang, đã đọc xong` : `Đang đọc trang ${t.trang}/${m.n}`);
  }
  v.querySelectorAll('[data-doc-tiep]').forEach(a => {
    const ds = muc.filter(m => m.k.startsWith(a.dataset.docTiep));
    const gan = ds.filter(m => o[m.k]).sort((x, y) => o[y.k].luc - o[x.k].luc)[0];
    if (!gan) return;
    let m = gan, t = o[gan.k], chu;
    if (t.dang === false || t.xong && !t.dang) {
      const sau = ds[ds.indexOf(gan) + 1];
      if (sau) { m = sau; t = o[sau.k]; chu = t && !t.xong ? null : `Đọc chương ${sau.so}`; }
      else { m = ds[0]; chu = 'Đọc lại từ đầu'; }
    }
    a.href = m.u;
    a.querySelector('span').textContent = chu ?? `Đọc tiếp chương ${m.so}, trang ${t.trang}`;
  });
}

function keNgang(v, signal) {
  v.querySelectorAll('.truot').forEach(k => {
    const d = k.querySelector('.day'), [t, p] = k.querySelectorAll('.mui');
    const xet = () => { t.hidden = d.scrollLeft < 8; p.hidden = d.scrollLeft + d.clientWidth > d.scrollWidth - 8; };
    const di = h => d.scrollBy({ left: h * d.clientWidth * .8, behavior: 'smooth' });
    t.addEventListener('click', () => di(-1), { signal }); p.addEventListener('click', () => di(1), { signal });
    d.addEventListener('scroll', xet, { signal, passive: true }); addEventListener('resize', xet, { signal }); xet();
  });
}

function trinhDoc(v, signal) {
  const k = v.dataset.khoa, anh = [...v.querySelectorAll('.cuon>img')], n = anh.length;
  const keo = v.querySelector('.keo'), so = v.querySelector('output'), bao = v.querySelector('.bao'), het = v.querySelector('.het');
  const cuon = v.querySelector('.cuon');
  let trang = 1, y0 = 0, dangKeo = false, cho = 0, san = false;
  const vach = () => keo.style.setProperty('--p', (keo.value - 1) / (n - 1 || 1));
  const hien = t => { so.textContent = `${t}/${n}`; keo.value = t; vach(); };
  const toi = (t, muot) => scrollTo({ top: anh[t - 1].getBoundingClientRect().top + scrollY, behavior: muot ? 'smooth' : 'instant' });
  // Tải sẵn vài trang phía trước để cuộn không bị hụt ảnh
  const taiTruoc = t => anh.slice(t, t + 4).forEach(i => i.loading = 'eager');

  const cu = doc()[k];
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (cu && cu.trang > 1 && !(cu.xong && !cu.dang)) {
    trang = Math.min(cu.trang, n); toi(trang);
    bao.querySelector('span').textContent = `Đọc tiếp từ trang ${trang}`; bao.hidden = false;
    bao.querySelector('button').addEventListener('click', () => { bao.hidden = true; toi(1); }, { signal });
    setTimeout(() => bao.hidden = true, 6000);
  } else scrollTo({ top: 0, behavior: 'instant' });
  hien(trang); taiTruoc(trang); y0 = scrollY;
  requestAnimationFrame(() => { san = true; });

  function xet() {
    cho = 0;
    if (!san || v.hidden) return;
    const y = scrollY, giua = innerHeight / 2, hop = cuon.getBoundingClientRect();
    // Mọi trang gần như cùng khổ: đoán vị trí rồi chỉnh, khỏi đo cả chương mỗi khung hình
    let i = Math.max(0, Math.min(n - 1, Math.floor((giua - hop.top) / anh[0].offsetHeight)));
    while (i < n - 1 && anh[i].getBoundingClientRect().bottom < giua) i++;
    while (i > 0 && anh[i].getBoundingClientRect().top > giua) i--;
    const oHet = het.getBoundingClientRect().top < innerHeight * .7;
    if (i + 1 !== trang) { trang = i + 1; if (!dangKeo) hien(trang); taiTruoc(trang); ghi(k, { trang, n, dang: true }); }
    if (oHet && !v.dataset.xong) { v.dataset.xong = 1; ghi(k, { trang: n, n, xong: true, dang: false }); taiSau(); }
    if (!oHet && v.dataset.xong) delete v.dataset.xong;
    if (oHet || y < 80) v.classList.remove('an-thanh');
    else if (!dangKeo && Math.abs(y - y0) > 12) v.classList.toggle('an-thanh', y > y0);
    if (Math.abs(y - y0) > 12) y0 = y;
  }
  const taiSau = () => { if (v.dataset.sau && !v.dataset.sau.startsWith('#')) { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = v.dataset.sau; document.head.append(l); } };
  addEventListener('scroll', () => { cho ||= requestAnimationFrame(xet); }, { signal, passive: true });
  cuon.addEventListener('click', e => { if (e.target.tagName === 'IMG' && !e.target.closest('.het')) v.classList.toggle('an-thanh'); }, { signal });
  keo.addEventListener('input', () => { dangKeo = true; so.textContent = `${keo.value}/${n}`; vach(); }, { signal });
  keo.addEventListener('change', () => { toi(+keo.value); setTimeout(() => dangKeo = false, 120); }, { signal });
  const chon = v.querySelector('select');
  chon.value = [...chon.options].find(o => o.defaultSelected).value;
  chon.addEventListener('change', e => { location.href = e.target.value; }, { signal });
  addEventListener('keydown', e => {
    if (e.target.matches('input,select') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowRight' && trang < n) toi(trang + 1, true);
    if (e.key === 'ArrowLeft' && trang > 1) toi(trang - 1, true);
  }, { signal });
  v.addEventListener('focusin', e => { if (e.target.closest('.thanh') && e.target.matches(':focus-visible')) v.classList.remove('an-thanh'); }, { signal });
}

// Bấm vào A Yao thì nó ăn mừng một chút
function chao(v, signal) {
  v.querySelectorAll('.ayao-ngoi').forEach(b => {
    const vui = new Image(); let hen;
    vui.className = 'vui'; vui.alt = '';
    b.addEventListener('pointerenter', () => { vui.src ||= b.dataset.vui; }, { signal });
    b.addEventListener('click', () => {
      vui.src ||= b.dataset.vui; vui.remove(); b.append(vui); b.classList.add('dang-vui');
      clearTimeout(hen); hen = setTimeout(() => { vui.remove(); b.classList.remove('dang-vui'); }, 1400);
    }, { signal });
  });
}

function mo(v) {
  dung.abort(); dung = new AbortController();
  tienDo(v);
  if (v.dataset.loai === 'doc') trinhDoc(v, dung.signal);
  else { if ('scrollRestoration' in history) history.scrollRestoration = 'auto'; keNgang(v, dung.signal); chao(v, dung.signal); }
}

const xem = [...document.querySelectorAll('.xem')];
if (xem.length > 1) {                       // bản gộp một file, chuyển trang bằng #
  const chuyen = () => {
    const v = xem.find(x => x.id === 'v-' + location.hash.slice(1)) ?? xem[0];
    xem.forEach(x => x.hidden = x !== v);
    if (v.dataset.loai !== 'doc') scrollTo({ top: 0, behavior: 'instant' });
    mo(v);
  };
  addEventListener('hashchange', chuyen); chuyen();
} else {
  mo(xem[0]);
  addEventListener('pageshow', e => { if (e.persisted) tienDo(xem[0]); });
}
}
