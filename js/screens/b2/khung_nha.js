// Khung của bốn bước làm phim ở nhà: cùng khung với các hoạt động ở lớp, thanh hành trang thay bằng hình ngôi nhà nhỏ, xong bước nào thì
// phòng ấy sáng đèn; màn kết đưa em sang thẳng bước sau.
import { BUOC_NHA, CHUNG, PHIM_NHA } from '../../noi_dung_b2.js';
import { h, icon } from '../../ui.js';
import { NHA } from '../../buoi2.js';
import { lapLanh } from '../../hieu_ung.js';
import { keuCanh } from '../../tieng_canh.js';
import { duongHinh, taoKhungBuoi } from '../khung_chung.js';

const DUONG_NHA = '#/b2-nha';
// Địa chỉ của ngôi nhà, của một bước, của một chỗ trong bước (số khung tranh hoặc số dòng).
export const duongNha = (...cho) => [DUONG_NHA, ...cho].join('/');

// Hình ngôi nhà nhỏ, chạm vào là về ngôi nhà. dang: mã bước đang làm. ve() lần sau: phòng vừa xong thì bật đèn.
export function nhaNho(dang = null) {
  const phong = BUOC_NHA.map(() => h('i', {}));
  const el = h('a', { class: 'nha-nho', href: DUONG_NHA, 'aria-hidden': 'true', tabindex: '-1' },
    h('img', { src: duongHinh('b2n', 'nha_nho'), alt: '', width: 420, height: 491, draggable: 'false' }), phong);
  let da_ve = false;
  const ve = () => {
    BUOC_NHA.forEach((b, i) => {
      const sang = NHA.tramXong(b.id);
      const vua = da_ve && sang && !phong[i].classList.contains('sang');
      phong[i].className = [`phong-${i + 1}`, sang && 'sang', b.id === dang && 'dang', vua && 'vua'].filter(Boolean).join(' ');
      if (!vua) return;
      keuCanh('cach');
      lapLanh(phong[i], 8);
    });
    da_ve = true;
  };
  ve();
  return { el, ve };
}

const { khungHoatDong } = taoKhungBuoi({
  so: 2, thu_muc: 'b2n', hoat_dong: BUOC_NHA, lop: 'man-b2 man-nha', lop_hd: 'b2m-', chung: CHUNG, hinh_xong: 'pai_nhay',
  ve: { noi: DUONG_NHA, ten: PHIM_NHA.ve_nha, hinh: 'home', lui: PHIM_NHA.ve_nha },
  taoThanh: nhaNho, dauPhu: (b, i) => [h('span', { class: 'dau-rong' }, PHIM_NHA.ten, ' · '), PHIM_NHA.buoc(i + 1)], khoaSao: (id) => `${NHA.goc}.${id}.xong`,
});

// Việc sau khi xong một bước: [địa chỉ, biểu tượng, chữ trên nút, câu nối]. Em quay lại sửa một bước khi bước sau đã xong thì việc sau là
// xem lại hoặc sửa phần bị ảnh hưởng; can_sua (của bước khung): số khung cần sửa hình, 'ca' là cả bốn tranh sau khi em đổi hạt giống.
function viecSau(i) {
  const [buoc, sau] = BUOC_NHA.slice(i, i + 2);
  if (!NHA.tramXong(sau.id) || buoc.id === 'khung') return [duongNha(sau.id), sau.hinh, sau.nut, buoc.noi];
  if (buoc.id === 'hat-giong') return [duongNha('viet'), sau.hinh, PHIM_NHA.xem_dong, PHIM_NHA.noi_xem_dong];
  const { can_sua } = NHA.docTT('khung');
  if (can_sua === 'ca') return [duongNha('khung'), sau.hinh, PHIM_NHA.xem_tranh, PHIM_NHA.noi_xem_tranh];
  if (can_sua) return [duongNha('khung', can_sua), sau.hinh, PHIM_NHA.sua_hinh(can_sua), PHIM_NHA.noi_sua_hinh(can_sua)];
  return [duongNha('chieu'), 'movie', PHIM_NHA.chieu, PHIM_NHA.noi_chieu];
}

export function khungNha(id) {
  const k = khungHoatDong(id);
  const i = BUOC_NHA.findIndex((b) => b.id === id);
  if (i === BUOC_NHA.length - 1) return k;
  const xong = (tuy) => {
    const [href, hinh, chu, cau_noi] = viecSau(i);
    k.xong({ nut_chinh: h('a', { class: 'nut nut-to nut-chinh moi-bam', href }, icon(hinh), h('span', { text: chu })), cau_noi, ...tuy });
  };
  return { ...k, xong };
}
