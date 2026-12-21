// Hoạt động 4, Sách lật: 25 tranh quả bóng nảy (vẽ lại từ mẫu in của lớp). Lật chậm: 1 tranh mỗi giây, hiện số tranh,
// tranh chính có sao. Lật nhanh: 12 tranh mỗi giây, lật đi lật lại. Em cũng kéo mép phải của sách để lật,
// hoặc chạm nửa phải (tranh sau), nửa trái (tranh trước). Lật tới tranh cuối, hoặc lật nhanh 2 giây, thì được sao.
// Số tranh của phim chỉ nêu bằng chữ và số; 24 tranh của phim thử xem ở bước cuối Túi mù.
import { SACH_LAT } from '../../noi_dung_b1.js';
import { h, icon, nut } from '../../ui.js';
import { keu } from '../../am_thanh.js';
import { itChuyenDong, phaoGiay } from '../../hieu_ung.js';
import { khungB1, nutTiep } from './khung.js';

const anhThe = (n) => `img/sach_lat/the_${String(n).padStart(2, '0')}.png`;
const NHANH_MS = 1000 / 12;

const giuaKhoang = (x, a, b) => Math.max(a, Math.min(b, x));
const muot = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

// khiDoi(n): tranh trên cùng vừa đổi. khiDaXem(): em đã xem sách lật. Trả về { el, dung }.
function sachLat(khiDoi, khiDaXem) {
  const N = SACH_LAT.so_the;
  let k = 1;
  let dang_lat = false;
  let che_do = null; // 'cham' | 'nhanh'
  let hen = null;
  let raf = null;
  let da_xem = false;
  let keo = null; // đang kéo trang: { id, x0, huong (1 tới, -1 lùi, 2 hết sách), p }
  const anh = Array.from({ length: N }, (_, j) => Object.assign(new Image(), { src: anhThe(j + 1) })); // nạp sẵn để lật nhanh không nháy

  const duoi = h('img', { class: 'sl-duoi', alt: '', draggable: 'false', src: anhThe(1) });
  const mat_anh = h('img', { alt: '', draggable: 'false' });
  const toi = h('span', { class: 'sl-toi' });
  const lung = h('span', { class: 'sl-lung' });
  const bong = h('span', { class: 'sl-bong' });
  const lat = h('span', { class: 'sl-lat', hidden: true }, h('span', { class: 'sl-mat' }, mat_anh, toi), lung);
  const sach = h('div', { class: 'sl-sach', role: 'img', 'aria-label': 'Sách lật quả bóng nảy' },
    duoi, bong, lat, h('span', { class: 'sl-kep' }), h('span', { class: 'sl-mep', 'aria-hidden': 'true' }, icon('arrow_left', { co: 26 })));

  const daXem = () => {
    if (da_xem) return;
    da_xem = true;
    khiDaXem();
  };

  // p = 0: trang nằm phẳng; p = 1: trang đã lật qua gáy.
  const datGoc = (p) => {
    lat.style.transform = `rotateY(${-180 * p}deg)`;
    toi.style.opacity = String(Math.min(1, p * 2) * 0.45);
    lung.style.opacity = String(p < 0.7 ? 1 : (1 - p) / 0.3);
    bong.style.opacity = String(Math.sin(Math.PI * p) * 0.55);
  };

  const hien = (n) => {
    k = n;
    duoi.src = anh[n - 1].src;
    lat.hidden = true;
    bong.style.opacity = '0';
    khiDoi(n);
    if (n === N) daXem();
  };

  const chay = (tu, den, ms) => new Promise((ok) => {
    if (itChuyenDong()) {
      datGoc(den);
      ok();
      return;
    }
    const t0 = performance.now();
    const buoc = (t) => {
      const x = Math.min(1, Math.max(0, (t - t0) / ms)); // khung hình đầu có thể mang mốc sớm hơn t0
      datGoc(tu + (den - tu) * muot(x));
      if (x < 1) raf = requestAnimationFrame(buoc);
      else ok();
    };
    raf = requestAnimationFrame(buoc);
  });

  // Chuẩn bị trang lật. Tới: trang k lật đi, lộ trang k + 1. Lùi: trang k - 1 lật về, phủ lên trang k.
  const chuanBi = (toi_truoc) => {
    mat_anh.src = anh[(toi_truoc ? k : k - 1) - 1].src;
    duoi.src = anh[(toi_truoc ? k + 1 : k) - 1].src;
    datGoc(toi_truoc ? 0 : 1);
    lat.hidden = false;
  };

  const latMot = async (toi_truoc, ms = 450) => {
    if (dang_lat || (toi_truoc ? k >= N : k <= 1)) return;
    dang_lat = true;
    chuanBi(toi_truoc);
    keu('lat');
    await chay(toi_truoc ? 0 : 1, toi_truoc ? 1 : 0, ms);
    hien(toi_truoc ? k + 1 : k - 1);
    dang_lat = false;
  };

  // Dừng lật tự động và bỏ trang đang lật dở (nếu có).
  const dung = () => {
    clearTimeout(hen);
    clearInterval(hen);
    hen = null;
    che_do = null;
    if (dang_lat && !keo) {
      cancelAnimationFrame(raf);
      dang_lat = false;
      hien(k);
    }
    capNhatNut();
  };

  const latCham = () => {
    const dang = che_do === 'cham';
    dung();
    if (dang) return;
    che_do = 'cham';
    capNhatNut();
    if (k >= N) hien(1);
    const buoc = async () => {
      if (che_do !== 'cham') return;
      await latMot(true);
      if (che_do !== 'cham') return;
      if (k >= N) dung();
      else hen = setTimeout(buoc, 550);
    };
    hen = setTimeout(buoc, 300);
  };

  const latNhanh = () => {
    const dang = che_do === 'nhanh';
    dung();
    if (dang) return;
    che_do = 'nhanh';
    capNhatNut();
    let huong = k >= N ? -1 : 1; // lật đi rồi lật lại: bóng nảy liền mạch, không nhảy cóc
    const t0 = performance.now();
    hen = setInterval(() => {
      if (k + huong > N || k + huong < 1) huong = -huong;
      hien(k + huong);
      if (performance.now() - t0 > 2000) daXem();
    }, NHANH_MS);
  };

  const nut_cham = nut('', { kieu: 'phu', lop: 'nut-to', on: latCham });
  const nut_nhanh = nut('', { kieu: 'chinh', lop: 'nut-to', on: latNhanh });
  function capNhatNut() {
    nut_cham.replaceChildren(icon(che_do === 'cham' ? 'player_pause' : 'player_play'), h('span', { text: che_do === 'cham' ? 'Dừng' : 'Lật chậm' }));
    nut_nhanh.replaceChildren(icon(che_do === 'nhanh' ? 'player_pause' : 'bolt'), h('span', { text: che_do === 'nhanh' ? 'Dừng' : 'Lật nhanh' }));
    nut_cham.setAttribute('aria-pressed', String(che_do === 'cham'));
    nut_nhanh.setAttribute('aria-pressed', String(che_do === 'nhanh'));
  }
  capNhatNut();

  // Kéo sang trái: lật tới. Kéo sang phải: lật lùi. Chạm (không kéo): nửa phải lật tới, nửa trái lật lùi.
  const di = (e) => {
    if (!keo || e.pointerId !== keo.id) return;
    const dx = e.clientX - keo.x0;
    if (!keo.huong) {
      if (Math.abs(dx) < 8) return;
      keo.huong = dx < 0 ? 1 : -1;
      if ((keo.huong === 1 && k >= N) || (keo.huong === -1 && k <= 1)) keo.huong = 2; // hết sách: không lật
      else chuanBi(keo.huong === 1);
    }
    if (keo.huong === 2) return;
    e.preventDefault();
    const rong = sach.getBoundingClientRect().width * 0.8;
    keo.p = keo.huong === 1 ? giuaKhoang(-dx / rong, 0, 1) : 1 - giuaKhoang(dx / rong, 0, 1);
    datGoc(keo.p);
  };
  const tha = async (e) => {
    if (!keo || e.pointerId !== keo.id) return;
    const { huong, p, x0 } = keo;
    keo = null;
    window.removeEventListener('pointermove', di);
    window.removeEventListener('pointerup', tha);
    window.removeEventListener('pointercancel', tha);
    dang_lat = false;
    if (!huong) {
      if (e.type === 'pointerup') {
        const r = sach.getBoundingClientRect();
        latMot(x0 > r.left + r.width / 2);
      }
      return;
    }
    if (huong === 2) return;
    dang_lat = true;
    const xong = e.type !== 'pointercancel' && (huong === 1 ? p > 0.3 : p < 0.7);
    if (xong) keu('lat');
    await chay(p, huong === 1 ? Number(xong) : Number(!xong), 260);
    hien(xong ? k + huong : k);
    dang_lat = false;
  };
  sach.addEventListener('pointerdown', (e) => {
    if (keo || (e.pointerType === 'mouse' && e.button !== 0)) return;
    dung();
    if (dang_lat) return;
    dang_lat = true;
    keo = { id: e.pointerId, x0: e.clientX, huong: 0, p: 0 };
    try {
      sach.setPointerCapture(e.pointerId);
    } catch {
      // vẫn nghe ở window
    }
    window.addEventListener('pointermove', di, { passive: false });
    window.addEventListener('pointerup', tha);
    window.addEventListener('pointercancel', tha);
  });

  hien(1);
  return {
    el: h('div', { class: 'sl-khung' }, sach, h('div', { class: 'hang-nut sl-nut' }, nut_cham, nut_nhanh)),
    dung: () => {
      dung();
      cancelAnimationFrame(raf);
    },
  };
}

export function manSachLat() {
  const k = khungB1('sach-lat');
  const tranh_dang_xem = h('p', { class: 'sl-so' });
  const sach = sachLat((n) => {
    // replaceChildren biến null thành chữ "null", nên tranh thường chỉ có một phần tử
    const so = h('span', { text: `Tranh ${n}/${SACH_LAT.so_the}` });
    if (SACH_LAT.tranh_chinh.includes(n)) {
      tranh_dang_xem.replaceChildren(so, h('span', { class: 'sl-chinh' }, icon('star', { co: 22, to_mau: true }), h('span', { text: 'Tranh chính' })));
    } else {
      tranh_dang_xem.replaceChildren(so);
    }
  }, () => {
    k.xong();
    phaoGiay();
    keu('xong');
  });
  k.don.add(sach.dung);

  k.than.replaceChildren(h('div', { class: 'sl-san' },
    sach.el,
    h('div', { class: 'sl-ben' },
      tranh_dang_xem,
      h('p', { class: 'sl-chu-thich', text: SACH_LAT.chu_thich }),
      h('p', { class: 'nhac' }, icon('arrow_left', { co: 22 }), h('span', { text: SACH_LAT.keo_mep })),
      h('p', { class: 'sl-so-tranh' }, icon('movie', { co: 30 }), h('span', { text: SACH_LAT.so_tranh })),
      h('div', { class: 'b1-noi' }, h('p', { class: 'b1-cau-noi', text: SACH_LAT.ket.cau_noi }), nutTiep(SACH_LAT.ket.tiep, '#/b1/tui-mu')))));
  return { el: k.el, don_dep: k.don_dep };
}
