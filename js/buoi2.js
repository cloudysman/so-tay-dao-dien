// Đọc bài làm buổi 2 đã lưu trên máy, dùng chung cho các trò, phim nháp, gói gửi cho thầy và PDF tổng kết.
//   b2.may-chieu.trang_thai { lan_1, lan_2, xong_sua, lo_nhat, chot }: hai lần xếp thẻ (mảng 4 chữ cái), thẻ em lo nhất
//   b2.cuu-dieu.trang_thai { xem, kho, xet, chon, da_xem }: các chuyện khó đã diễn thử, chuyện em chọn, cách em xét từng
//     gợi ý của AI (giu, doi, dung), cách giải quyết trong phim của em (chim, sieu, huc hoặc doi_...)
//   b2.cau-nay.trang_thai { xet, ly_do }: em xét gợi ý "Thỏ mọc cánh"; đáp án 4 câu ở b2.cau-nay.dap_an (ket_qua.js)
//   b2.kich_ban.nv, b2.kich_ban.p1..p4: nhân vật và câu của từng khung (phần sau từ nối), b2.khung.k1..k4: bốn tranh
import { MAY_CHIEU, CUU_DIEU, CAU_NAY } from './noi_dung_b2.js';
import { PHAN } from './content.js';
import { lay } from './db.js';

const vat = (khoa) => {
  const v = lay(khoa);
  return v && typeof v === 'object' ? v : {};
};
const CHU_CAI = MAY_CHIEU.the.map((x) => x.id);
const duThe = (v) => Array.isArray(v) && v.length === 4 && CHU_CAI.every((c) => v.includes(c));

export const KHOA_MAY_CHIEU = 'b2.may-chieu.trang_thai';
export const KHOA_CUU_DIEU = 'b2.cuu-dieu.trang_thai';
export const KHOA_CAU_NAY = 'b2.cau-nay.trang_thai';

export function docMayChieu() {
  const v = vat(KHOA_MAY_CHIEU);
  return {
    lan_1: duThe(v.lan_1) ? v.lan_1 : null,
    lan_2: duThe(v.lan_2) ? v.lan_2 : null,
    xong_sua: v.xong_sua === true,
    lo_nhat: CHU_CAI.includes(v.lo_nhat) ? v.lo_nhat : null,
    chot: Number(v.chot) || 0,
  };
}
export const theChuyen = (id) => MAY_CHIEU.the.find((x) => x.id === id);
export const soDung = (ds) => ds.filter((id, i) => id === MAY_CHIEU.dung[i]).length;

// Một cách giải quyết trong phim: 'chim' (giữ gợi ý) hoặc 'doi_chim' (cách đổi khác). Không có thì null.
export function cachPhim(cach) {
  const doi = String(cach || '').startsWith('doi_');
  const g = CUU_DIEU.goi_y.find((x) => x.id === (doi ? cach.slice(4) : cach));
  if (!g) return null;
  return doi ? { cach, canh: g.doi.canh, chu: g.doi.chu, gon: g.doi.gon, ket: g.doi.ket, hut: false, goc: g }
    : { cach, canh: g.canh, chu: g.chu, gon: g.gon, ket: g.ket, hut: !!g.hut, goc: g };
}

export function docCuuDieu() {
  const v = vat(KHOA_CUU_DIEU);
  const xet = {};
  for (const g of CUU_DIEU.goi_y) if (CUU_DIEU.xet[v.xet?.[g.id]]) xet[g.id] = v.xet[g.id];
  return {
    xem: CUU_DIEU.kho.map((x) => x.id).filter((id) => Array.isArray(v.xem) && v.xem.includes(id)),
    kho: CUU_DIEU.kho.some((x) => x.id === v.kho && x.id !== 'ban') ? v.kho : null,
    xet,
    chon: cachPhim(v.chon) ? v.chon : null,
    da_xem: v.da_xem === true,
  };
}

export function docCauNay() {
  const v = vat(KHOA_CAU_NAY);
  return { xet: CAU_NAY.ly_do[v.xet] ? v.xet : null, ly_do: typeof v.ly_do === 'string' ? v.ly_do : '' };
}

// Tên nhân vật của em: em gõ ở buổi 2, chưa gõ thì để trống.
export const tenNhanVat = () => String(lay('b2.kich_ban.nv') || '').trim();

// Bỏ từ nối em gõ lặp lại ở đầu câu: ô đã in sẵn chữ "nhưng" mà em gõ "nhưng trời mưa" thì chỉ giữ "trời mưa".
export function boTuNoi(chu, p) {
  const s = String(chu || '').trim();
  const noi = PHAN[p].noi;
  return s.toLowerCase().startsWith(`${noi} `) ? s.slice(noi.length).trim() : s;
}

// Câu của một khung tranh: noi là từ nối kèm tên nhân vật ở khung 1 ("Chú mèo muốn", "nhưng"...), cau là phần em viết.
export function cauKhung(p) {
  const cau = boTuNoi(lay(`b2.kich_ban.${p}`), p);
  const noi = p === 'p1' ? `${tenNhanVat() || 'Bạn ấy'} ${PHAN.p1.noi}` : PHAN[p].noi;
  return { noi, cau, du: cau ? `${noi} ${cau}` : '' };
}

// Lựa chọn của em ở một trò, viết gọn để Màn hình lớp của thầy đọc: may-chieu "BDAC|D", cuu-dieu "cay|doi_huc".
// Phần sau dấu | để trống tới khi em chốt thẻ lo nhất, hoặc xem xong phim theo cách em chọn.
export function chonGon(id) {
  if (id === 'may-chieu') {
    const v = docMayChieu();
    return v.lan_1 ? `${(v.lan_2 || v.lan_1).join('')}|${v.chot && v.lo_nhat ? v.lo_nhat : ''}` : '';
  }
  if (id === 'cuu-dieu') {
    const v = docCuuDieu();
    return v.kho || v.chon ? `${v.kho || ''}|${v.da_xem && v.chon ? v.chon : ''}` : '';
  }
  return '';
}
