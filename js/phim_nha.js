// Phim ở nhà (thử thách thêm của bài về nhà buổi 2): có phim chưa, làm xong chưa, bỏ phim, làm từ phim ở lớp.
//   b2.ve_nha.phim.tu_lop      true: phim này bắt đầu từ bản chép phim ở lớp
//   b2.ve_nha.phim.chieu.xong  đã chiếu đủ bốn khung cho cả nhà xem
//   các khoá còn lại giống chuyện ở lớp, xem NHA trong buoi2.js
import { lay, dat, datNgay, coAnh, layAnh, datAnh, xoaNhanh } from './db.js';
import { CHANG_4, KHOA_ANH_CHOT, LOP, NHA } from './buoi2.js';

const KHOA_TU_LOP = `${NHA.goc}.tu_lop`;

export const xongPhimNha = () => NHA.tramKe() === 0;
export const tuPhimLop = () => lay(KHOA_TU_LOP) === true;
export const coPhimLop = () => LOP.soKhung() > 0;
export const coPhimNha = () => {
  const { ten_tet, ten } = NHA.docHat();
  return !!ten_tet || !!ten || CHANG_4.some((p) => NHA.cauNhap(p)) || NHA.soKhung() > 0 || coAnh(NHA.KHOA_ANH_NHAP);
};

export const boPhimNha = () => xoaNhanh(`${NHA.goc}.`);

// Chép phim ở lớp thành phim ở nhà; phim ở lớp còn nguyên. false: có tranh chưa chép được (máy hết chỗ), kho đã tự báo.
export async function chepTuLop() {
  if (!(await boPhimNha())) return false;
  const cap = LOP.KHOA_KHUNG.map((k, i) => [k, NHA.KHOA_KHUNG[i]]);
  const giay = [KHOA_ANH_CHOT, LOP.KHOA_ANH_NHAP].find(coAnh); // tờ nháp chỉ cần khi trên máy không có câu nào
  if (giay && LOP.vietTrenGiay()) cap.push([giay, NHA.KHOA_ANH_NHAP]);
  for (const [tu, den] of cap) {
    const anh = await layAnh(tu);
    if (anh && !(await datAnh(den, anh))) return false;
  }
  await NHA.luuTT('hat-giong', { ...LOP.docTT('hat-giong'), buoc: 'xong' });
  dat(NHA.KHOA_NV, LOP.tenNhanVat() || undefined);
  CHANG_4.forEach((p) => dat(NHA.khoaNhap(p), LOP.cauCua(p) || undefined));
  if (NHA.cauHat()) datNgay(`${NHA.goc}.hat-giong.xong`, true);
  if (CHANG_4.some((p) => NHA.cauNhap(p)) || coAnh(NHA.KHOA_ANH_NHAP)) {
    await NHA.luuTT('viet', { buoc: 'nop', hat: NHA.dauHat(), dong_hat: NHA.cauHat() });
    dat(NHA.khoaNhap('luc'), Date.now());
    datNgay(`${NHA.goc}.viet.xong`, true);
  }
  await datNgay(KHOA_TU_LOP, true);
  return true;
}
