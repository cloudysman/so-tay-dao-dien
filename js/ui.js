// Các hàm dựng giao diện dùng chung: phần tử, biểu tượng, hộp xác nhận, lớp phủ, thông báo nhỏ.
import './cham_nut.js';
import { ICONS } from './icons.js';
import { dich } from './dich.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

// h('button', { class: 'nut', on: { click } }, 'Chữ', con...). Chữ và các nhãn này được đổi sang ngôn ngữ đang dùng.
const NHAN_DOI_NGU = new Set(['aria-label', 'title', 'alt', 'placeholder']);
export function h(the, thuoc_tinh = {}, ...con) {
  const el = document.createElement(the);
  for (const [k, v] of Object.entries(thuoc_tinh)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = dich(v);
    else if (k === 'style' && typeof v === 'object') {
      for (const [ten, gt] of Object.entries(v)) {
        if (ten.startsWith('--')) el.style.setProperty(ten, gt);
        else el.style[ten] = gt;
      }
    }
    else if (k === 'on') for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k === 'value') el.value = v;
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : NHAN_DOI_NGU.has(k) ? dich(v) : v);
  }
  for (const c of con.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(dich(String(c))));
  }
  return el;
}

// Máy dùng chuột và bàn phím thật. iPad, điện thoại có bàn phím ảo kèm nút micro, máy này thì không.
export const laMayTinh = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

// Biểu tượng SVG nét: stroke currentColor, nét 2, đầu tròn.
export function icon(ten, { co = 28, to_mau = false, lop = '' } = {}) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', co);
  svg.setAttribute('height', co);
  svg.setAttribute('fill', to_mau ? 'currentColor' : 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  if (lop) svg.setAttribute('class', lop);
  const p = document.createElementNS(SVG_NS, 'path');
  p.setAttribute('d', ICONS[ten] || '');
  svg.append(p);
  return svg;
}

// Vẽ biểu tượng lên canvas (ảnh bài làm, phim nháp): góc trên trái (x, y), cạnh co px.
export function veBieuTuong(ctx, ten, x, y, co, mau) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(co / 24, co / 24);
  ctx.strokeStyle = mau;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(ICONS[ten] || ''));
  ctx.restore();
}

// Nút có biểu tượng và chữ.
export function nut(chu, { bieu_tuong, kieu = 'phu', lop = '', on, nhan } = {}) {
  return h('button', { type: 'button', class: `nut nut-${kieu} ${lop}`.trim(), on: on ? { click: on } : undefined, 'aria-label': nhan },
    bieu_tuong ? icon(bieu_tuong) : null, chu ? h('span', { text: chu }) : null);
}

// Cỡ thật (rộng, cao) của ảnh nhân vật trong www/img. Có sẵn width, height thì trình duyệt giữ đúng chỗ cho ảnh
// trước khi ảnh tải xong: chữ và nút bên dưới không bị đẩy xuống ngay lúc bé đang chạm (cong_cu/kiem_tra.py soát bảng này).
const CO_HINH = {
  mai_cuoi_tit: [350, 419], mai_giai_thich: [387, 411], mai_kinh_lup_lon: [463, 512], mai_mim_cuoi: [356, 411],
  mai_soi_kinh_lup: [372, 408], pai_chao_lon: [458, 512], pai_co_y_tuong: [378, 482], pai_cuoi_lon: [351, 451],
  pai_dang_nghi: [345, 447], pai_ngac_nhien: [338, 443], pai_vui_chao: [394, 442],
};

// Đặt (hoặc đổi) ảnh nhân vật cho một thẻ img: đường dẫn cùng cỡ thật của ảnh.
export function datHinhNhanVat(img, ten) {
  const [rong, cao] = CO_HINH[ten] || [0, 0];
  if (rong) Object.assign(img, { width: rong, height: cao });
  img.src = `img/${ten}.png`;
  return img;
}

export function hinhNhanVat(ten, lop = '') {
  return datHinhNhanVat(h('img', { alt: '', class: lop, draggable: 'false', decoding: 'async' }), ten);
}

export function cho(ms) {
  return new Promise((ok) => setTimeout(ok, ms));
}

const hai = (n) => String(n).padStart(2, '0');
export const gioPhut = (t) => `${hai(new Date(t).getHours())}:${hai(new Date(t).getMinutes())}`;
export const ngayThang = (t) => `${hai(new Date(t).getDate())}/${hai(new Date(t).getMonth() + 1)}`;
export const ngayHomNay = (d = new Date()) => `${ngayThang(d)}/${d.getFullYear()}`;

// Khi có lớp phủ: trang phía sau không cuộn, không nhận chạm và phím Tab (inert), chỉ lớp phủ dùng được.
let so_lop_phu = 0;
function khoaCuon(bat) {
  so_lop_phu += bat ? 1 : -1;
  document.documentElement.classList.toggle('dang-phu', so_lop_phu > 0);
  document.getElementById('app')?.toggleAttribute('inert', so_lop_phu > 0);
}

// Các lớp phủ đang mở và việc làm khi em rời màn hình (nút quay lại của điện thoại, vuốt lùi của Safari).
const lop_dang_mo = new Map();

// Màn hình vừa đổi (sang màn khác, trò chơi đổi bước, lớp phủ mở hay đóng): cú chạm đi liền sau (chạm đúp, chạm liên tục
// của em đang vội) không được rơi vào thứ vừa hiện ngay dưới ngón tay. Chỗ nào đổi màn hình thì gọi chanChamTrong(vung),
// vung là phần vừa đổi: nút nằm sẵn ở chỗ khác (Về trang chủ, Tắt tiếng) vẫn bấm được ngay.
// Xét lúc ngón tay đặt xuống: đặt xuống lúc đang chặn thì bỏ cả cú chạm, dù em nhấc tay muộn; thẻ kéo, bảng vẽ, nút giữ
// cũng không nhận. Bấm bằng bàn phím (detail = 0) thì không chặn.
// Đếm từng NHIP: máy đứng hình để vẽ màn mới thì cú chạm thứ hai phải xếp hàng, cả đoạn đứng hình chỉ tính bằng hai nhịp
// nên tới lượt nó vẫn còn chặn. Không chờ requestAnimationFrame: WebKit có lúc hơn một giây mới gọi, cú chạm thật của em
// bị bỏ mất.
const CHO_CHAM_LAI = 300;
const NHIP = 50;
const dang_chan = new Set(); // các phần màn hình đang chặn
let bo_cham = false; // bỏ cú bấm của ngón tay đang đặt trên màn hình
const dangChan = (phan_tu) => [...dang_chan].some((c) => c.vung.contains(phan_tu));
export function chanChamTrong(vung = document, ms = CHO_CHAM_LAI) {
  const c = { vung };
  dang_chan.add(c);
  let con = ms;
  let truoc = performance.now();
  const dem = () => {
    const nay = performance.now();
    con -= Math.min(nay - truoc, 2 * NHIP);
    truoc = nay;
    if (con > 0) setTimeout(dem, NHIP);
    else dang_chan.delete(c);
  };
  setTimeout(dem, NHIP);
}
window.addEventListener('pointerdown', (e) => {
  bo_cham = dangChan(e.target);
  if (bo_cham) e.stopPropagation();
}, true);
document.addEventListener('click', (e) => {
  if (e.detail > 0 && (bo_cham || dangChan(e.target))) {
    e.stopPropagation();
    e.preventDefault();
  }
}, true);

// Mở một lớp phủ toàn màn hình. Trả về { el, dong }.
// khi_roi_man: việc làm khi em rời màn hình lúc lớp phủ còn mở (mặc định: đóng lớp phủ).
// cho_cham: bao lâu (ms) sau khi mở thì lớp phủ mới nhận chạm; lớp phủ hiện chậm sau cú chạm (túi lắc xong mới mở)
// thì để lâu hơn, vì em vẫn đang chạm tiếp.
export function moLopPhu(lop, { nhan = '', khi_roi_man = null, cho_cham = CHO_CHAM_LAI } = {}) {
  const tu_truoc = document.activeElement;
  const el = h('div', { class: `lop-phu ${lop}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': nhan });
  document.querySelectorAll('.thong-bao').forEach((cu) => cu.remove()); // thông báo cũ không đè lên nút của lớp phủ
  document.body.append(el);
  khoaCuon(true);
  chanChamTrong(document, cho_cham);
  let da_dong = false;
  const lp = {
    el,
    dong() {
      if (da_dong) return;
      da_dong = true;
      chanChamTrong();
      lop_dang_mo.delete(lp);
      el.remove();
      khoaCuon(false);
      if (tu_truoc && document.contains(tu_truoc)) tu_truoc.focus({ preventScroll: true });
    },
  };
  lop_dang_mo.set(lp, khi_roi_man || (() => lp.dong()));
  return lp;
}

// Đổi màn hình: đóng mọi lớp phủ còn mở (hộp hỏi coi như em chọn "Thôi", bảng vẽ thì lưu rồi đóng).
export function dongLopPhuKhiRoiMan() {
  [...lop_dang_mo.values()].reverse().forEach((viec) => viec());
}

// Hộp xác nhận tự làm (không dùng window.confirm). Trả về Promise<boolean>.
export function xacNhan({ tieu_de, loi = '', dong_y = 'Đồng ý', thoi = 'Thôi', nguy_hiem = false, hinh = 'mai_giai_thich' }) {
  return new Promise((ok) => {
    const lp = moLopPhu('hop-xac-nhan', { nhan: tieu_de, khi_roi_man: () => xong(false) });
    const xong = (kq) => {
      document.removeEventListener('keydown', phim);
      lp.dong();
      ok(kq);
    };
    const phim = (e) => { if (e.key === 'Escape') xong(false); };
    document.addEventListener('keydown', phim);
    const nut_thoi = nut(thoi, { kieu: 'phu', on: () => xong(false) });
    const nut_dong_y = nut(dong_y, { kieu: nguy_hiem ? 'nguy' : 'chinh', on: () => xong(true) });
    lp.el.append(h('div', { class: 'hop' },
      hinhNhanVat(hinh, 'hop-hinh'),
      h('h2', { class: 'hop-tieu-de', text: tieu_de }),
      loi ? h('p', { class: 'hop-loi', text: loi }) : null,
      h('div', { class: 'hop-nut' }, nut_thoi, nut_dong_y)));
    lp.el.addEventListener('click', (e) => { if (e.target === lp.el) xong(false); });
    nut_thoi.focus();
  });
}

// Thông báo nhỏ hiện vài giây ở cuối màn hình.
export function thongBao(chu, { hinh, ms = 2600 } = {}) {
  // Mỗi lúc chỉ một thông báo, cái mới thay cái cũ để chữ không chồng lên nhau.
  document.querySelectorAll('.thong-bao').forEach((cu) => cu.remove());
  const el = h('div', { class: 'thong-bao', role: 'status' }, hinh ? hinhNhanVat(hinh, 'thong-bao-hinh') : null, h('span', { text: chu }));
  document.body.append(el);
  requestAnimationFrame(() => el.classList.add('hien'));
  setTimeout(() => {
    el.classList.remove('hien');
    setTimeout(() => el.remove(), 400);
  }, ms);
}

// Ô chữ tự cao theo nội dung.
export function tuCao(o) {
  const chinh = () => {
    o.style.height = 'auto';
    o.style.height = `${o.scrollHeight + 4}px`;
  };
  o.addEventListener('input', chinh);
  requestAnimationFrame(chinh);
  return chinh;
}

// Nút phải giữ một lúc mới chạy (mục dành cho bố mẹ, thầy).
// Chỉ tính một ngón tay: đặt thêm ngón thứ hai (hay cả bàn tay) là huỷ. Nút đã rời trang thì không mở.
export function giuDeMo(el, ms, khi_xong) {
  let hen = null;
  const huy = () => {
    clearTimeout(hen);
    hen = null;
    el.classList.remove('dang-giu');
  };
  const batDau = () => {
    el.classList.add('dang-giu');
    hen = setTimeout(() => {
      huy();
      if (!el.isConnected) return;
      bo_cham = true; // nhấc tay ra, trình duyệt có thể bấm vào nút của màn mới nằm đúng chỗ đó
      khi_xong();
    }, ms);
  };
  el.style.setProperty('--giu-ms', `${ms}ms`);
  el.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    if (hen) huy();
    else batDau();
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => el.addEventListener(ev, huy));
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  // Bàn phím: giữ phím Enter hoặc Space cũng mở được
  el.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
      e.preventDefault();
      huy();
      batDau();
    }
  });
  el.addEventListener('keyup', huy);
}

// Đọc tệp thành chuỗi base64 (bỏ phần đầu "data:...;base64,").
function docBase64(tep) {
  return new Promise((ok, loi) => {
    const r = new FileReader();
    r.onload = () => {
      const s = String(r.result);
      ok(s.slice(s.indexOf(',') + 1));
    };
    r.onerror = () => loi(r.error);
    r.readAsDataURL(tep);
  });
}

// App Android (WebView) không có navigator.share và không tải được tệp blob:.
// Vỏ app đưa sẵn window.SoTayAndroid.luuTep(base64, tên tệp, kiểu tệp), trả về
// "ok:<thư mục>", "can_quyen" (máy vừa hỏi quyền, bấm lại) hoặc "loi:<lý do>".
async function luuQuaAndroid(tep) {
  try {
    const kq = String(window.SoTayAndroid.luuTep(await docBase64(tep), tep.name, tep.type));
    if (kq.startsWith('ok')) {
      const la_phim = tep.type.startsWith('video/');
      const la_anh = tep.type.startsWith('image/');
      thongBao(la_phim ? 'Đã lưu phim vào máy' : la_anh ? 'Đã lưu vào thư viện ảnh của máy' : 'Đã lưu tệp vào máy', { hinh: 'pai_cuoi_lon' });
    } else if (kq === 'can_quyen') {
      thongBao('Máy vừa hỏi quyền lưu. Em bấm Lưu về máy thêm lần nữa nhé.', { ms: 4500 });
    } else {
      throw new Error(kq);
    }
  } catch (e) {
    console.warn('Không lưu được tệp qua app Android:', e);
    thongBao('Chưa lưu được. Em nhờ thầy giúp nhé.', { ms: 4000 });
  }
}

// Mở hộp xem trước một tệp (ảnh hoặc phim) rồi lưu về máy.
// App Android: lưu qua vỏ app. iPad: chia sẻ (chạy ngay trong lần bấm nút để Safari cho phép).
// Máy tính và trình duyệt khác: tải xuống.
export function hopLuuTep({ tieu_de, tep, xem_truoc, anh_xem, nhac, khac }) {
  const lp = moLopPhu('hop-xac-nhan', { nhan: tieu_de, khi_roi_man: () => dong() });
  const url = URL.createObjectURL(tep);
  const url_xem = anh_xem ? URL.createObjectURL(anh_xem) : url; // PDF: xem trước bằng ảnh trang đầu
  const dong = () => {
    URL.revokeObjectURL(url);
    if (url_xem !== url) URL.revokeObjectURL(url_xem);
    lp.dong();
  };
  const app_android = !!window.SoTayAndroid;
  const co_chia_se = !app_android && !!(navigator.canShare && navigator.canShare({ files: [tep] }));
  let dang_luu = false;
  const taiXuong = async () => {
    if (app_android) {
      if (dang_luu) return;
      dang_luu = true;
      await luuQuaAndroid(tep);
      dang_luu = false;
      return;
    }
    const a = h('a', { href: url, download: tep.name });
    document.body.append(a);
    a.click();
    a.remove();
  };
  const luu = async () => {
    if (!co_chia_se) {
      await taiXuong();
      return;
    }
    try {
      await navigator.share({ files: [tep], title: dich(tieu_de) });
    } catch (e) {
      if (e.name !== 'AbortError') taiXuong();
    }
  };
  const anh = xem_truoc === 'phim'
    ? h('video', { src: url, controls: true, playsInline: true, class: 'hop-xem-truoc' })
    : h('img', { src: url_xem, alt: tieu_de, class: 'hop-xem-truoc' });
  lp.el.append(h('div', { class: 'hop hop-rong' },
    h('h2', { class: 'hop-tieu-de', text: tieu_de }),
    anh,
    nhac ? h('p', { class: 'hop-loi', text: nhac }) : null,
    h('div', { class: 'hop-nut' },
      nut('Đóng', { kieu: 'phu', on: dong }),
      khac ? nut(khac.ten, { kieu: 'phu', bieu_tuong: 'photo', on: () => { dong(); khac.on(); } }) : null,
      co_chia_se ? nut('Tải tệp', { kieu: 'phu', bieu_tuong: 'download', on: taiXuong }) : null,
      nut('Lưu về máy', { kieu: 'chinh', bieu_tuong: co_chia_se ? 'share_ios' : 'download', on: luu }))));
  lp.el.addEventListener('click', (e) => { if (e.target === lp.el) dong(); });
}
