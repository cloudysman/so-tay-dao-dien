// Các hàm dựng giao diện dùng chung: phần tử, biểu tượng, hộp xác nhận, lớp phủ, thông báo nhỏ.
import { ICONS } from './icons.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

// h('button', { class: 'nut', on: { click } }, 'Chữ', con...)
export function h(the, thuoc_tinh = {}, ...con) {
  const el = document.createElement(the);
  for (const [k, v] of Object.entries(thuoc_tinh)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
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
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of con.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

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

export function hinhNhanVat(ten, lop = '') {
  return h('img', { src: `img/${ten}.png`, alt: '', class: lop, draggable: 'false', decoding: 'async' });
}

export function cho(ms) {
  return new Promise((ok) => setTimeout(ok, ms));
}

export function ngayHomNay(d = new Date()) {
  const hai = (n) => String(n).padStart(2, '0');
  return `${hai(d.getDate())}/${hai(d.getMonth() + 1)}/${d.getFullYear()}`;
}

// Chặn trang phía sau cuộn khi có lớp phủ.
let so_lop_phu = 0;
function khoaCuon(bat) {
  so_lop_phu += bat ? 1 : -1;
  document.documentElement.classList.toggle('dang-phu', so_lop_phu > 0);
}

// Mở một lớp phủ toàn màn hình. Trả về { el, dong }.
export function moLopPhu(lop, { nhan = '' } = {}) {
  const tu_truoc = document.activeElement;
  const el = h('div', { class: `lop-phu ${lop}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': nhan });
  document.body.append(el);
  khoaCuon(true);
  let da_dong = false;
  return {
    el,
    dong() {
      if (da_dong) return;
      da_dong = true;
      el.remove();
      khoaCuon(false);
      if (tu_truoc && document.contains(tu_truoc)) tu_truoc.focus({ preventScroll: true });
    },
  };
}

// Hộp xác nhận tự làm (không dùng window.confirm). Trả về Promise<boolean>.
export function xacNhan({ tieu_de, loi = '', dong_y = 'Đồng ý', thoi = 'Thôi', nguy_hiem = false, hinh = 'mai_giai_thich' }) {
  return new Promise((ok) => {
    const lp = moLopPhu('hop-xac-nhan', { nhan: tieu_de });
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
export function giuDeMo(el, ms, khi_xong) {
  let hen = null;
  const huy = () => {
    clearTimeout(hen);
    el.classList.remove('dang-giu');
  };
  el.style.setProperty('--giu-ms', `${ms}ms`);
  el.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    el.classList.add('dang-giu');
    hen = setTimeout(() => {
      huy();
      khi_xong();
    }, ms);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => el.addEventListener(ev, huy));
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  // Bàn phím: giữ phím Enter hoặc Space cũng mở được
  el.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
      e.preventDefault();
      el.classList.add('dang-giu');
      hen = setTimeout(() => { huy(); khi_xong(); }, ms);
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
      thongBao(la_phim ? 'Đã lưu phim vào máy' : 'Đã lưu vào thư viện ảnh của máy', { hinh: 'pai_cuoi_lon' });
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
export function hopLuuTep({ tieu_de, tep, xem_truoc }) {
  const lp = moLopPhu('hop-xac-nhan', { nhan: tieu_de });
  const url = URL.createObjectURL(tep);
  const dong = () => {
    URL.revokeObjectURL(url);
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
      await navigator.share({ files: [tep], title: tieu_de });
    } catch (e) {
      if (e.name !== 'AbortError') taiXuong();
    }
  };
  const anh = xem_truoc === 'phim'
    ? h('video', { src: url, controls: true, playsInline: true, class: 'hop-xem-truoc' })
    : h('img', { src: url, alt: tieu_de, class: 'hop-xem-truoc' });
  lp.el.append(h('div', { class: 'hop hop-rong' },
    h('h2', { class: 'hop-tieu-de', text: tieu_de }),
    anh,
    h('div', { class: 'hop-nut' },
      nut('Đóng', { kieu: 'phu', on: dong }),
      co_chia_se ? nut('Tải tệp', { kieu: 'phu', bieu_tuong: 'download', on: taiXuong }) : null,
      nut('Lưu về máy', { kieu: 'chinh', bieu_tuong: co_chia_se ? 'share_ios' : 'download', on: luu }))));
  lp.el.addEventListener('click', (e) => { if (e.target === lp.el) dong(); });
}
