// Dữ liệu buổi 3 mà nhiều hoạt động cùng đọc: số cảnh, cảnh Cao trào, bảng Nhân vật × Cảnh.
// Bảng lưu dạng { ds: [{ id, ten, canh: [số cảnh] }], chinh: id nhân vật chính }.
import { KHOA_B3 } from './content.js';
import { lay } from './db.js';

export const TOI_DA_NV = 6;

export function soCanh() {
  const n = Number(lay(KHOA_B3.so_canh));
  return Number.isInteger(n) && n > 0 ? n : 0;
}

// Giữ số cảnh hợp lệ (1 tới số cảnh đã chọn), không trùng, xếp tăng dần.
function locCanh(ds) {
  const n = soCanh();
  return [...new Set(Array.isArray(ds) ? ds : [])].filter((c) => Number.isInteger(c) && c >= 1 && c <= n).sort((a, b) => a - b);
}

export const caoTrao = () => locCanh(lay(KHOA_B3.cao_trao));

export function bangNv() {
  const b = lay(KHOA_B3.bang) || {};
  return { ds: Array.isArray(b.ds) ? b.ds : [], chinh: b.chinh || null };
}

export const coTen = (nv) => typeof nv?.ten === 'string' && nv.ten.trim() !== '';
export const nvCoTen = () => bangNv().ds.filter(coTen);
export const canhCua = (nv) => locCanh(nv?.canh);

export function nvChinh() {
  const b = bangNv();
  return b.ds.find((nv) => nv.id === b.chinh && coTen(nv)) || null;
}

// [3, 4, 5] -> "3, 4 và 5"
export function noiSo(ds) {
  if (ds.length <= 1) return ds.join('');
  return `${ds.slice(0, -1).join(', ')} và ${ds[ds.length - 1]}`;
}

// Câu giới thiệu 20 giây (buổi 3): ghép số cảnh, cảnh Cao trào, nhân vật chính và điều bạn ấy muốn (muon: chữ em gõ).
export function cauGioiThieu(muon) {
  const n = soCanh();
  const ct = caoTrao();
  const chinh = nvChinh();
  const m = typeof muon === 'string' ? muon.trim().replace(/[.!?…\s]+$/, '') : '';
  return `Phim của tớ có ${n || '___'} cảnh. Cao trào là cảnh số ${ct.length ? noiSo(ct) : '___'}. `
    + `Nhân vật chính là ${chinh ? chinh.ten.trim() : '___'}, bạn ấy muốn ${m || '___'}.`;
}
