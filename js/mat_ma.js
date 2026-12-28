// Các phần của buổi 2 đã mở trên máy này. Phần sau đã mở thì các phần trước mở theo. Người lớn mở hết ở mục Dành cho bố mẹ,
// thầy; bài về nhà mở khi bố mẹ bấm link thầy gửi (app.js).
// Khoá b2.mo: { <tên phần trong PHAN_B2>: true, ..., het: true (người lớn đã mở hết) }.
import { PHAN_B2 } from './noi_dung_b2.js';
import { lay, datNgay } from './db.js';
import { h } from './ui.js';
import { chuyenDong, itChuyenDong } from './hieu_ung.js';

const KHOA = 'b2.mo';

const docMo = () => {
  const v = lay(KHOA);
  return v && typeof v === 'object' ? v : {};
};
export const daMoHet = () => docMo().het === true;
export const daGo = (ten) => docMo()[ten] === true; // chính phần này đã được mở
export const phanMo = (ten) => daMoHet() || PHAN_B2.slice(PHAN_B2.indexOf(ten)).some(daGo); // phần này vào được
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
