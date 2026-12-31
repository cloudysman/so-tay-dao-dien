// Tính phần đã làm của từng hoạt động: mỗi hoạt động làm xong hết các khối được một ngôi sao.
// Trò chơi buổi 1, hoạt động trên bản đồ của buổi 2, buổi 3 (tro_choi) không có khối: làm hết là xong, lưu ở khoá b<buổi>.<mã>.xong.
import { BUOI } from './content.js';
import { lay, coAnh } from './db.js';
import { daChonChoSua } from './buoi2.js';
import { KHOA_GIAY, docTau, duTau, trangThaiDuyet } from './buoi3.js';

export const khoaKhoi = (so, hd, khoi) => khoi.khoa || `b${so}.${hd.id}.${khoi.id}`;
export const khoaXong = (so, id) => `b${so}.${id}.xong`;

const coChu = (v) => typeof v === 'string' && v.trim() !== '';

// true/false: khối đã làm chưa; null: khối không tính (tiêu đề nhỏ, link, nút nộp bài, khối ghi khong_dem).
export function khoiXong(so, hd, khoi) {
  if (khoi.khong_dem) return null;
  const khoa = khoaKhoi(so, hd, khoi);
  switch (khoi.loai) {
    case 'o': // khối có phần chỉ chỗ muốn sửa thì chỉ xong cũng là làm rồi
      return coChu(lay(khoa)) || coAnh(`${khoa}.ve`) || (khoi.kem === 'cho_sua' && daChonChoSua());
    case 'nv_moi':
      return coChu(lay(`${khoa}.ten`)) && coAnh(khoa);
    case 've':
    case 've_nv':
      return coAnh(khoa);
    case 'tau': // tàu làm trên giấy, hoặc tàu đủ bốn ý và không còn việc thầy nhờ sửa
      return coAnh(KHOA_GIAY) || (duTau(docTau()) && trangThaiDuyet() !== 'sua');
    case 'clip':
    case 'clip_tau':
      return lay(khoa) === true;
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
