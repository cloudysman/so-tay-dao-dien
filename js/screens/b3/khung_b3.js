// Khung của chín hoạt động buổi 3: phần chung ở screens/khung_chung.js, gắn với tranh, câu chữ và hành trang của đoàn tàu.
import { HOAT_DONG_B3, HANH_TRANG_B3, CHUNG_B3, BOI_CANH, KIEM_DINH } from '../../noi_dung_b3.js';
import { VE_NHA } from '../../noi_dung_b2.js';
import { h, thongBao } from '../../ui.js';
import { caiDatNop, suKienNop, thayDaNhan, trangThaiNop } from '../../nop_ket_qua.js';
import { theoDoiBuoi } from '../../mo_buoi.js';
import { coAnhAI, dangChoThay, docTT, hanhTrangB3, luuTT, trangThaiDuyet } from '../../buoi3.js';
import { phaoTet, coPhatSang } from '../../hieu_ung_b3.js';
import { taoKhungBuoi } from '../khung_chung.js';

export { oViet, khoAnh, chupGiay } from '../khung_chung.js';

const khung = taoKhungBuoi({
  so: 3, thu_muc: 'b3n', hoat_dong: HOAT_DONG_B3, hanh_trang: HANH_TRANG_B3, coMon: hanhTrangB3, hinhMon: (i) => `bt_${i + 1}`, hinh_dau: 'b2n/ba_lo',
  lop: 'man-b2 man-b3', lop_hd: 'b3m-', chung: CHUNG_B3, ve: { noi: '#/b/3', ten: CHUNG_B3.ve_tau, hinh: 'train', lui: `Về ${CHUNG_B3.ten_tau}` }, hinh_xong: 'pai_bat_nhay',
  mung: (el) => { phaoTet(); return coPhatSang(el); },
});
export const { duong: duongB3, hinh: hinhB3, nenTranh, thanhHanhTrang, loiNhac, nhomChon } = khung;

// Lời của thầy về đoàn tàu ('duyet'), ảnh bối cảnh ('anh_ai') tới máy lúc em đang ở màn khác: báo một câu, em vẫn làm tiếp việc đang làm.
// Màn nào tự vẽ lại theo tin ấy (TU_NHAN) thì không báo. Trả về hàm thôi nghe.
const TIN = {
  duyet: () => ({ duyet: KIEM_DINH.thay_duyet, sua: KIEM_DINH.thay_sua, mo: KIEM_DINH.mo_khoa })[trangThaiDuyet()],
  anh_ai: () => (coAnhAI() ? BOI_CANH.anh_moi : ''),
};
const TU_NHAN = { 'kiem-dinh': 'duyet', 'boi-canh': 'anh_ai', 've-ra-cua': 'anh_ai' };
export function baoTinThay(id = '') {
  const cac = Object.keys(TIN).filter((ten) => ten !== TU_NHAN[id]).map((ten) => [ten, () => { if (TIN[ten]()) thongBao(TIN[ten](), { hinh: 'mai_mim_cuoi', ms: 5000 }); }]);
  cac.forEach(([ten, bao]) => suKienNop.addEventListener(ten, bao));
  return () => cac.forEach(([ten, bao]) => suKienNop.removeEventListener(ten, bao));
}

// Dòng báo bài em vừa gửi ở hoạt động id đang ở đâu: đang gửi, chưa gửi được (máy giữ lại, có mạng thì tự gửi), hay thầy đã nhận. Chỉ báo thầy
// đã nhận khi máy chủ xác nhận, và nhớ lại ở tt.nhan để những thứ em làm sau đó không làm câu báo lùi lại; gửi lượt mới thì xoá tt.nhan.
// cau(): câu riêng cho từng tình trạng, đọc lại mỗi lần có tin mới.
export function dongGui(id, { cau = () => ({}), khi_nhan = () => {} } = {}) {
  const el = h('p', { class: 'b3-trang-thai', role: 'status' });
  let dang_bao = '';
  const ve = () => {
    const loai = !caiDatNop() ? 'ngoai' : docTT(id).nhan || thayDaNhan() ? 'nhan' : navigator.onLine === false || trangThaiNop().ma_loi ? 'may' : 'dang';
    const chu = { ...KIEM_DINH.gui_tt, ...cau() }[loai];
    if (chu === dang_bao) return;
    dang_bao = chu;
    el.dataset.loai = loai;
    el.replaceChildren(hinhB3(loai === 'nhan' ? 'den_xanh' : 'den_vang'), h('b', { text: chu }));
    if (loai !== 'nhan') return;
    if (!docTT(id).nhan) luuTT(id, { nhan: true });
    khi_nhan();
  };
  const nghe = () => (el.isConnected ? ve() : suKienNop.removeEventListener('doi', nghe));
  suKienNop.addEventListener('doi', nghe);
  ve();
  return el;
}

// Mở từ bài về nhà (#/b3/<mã>/ve-nha) thì nút lùi và nút chính của màn kết đưa em về bài về nhà để làm tiếp. Ở hoạt động cuối tàu đã về
// làng, nút chính ghi "Xem đường tàu".
const HD_CUOI = HOAT_DONG_B3[HOAT_DONG_B3.length - 1].id;
const tuVeNha = () => /\/ve[-_]nha(\/|$)/.test(location.hash);
export const duongHd = (id) => `#/b3/${id}${tuVeNha() ? '/ve-nha' : ''}`;
export function khungB3(id) {
  const k = khung.khungHoatDong(id, tuVeNha() ? { noi_ve: '#/b/3/ve_nha', ten_ve: VE_NHA.lam_tiep, hinh_ve: 'arrow_left', ten_lui: 'Quay lại bài về nhà' }
    : id === HD_CUOI ? { ten_ve: CHUNG_B3.xem } : {});
  k.don.add(baoTinThay(id));
  if (dangChoThay()) k.don.add(theoDoiBuoi());
  return k;
}
