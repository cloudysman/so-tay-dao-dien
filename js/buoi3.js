// Dữ liệu buổi 3 mà nhiều hoạt động cùng đọc: số cảnh, cảnh của chặng "Ôi không!" (khoá cao_trao), bảng Nhân vật × Cảnh.
// Bảng lưu dạng { ds: [{ id, ten, canh: [số cảnh] }], chinh: id nhân vật chính }.
import { KHOA_B3 } from './content.js';
import { lay } from './db.js';
import { dich } from './dich.js';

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

// [3, 4, 5] -> "3, 4 và 5". noi: từ nối, bình thường theo ngôn ngữ đang dùng; bản gửi cho thầy thì luôn là "và".
export function noiSo(ds, noi = dich('và')) {
  if (ds.length <= 1) return ds.join('');
  return `${ds.slice(0, -1).join(', ')} ${noi} ${ds[ds.length - 1]}`;
}

// Ba câu giới thiệu 20 giây (buổi 3): số cảnh, cảnh của chặng "Ôi không!", nhân vật chính và điều bạn ấy muốn (muon: chữ em gõ).
// noi: xem noiSo; boc: bọc từng chỗ điền, để màn Giới thiệu tô được các chỗ đó sau khi câu đã đổi sang tiếng Anh.
export function cauGioiThieu(muon, { noi, boc = (x) => x } = {}) {
  const n = soCanh();
  const ct = caoTrao();
  const m = typeof muon === 'string' ? muon.trim().replace(/[.!?…\s]+$/, '') : '';
  const cho = (x) => boc(x || '___');
  return [
    `Phim của tớ có ${cho(n && String(n))} cảnh.`,
    ct.length > 1 ? `Chặng "Ôi không!" ở các cảnh ${cho(noiSo(ct, noi))}.` : `Chặng "Ôi không!" ở cảnh ${cho(noiSo(ct))}.`,
    `Nhân vật chính là ${cho(nvChinh()?.ten.trim())}, bạn ấy muốn ${cho(m)}.`,
  ];
}
