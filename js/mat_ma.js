// Số mở khoá của buổi 2: trang slide có trò chơi in một số hai chữ số ở góc trên. Trẻ nhìn lên màn hình của thầy, gõ số
// đó thì tấm rèm rạp phim kéo ra và phần đang học mở trên máy của mình. Nhờ vậy cả lớp đi cùng một trang slide, không bạn
// nào chơi trước. Số không phải bí mật; người lớn mở hết không cần số ở mục Dành cho bố mẹ, thầy.
// Em gõ số của trang sau nghĩa là cả lớp đã đi qua các trang trước: phần trước mở theo, để em vào muộn, hay hôm thầy bỏ
// qua một số cho kịp giờ, về nhà vẫn chơi nốt được.
// Khoá b2.mo: { <tên số trong SO_MO>: true, ..., het: true (người lớn đã mở hết) }.
import { SO_MO, CHUNG } from './noi_dung_b2.js';
import { lay, datNgay } from './db.js';
import { h, icon, hinhNhanVat, datHinhNhanVat, moLopPhu, nut } from './ui.js';
import { keu, chuanBiTieng } from './am_thanh.js';
import { chuyenDong, itChuyenDong, lac } from './hieu_ung.js';

const KHOA = 'b2.mo';
const THU_TU = Object.keys(SO_MO);
const NOI_MO = {
  chuyen_1: '#/b2/may-chieu', chuyen_2: '#/b2/may-chieu', chuyen_3: '#/b2/may-chieu',
  dieu_1: '#/b2/cuu-dieu', dieu_2: '#/b2/cuu-dieu', tho: '#/b2/cau-nay', ve_nha: '#/b/2/khung',
};
const SAI_LIEN = 3; // sai liền chừng này lần thì bàn phím nghỉ một lát, để em nhìn lại số chứ không bấm bừa
const NGHI = 3000;

const docMo = () => {
  const v = lay(KHOA);
  return v && typeof v === 'object' ? v : {};
};
export const daMoHet = () => docMo().het === true;
export const daGo = (ten) => docMo()[ten] === true; // em đã gõ đúng số này
export const phanMo = (ten) => daMoHet() || THU_TU.slice(THU_TU.indexOf(ten)).some(daGo); // phần này đã mở
export const moKhoa = (ten) => { if (!daGo(ten)) datNgay(KHOA, { ...docMo(), [ten]: true }); };
export const moHet = (mo) => datNgay(KHOA, { ...docMo(), het: mo ? true : undefined });

// Rèm rạp khép lại, đổi màn phía sau rồi kéo ra. Máy giảm chuyển động thì đổi luôn.
export async function moRem(doi) {
  if (itChuyenDong() || !document.body.animate) {
    doi();
    return;
  }
  const canh = [h('i', { class: 'rem-canh' }), h('i', { class: 'rem-canh phai' })];
  const lop = h('div', { class: 'rem', 'aria-hidden': 'true' }, canh);
  document.body.append(lop);
  const di = (tu, den, ms, kieu) => Promise.all(canh.map((c, i) => {
    const xa = (p) => `translateX(${(i ? 1 : -1) * p}%)`;
    return chuyenDong(c, [{ transform: xa(tu) }, { transform: xa(den) }], ms, kieu);
  }));
  try {
    await di(102, 0, 300, 'cubic-bezier(.3,0,.4,1)');
    doi();
    await new Promise((ok) => { setTimeout(ok, 160); });
    await di(0, 102, 850, 'cubic-bezier(.5,0,.2,1)');
  } finally {
    lop.remove();
  }
}

// Ô gõ số: hai ô chữ số lớn và bàn phím số. Gõ đủ hai chữ số là máy tự kiểm. Gõ được bằng cả bàn phím máy tính.
//   loi: câu nhắc; khi_dung(ten): màn đang mở tự vẽ lại khi số đó thuộc chính màn này.
// Trả về { el, don_dep }.
export function oGoSo({ loi = CHUNG.hoi_so, hinh = 'pai_co_y_tuong', khi_dung = null } = {}) {
  let chu = '';
  let sai = 0;
  let nghi = false;
  const anh = hinhNhanVat(hinh, 'ms-hinh');
  const cau = h('p', { class: 'ms-cau', text: loi });
  const o = [0, 1].map(() => h('span', { class: 'ms-o-so' }));
  const hang_o = h('div', { class: 'ms-o', role: 'status', 'aria-live': 'polite', 'aria-label': 'Số em gõ' }, o);
  const phim = (so) => h('button', { type: 'button', class: 'ms-phim', on: { click: () => go(so) } }, so);
  const nut_xoa = h('button', { type: 'button', class: 'ms-phim ms-xoa', 'aria-label': 'Xoá số vừa gõ', on: { click: () => xoa() } }, icon('eraser', { co: 30 }));
  const ban_phim = h('div', { class: 'ms-ban-phim' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(phim), nut_xoa, phim('0'));
  const el = h('section', { class: 'ms', 'aria-label': 'Gõ số trên màn hình của thầy' },
    h('div', { class: 'ms-nhac' }, anh, h('div', { class: 'ms-bong' }, cau, hang_o)), ban_phim);
  chuanBiTieng();

  const ve = () => o.forEach((x, i) => {
    x.textContent = chu[i] || '';
    x.classList.toggle('dang-cho', i === chu.length);
  });
  const xoa = () => {
    chu = '';
    ve();
  };
  const noiLoi = (ten_hinh, c) => {
    datHinhNhanVat(anh, ten_hinh);
    cau.textContent = c;
  };

  function go(so) {
    if (nghi || chu.length >= 2) return;
    chu += so;
    keu('cham');
    ve();
    if (chu.length === 2) setTimeout(kiem, 220);
  }

  function kiem() {
    if (!el.isConnected) return;
    const ten = Object.keys(SO_MO).find((k) => SO_MO[k] === chu);
    if (ten) {
      nghi = true;
      keu('mo');
      hang_o.classList.add('dung');
      moRem(() => {
        moKhoa(ten);
        if (`${location.hash}/`.startsWith(`${NOI_MO[ten]}/`)) khi_dung?.(ten);
        else location.hash = NOI_MO[ten];
      });
      return;
    }
    sai += 1;
    keu('sai');
    lac(hang_o);
    noiLoi('mai_soi_kinh_lup', CHUNG.sai_so);
    if (sai < SAI_LIEN) {
      setTimeout(xoa, 450);
      return;
    }
    sai = 0;
    nghi = true;
    ban_phim.classList.add('nghi');
    noiLoi('mai_giai_thich', CHUNG.nghi_tay);
    setTimeout(() => {
      nghi = false;
      ban_phim.classList.remove('nghi');
      noiLoi(hinh, loi);
      xoa();
    }, NGHI);
  }

  const khiPhim = (e) => {
    if (!el.isConnected || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input, textarea')) return;
    const so = /^[0-9]$/.test(e.key) ? e.key : null;
    if (so) go(so);
    else if (e.key === 'Backspace' && chu.length < 2) xoa();
  };
  document.addEventListener('keydown', khiPhim);
  ve();
  return { el, don_dep: () => document.removeEventListener('keydown', khiPhim) };
}

// Hộp gõ số. khi_dung: như oGoSo, chạy sau khi hộp đã đóng.
function hopGoSo(khi_dung) {
  const lp = moLopPhu('hop-xac-nhan', { nhan: 'Gõ số trên màn hình của thầy', khi_roi_man: () => dong() });
  const pad = oGoSo({ khi_dung: (ten) => {
    dong();
    khi_dung?.(ten);
  } });
  function dong() {
    pad.don_dep();
    document.removeEventListener('keydown', phimThoat);
    lp.dong();
  }
  const phimThoat = (e) => { if (e.key === 'Escape') dong(); };
  document.addEventListener('keydown', phimThoat);
  lp.el.append(h('div', { class: 'hop hop-rong ms-hop' }, pad.el, h('div', { class: 'hop-nut' }, nut('Đóng', { kieu: 'phu', on: dong }))));
  lp.el.addEventListener('click', (e) => { if (e.target === lp.el) dong(); });
}

// Nút mở hộp gõ số, ở trang chủ và ở các màn chờ của ba trò.
export const nutGoSo = ({ khi_dung = null, kieu = 'phu', lop = 'nut-to' } = {}) => nut('Gõ số của thầy', { bieu_tuong: 'key', kieu, lop, on: () => hopGoSo(khi_dung) });
