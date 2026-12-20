// Kéo thả dùng chung cho "Tầng nào đây?" và "Ai làm việc này?".
// Cách 1: kéo thẻ bằng ngón tay hoặc chuột (Pointer Events, thẻ có touch-action: none nên trang không cuộn).
// Cách 2: chạm vào thẻ, rồi chạm vào chỗ đặt (bàn phím cũng dùng được vì thẻ và chỗ đặt đều là nút).
//
// taoKeoTha({ goc, cho_dat, khiDat, khiChon, khiChamTrong })
//   cho_dat: [{ id, el }] các chỗ đặt; khiDat(the, id) trả về true nếu thẻ đặt đúng (người gọi cho thẻ bay vào
//   bằng bayVao), false nếu sai (thẻ kéo thì trượt về chỗ cũ, thẻ chạm thì lắc nhẹ và vẫn đang chọn).
import { chuyenDong, lac } from './hieu_ung.js';

const NGUONG = 8; // kéo xa hơn chừng này (px) mới tính là kéo, gần hơn là chạm
const CHO_CLICK = 600; // ms: cú click đến trong khoảng này sau khi đã xử lý lúc nhấc tay thì bỏ qua
const vi_tri = new WeakMap(); // thẻ vừa thả đang lệch bao nhiêu so với chỗ cũ, để bayVao bay tiếp từ đó

const dienTichChung = (a, b) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

export function taoKeoTha({ goc, cho_dat, khiDat, khiChon = () => {}, khiChamTrong = () => {} }) {
  let chon = null; // thẻ đang chọn bằng cách chạm
  let keo = null; // { the, id, x0, y0, dx, dy, dang_keo, dich }
  // Chạm được xử lý ngay lúc nhấc tay (pointerup), vì có lúc trình duyệt không gửi click sau một cú chạm nhanh.
  // Cú click đi kèm cú chạm đó (hoặc đi sau một lần kéo) thì bỏ qua. Click từ bàn phím không có pointerup
  // đi trước nên vẫn được xử lý.
  const da_xu_ly = new WeakMap(); // phần tử → lúc vừa xử lý
  const daXuLy = (el) => da_xu_ly.set(el, performance.now());
  const boQuaClick = (el) => performance.now() - (da_xu_ly.get(el) ?? -Infinity) < CHO_CLICK;

  // Chỗ đặt dưới ngón tay; nếu ngón tay ở ngoài thì lấy chỗ đè lên thẻ nhiều nhất (từ 30% diện tích thẻ).
  const dichTai = (x, y, r_the) => {
    let tot = null;
    let dt_tot = 0;
    for (const d of cho_dat) {
      const r = d.el.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return d;
      const dt = dienTichChung(r, r_the);
      if (dt > dt_tot) {
        dt_tot = dt;
        tot = d;
      }
    }
    return dt_tot > 0.3 * r_the.width * r_the.height ? tot : null;
  };

  const danhDau = (dich) => cho_dat.forEach((d) => d.el.classList.toggle('sap-dat', d === dich));

  const boChon = () => {
    if (!chon) return;
    chon.classList.remove('dang-chon');
    chon.setAttribute('aria-pressed', 'false');
    chon = null;
    goc.classList.remove('co-the-chon');
  };

  const traVe = (the, dx, dy) => {
    the.classList.remove('dang-keo');
    the.style.transform = '';
    chuyenDong(the, [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], 380)
      .then(() => the.getAnimations?.().forEach((a) => a.cancel()));
  };

  const di = (e) => {
    if (!keo || e.pointerId !== keo.id) return;
    keo.dx = e.clientX - keo.x0;
    keo.dy = e.clientY - keo.y0;
    if (!keo.dang_keo) {
      if (Math.hypot(keo.dx, keo.dy) < NGUONG) return;
      keo.dang_keo = true;
      boChon();
      keo.the.classList.add('dang-keo');
      goc.classList.add('dang-keo-the');
    }
    e.preventDefault();
    keo.the.style.transform = `translate(${keo.dx}px, ${keo.dy}px) rotate(${Math.max(-6, Math.min(6, keo.dx / 40))}deg)`;
    keo.dich = dichTai(e.clientX, e.clientY, keo.the.getBoundingClientRect());
    danhDau(keo.dich);
  };

  const len = (e) => {
    if (!keo || e.pointerId !== keo.id) return;
    const { the, dang_keo, dich, dx, dy } = keo;
    keo = null;
    ['pointermove', 'pointerup', 'pointercancel'].forEach((ev) => window.removeEventListener(ev, ev === 'pointermove' ? di : len));
    danhDau(null);
    goc.classList.remove('dang-keo-the');
    daXuLy(the);
    if (!dang_keo) {
      if (e.type === 'pointerup') chonThe(the); // chỉ là chạm
      return;
    }
    if (e.type === 'pointercancel' || !dich) {
      traVe(the, dx, dy);
      return;
    }
    vi_tri.set(the, { dx, dy });
    if (!khiDat(the, dich.id)) {
      vi_tri.delete(the);
      traVe(the, dx, dy);
    }
  };

  const xuong = (e) => {
    if (keo || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const the = e.currentTarget;
    keo = { the, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, dang_keo: false, dich: null };
    try {
      the.setPointerCapture(e.pointerId);
    } catch {
      // không giữ được con trỏ thì vẫn nghe ở window bên dưới
    }
    window.addEventListener('pointermove', di, { passive: false });
    window.addEventListener('pointerup', len);
    window.addEventListener('pointercancel', len);
  };

  const chonThe = (the) => {
    if (chon === the) {
      boChon();
      return;
    }
    boChon();
    chon = the;
    the.classList.add('dang-chon');
    the.setAttribute('aria-pressed', 'true');
    goc.classList.add('co-the-chon');
    khiChon(the);
  };

  const chamDich = (d) => {
    if (keo) return;
    if (!chon) {
      khiChamTrong(d.id);
      return;
    }
    const the = chon;
    vi_tri.set(the, { dx: 0, dy: 0 });
    if (khiDat(the, d.id)) {
      boChon();
    } else {
      vi_tri.delete(the);
      lac(the);
    }
  };

  cho_dat.forEach((d) => {
    let cham = null; // { id, x, y } của ngón tay vừa đặt xuống chỗ đặt
    d.el.addEventListener('pointerdown', (e) => { cham = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
    d.el.addEventListener('pointerup', (e) => {
      if (!cham || e.pointerId !== cham.id) return;
      const gan = Math.hypot(e.clientX - cham.x, e.clientY - cham.y) < NGUONG;
      cham = null;
      if (!gan) return;
      daXuLy(d.el);
      chamDich(d);
    });
    d.el.addEventListener('click', () => { if (!boQuaClick(d.el)) chamDich(d); });
  });
  goc.addEventListener('keydown', (e) => { if (e.key === 'Escape') boChon(); });

  return {
    // Cho một thẻ (nút) kéo được.
    them(the) {
      the.classList.add('the-keo');
      the.setAttribute('aria-pressed', 'false');
      the.addEventListener('pointerdown', xuong);
      the.addEventListener('click', () => { if (!boQuaClick(the)) chonThe(the); });
    },
  };
}

// Thẻ đặt đúng: bay vào giữa chỗ đặt, nhỏ dần rồi biến mất. Trả về Promise xong khi bay xong.
export function bayVao(the, dich) {
  const { dx = 0, dy = 0 } = vi_tri.get(the) || {};
  vi_tri.delete(the);
  const a = the.getBoundingClientRect();
  const b = dich.getBoundingClientRect();
  const tx = dx + (b.left + b.width / 2) - (a.left + a.width / 2);
  const ty = dy + (b.top + b.height / 2) - (a.top + a.height / 2);
  the.classList.remove('dang-keo', 'dang-chon');
  the.style.pointerEvents = 'none';
  return chuyenDong(the, [
    { transform: `translate(${dx}px, ${dy}px)`, opacity: 1 },
    { transform: `translate(${tx}px, ${ty}px) scale(0.25)`, opacity: 0 },
  ], 340, 'cubic-bezier(.5,0,.75,0)');
}
