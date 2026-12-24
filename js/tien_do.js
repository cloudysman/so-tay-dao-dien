// Tính phần đã làm của từng hoạt động: mỗi hoạt động làm xong hết các khối được một ngôi sao.
// Trò chơi buổi 1 (tro_choi) không có khối: chơi hết là xong, lưu ở khoá b1.<mã>.xong.
import { BUOI } from './content.js';
import { lay, coAnh } from './db.js';
import { caoTrao, canhCua, nvChinh, nvCoTen } from './buoi3.js';

export const khoaKhoi = (so, hd, khoi) => `b${so}.${hd.id}.${khoi.id}`;
export const khoaXong = (so, id) => `b${so}.${id}.xong`;

const coChu = (v) => typeof v === 'string' && v.trim() !== '';

// true/false: khối đã làm chưa; null: khối không tính (tiêu đề nhỏ, link, ảnh tờ giấy, nút nộp bài).
export function khoiXong(so, hd, khoi) {
  const khoa = khoaKhoi(so, hd, khoi);
  switch (khoi.loai) {
    case 'o': // khoi.giay: em viết cả bài ra giấy rồi chụp một ảnh thay cho gõ
      return coChu(lay(khoa)) || coAnh(`${khoa}.ve`) || (!!khoi.giay && coAnh(khoaKhoi(so, hd, { id: khoi.giay })));
    case 'nv_moi':
      return coChu(lay(`${khoa}.ten`)) && coAnh(khoa);
    case 'goi_y':
    case 'phan':
    case 'cau_mau':
      return coChu(lay(khoa));
    case 've':
    case 'khung':
    case 'anh_nv':
      return coAnh(khoa);
    case 'anh_phieu':
      return coAnh(`${khoa}.1`) || coAnh(`${khoa}.2`);
    case 'so_canh':
      return Number(lay(khoa)) > 0;
    case 'cao_trao':
      return caoTrao().length > 0;
    case 'bang_nv':
      return !!nvChinh() && nvCoTen().some((nv) => canhCua(nv).length > 0);
    case 'phim':
    case 'dong_ho':
      return lay(khoa) === true;
    case 've_nv': {
      const ds = nvCoTen();
      return ds.length > 0 && ds.every((nv) => coAnh(`${khoa}.${nv.id}`));
    }
    default:
      return null;
  }
}

export function tienDo(so, hd) {
  if (hd.tro_choi) {
    const da_xong = lay(khoaXong(so, hd.id)) === true;
    return { xong: da_xong ? 1 : 0, tong: 1, sao: da_xong };
  }
  let xong = 0;
  let tong = 0;
  for (const k of hd.khoi) {
    const x = khoiXong(so, hd, k);
    if (x === null) continue;
    tong += 1;
    if (x) xong += 1;
  }
  return { xong, tong, sao: tong > 0 && xong === tong };
}

export function tongSao() {
  let sao = 0;
  for (const b of BUOI) for (const hd of b.hoat_dong || []) if (tienDo(b.so, hd).sao) sao += 1;
  return sao;
}
