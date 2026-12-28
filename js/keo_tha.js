// Kéo thả dùng chung cho các trò xếp thẻ (Tầng nào đây?, Ai làm việc này?, Máy chiếu chuyện, Câu này ở phần mấy?).
// Cách 1: kéo thẻ bằng ngón tay hoặc chuột (Pointer Events, thẻ có touch-action: none nên trang không cuộn).
// Cách 2: chạm vào thẻ, rồi chạm vào chỗ đặt (bàn phím cũng dùng được vì thẻ và chỗ đặt đều là nút).
//
// taoKeoTha({ goc, cho_dat, khiDat, khiChon, khiChamTrong, khiHaiThe })
//   cho_dat: [{ id, el }] các chỗ đặt; khiDat(the, id) trả về true nếu thẻ đặt đúng (người gọi cho thẻ bay vào
//   bằng bayVao), false nếu sai (thẻ kéo thì trượt về chỗ cũ, thẻ chạm thì lắc nhẹ và vẫn đang chọn).
//   khiHaiThe(the_dang_chon, the_vua_cham): đang chọn một thẻ mà em chạm thẻ khác; trả về true nếu đã xử lý (đổi chỗ
//   hai thẻ), không thì thẻ vừa chạm thành thẻ đang chọn.
import { chuyenDong, itChuyenDong, lac } from './hieu_ung.js';

const NGUONG = 8; // kéo xa hơn chừng này (px) mới tính là kéo, gần hơn là chạm
const CHO_CLICK = 3000; // ms: cú click đến trong khoảng này sau khi đã xử lý lúc nhấc tay thì bỏ qua (máy bận thì click tới muộn)
const CHO_SAU_KHI_DAT = 1500; // ms: chạm thêm vào chỗ đặt ngay sau khi đặt đúng (chạm đúp, ấn thẻ vào) thì bỏ qua
// Màn nhỏ (điện thoại xoay ngang, chữ phóng to) có chỗ đặt nằm ngoài màn hình: giữ thẻ đang kéo ở sát mép trên
// (ngay dưới đầu trang) hay mép dưới màn hình thì trang tự cuộn, thẻ vẫn nằm dưới ngón tay.
const MEP_CUON = 56; // px: vùng sát mép bắt đầu cuộn
const TOC_CUON = 9; // px mỗi khung hình khi ngón tay sát hẳn mép (chừng 540 px mỗi giây), vào mép ít thì cuộn chậm hơn
const CHO_CUON = 250; // ms: giữ ở mép chừng này mới cuộn, lướt qua mép hay thả nhanh ở mép thì không cuộn
const vi_tri = new WeakMap(); // thẻ vừa thả đang lệch bao nhiêu so với chỗ cũ, để bayVao bay tiếp từ đó

const dienTichChung = (a, b) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

export function taoKeoTha({ goc, cho_dat, khiDat, khiChon = () => {}, khiChamTrong = () => {}, khiHaiThe = () => false }) {
  let chon = null; // thẻ đang chọn bằng cách chạm
  let keo = null; // { the, id, x0, y0, dx, dy, dang_keo, dich }
  let luc_dat_dung = -Infinity; // lúc vừa đặt đúng một thẻ: lời khen, lý do của Pai không bị lời nhắc chạm thay mất
  // Chạm được xử lý ngay lúc nhấc tay (pointerup), vì có lúc trình duyệt không gửi click sau một cú chạm nhanh.
  // Cú click đi kèm cú chạm đó (hoặc đi sau một lần kéo) thì bỏ qua. Click từ bàn phím (detail = 0) vẫn được
  // xử lý.
  const da_xu_ly = new WeakMap(); // phần tử → lúc vừa xử lý
  const daXuLy = (el) => da_xu_ly.set(el, performance.now());
  const boQuaClick = (e) => e.detail > 0 && performance.now() - (da_xu_ly.get(e.currentTarget) ?? -Infinity) < CHO_CLICK;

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

  // Thẻ đi theo ngón tay (cộng cả đoạn trang đã tự cuộn), đánh dấu chỗ đặt đang ở dưới ngón tay.
  const datThe = () => {
    keo.dx = keo.x - keo.x0 + window.scrollX - keo.sx0;
    keo.dy = keo.y - keo.y0 + window.scrollY - keo.sy0;
    keo.the.style.transform = `translate(${keo.dx}px, ${keo.dy}px) rotate(${Math.max(-6, Math.min(6, keo.dx / 40))}deg)`;
    keo.dich = dichTai(keo.x, keo.y, keo.the.getBoundingClientRect());
    danhDau(keo.dich);
  };

  let hen_cuon = 0;
  const tuCuon = (bay_gio) => {
    hen_cuon = 0;
    if (!keo?.dang_keo || !goc.isConnected) return; // ngón kia đã bấm sang màn khác thì thôi cuộn
    const dau = goc.closest('.man')?.querySelector('.dau');
    const day_dau = Math.max(0, dau ? dau.getBoundingClientRect().bottom : 0); // phần nằm trên đây bị thanh tiêu đề che
    const tren = day_dau + MEP_CUON;
    const duoi = window.innerHeight - MEP_CUON;
    let sau = keo.y < tren ? keo.y - tren : keo.y > duoi ? keo.y - duoi : 0; // ngón tay vào vùng mép bao nhiêu px
    // Chỉ cuộn khi phía đó còn chỗ đặt bị khuất: chỗ đặt nào cũng đang thấy thì kéo chậm sát mép cũng không cuộn
    const conKhuat = (huong) => cho_dat.some(({ el }) => {
      const r = el.getBoundingClientRect();
      return huong > 0 ? r.bottom > window.innerHeight + 1 : r.top < day_dau - 1;
    });
    if (sau && !conKhuat(sau)) sau = 0;
    if (!sau) {
      keo.vao_mep = null;
      return;
    }
    keo.vao_mep ??= bay_gio;
    if (bay_gio - keo.vao_mep >= CHO_CUON) {
      const truoc = window.scrollY;
      window.scrollBy(0, Math.sign(sau) * Math.max(2, Math.round(Math.min(1, Math.abs(sau) / MEP_CUON) * TOC_CUON)));
      if (window.scrollY === truoc) {
        keo.vao_mep = null; // đã tới đầu hoặc cuối trang
        return;
      }
      datThe();
    }
    hen_cuon = requestAnimationFrame(tuCuon);
  };

  const di = (e) => {
    if (!keo || e.pointerId !== keo.id) return;
    keo.x = e.clientX;
    keo.y = e.clientY;
    if (!keo.dang_keo) {
      if (Math.hypot(keo.x - keo.x0, keo.y - keo.y0) < NGUONG) return;
      keo.dang_keo = true;
      boChon();
      keo.the.classList.add('dang-keo');
      goc.classList.add('dang-keo-the');
    }
    e.preventDefault();
    datThe();
    if (!hen_cuon) hen_cuon = requestAnimationFrame(tuCuon);
  };

  const len = (e) => {
    if (!keo || e.pointerId !== keo.id) return;
    const { the, dang_keo, dich, dx, dy, sy0 } = keo;
    keo = null;
    cancelAnimationFrame(hen_cuon);
    hen_cuon = 0;
    ['pointermove', 'pointerup', 'pointercancel'].forEach((ev) => window.removeEventListener(ev, ev === 'pointermove' ? di : len));
    danhDau(null);
    goc.classList.remove('dang-keo-the');
    daXuLy(the);
    if (!dang_keo) {
      if (e.type === 'pointerup') chonThe(the); // chỉ là chạm
      return;
    }
    // Thẻ trượt về chỗ cũ; trang đã tự cuộn làm chỗ cũ khuất đi thì cuộn lại cho em thấy thẻ
    const veCho = () => {
      the.style.transform = '';
      const r = the.getBoundingClientRect(); // chỗ cũ của thẻ
      traVe(the, dx, dy);
      if (window.scrollY === sy0) return;
      const tren = Math.max(0, goc.closest('.man')?.querySelector('.dau')?.getBoundingClientRect().bottom || 0);
      const lech = r.top < tren ? r.top - tren - 16 : r.bottom > window.innerHeight ? r.bottom - window.innerHeight + 16 : 0;
      if (lech) window.scrollBy({ top: lech, behavior: itChuyenDong() ? 'auto' : 'smooth' });
    };
    if (e.type === 'pointercancel' || !dich) {
      veCho();
      return;
    }
    vi_tri.set(the, { dx, dy });
    if (khiDat(the, dich.id)) {
      luc_dat_dung = performance.now();
    } else {
      vi_tri.delete(the);
      veCho();
    }
  };

  const xuong = (e) => {
    if (keo || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const the = e.currentTarget;
    keo = { the, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, sx0: window.scrollX, sy0: window.scrollY,
      dx: 0, dy: 0, dang_keo: false, dich: null, vao_mep: null };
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
    if (chon && khiHaiThe(chon, the)) {
      luc_dat_dung = performance.now();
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
      if (performance.now() - luc_dat_dung > CHO_SAU_KHI_DAT) khiChamTrong(d.id);
      return;
    }
    const the = chon;
    vi_tri.set(the, { dx: 0, dy: 0 });
    if (khiDat(the, d.id)) {
      luc_dat_dung = performance.now();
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
    d.el.addEventListener('click', (e) => { if (!boQuaClick(e)) chamDich(d); });
  });
  goc.addEventListener('keydown', (e) => { if (e.key === 'Escape') boChon(); });

  return {
    // Cho một thẻ (nút) kéo được.
    them(the) {
      the.classList.add('the-keo');
      the.setAttribute('aria-pressed', 'false');
      the.addEventListener('pointerdown', xuong);
      the.addEventListener('click', (e) => { if (!boQuaClick(e)) chonThe(the); });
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
