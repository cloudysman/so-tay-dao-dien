// Khung của chín hoạt động buổi 2: phần chung ở screens/khung_chung.js, gắn với tranh, câu chữ và hành trang của ngọn núi.
import { HOAT_DONG_B2, HANH_TRANG, CHUNG } from '../../noi_dung_b2.js';
import { h, icon } from '../../ui.js';
import { hanhTrang } from '../../buoi2.js';
import { taoKhungBuoi } from '../khung_chung.js';

export { oViet, khoAnh, chupGiay } from '../khung_chung.js';

const khung = taoKhungBuoi({
  so: 2, thu_muc: 'b2n', hoat_dong: HOAT_DONG_B2, hanh_trang: HANH_TRANG, coMon: hanhTrang, hinhMon: (i) => `ht_${i + 1}`, hinh_dau: 'ba_lo',
  lop: 'man-b2', lop_hd: 'b2m-', chung: CHUNG, ve: { noi: '#/b/2', ten: CHUNG.ve_nui, hinh: 'mountain', lui: `Về ${CHUNG.ten_nui}` }, hinh_xong: 'pai_nhay',
});
export const { hinh: hinhB2, thanhHanhTrang, loiNhac, nhomChon, khungHoatDong: khungB2 } = khung;

export const nhanAi = (kieu) => h('span', { class: `n2-nhan ${kieu}` }, icon(kieu === 'em' ? 'pencil' : kieu === 'mai' ? 'search' : 'bulb', { co: 18 }),
  h('span', { text: { em: CHUNG.em_viet, ai: CHUNG.ai_gop_y, mai: CHUNG.mai_hoi }[kieu] }));
