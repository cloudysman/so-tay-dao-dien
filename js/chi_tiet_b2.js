// Bài làm buổi 2 viết thành từng mục cho thầy (Sổ lớp) và cho PDF tổng kết. Chỉ đọc, không ghi gì.
// Bản gửi cho thầy luôn là tiếng Việt. PDF theo ngôn ngữ của máy: nhãn có sẵn trong app đi qua hàm d, chữ của em giữ nguyên.
import { DU_DOAN, XEP, CHANG, VIET, TRO_LY, PHIM_THU, XET, VE, NHAN_VAT, PHIM_NHA } from './noi_dung_b2.js';
import { coAnh } from './db.js';
import { dich } from './dich.js';
import { CHANG_4, KHOA_KHUNG, KHOA_ANH_NHAP, KHOA_ANH_CHOT, NHA, docTT, docHat, cauHat, duThe, cauNhap, cauChot, cauCua, soKhung, chonGon } from './buoi2.js';

const tenCua = (ds, id) => ds.find((x) => x.id === id)?.ten || '';
const noiChu = (ds) => ds.filter(Boolean).join(', ');
const thuTu = (v) => (duThe(v) ? v.join(', ') : '');

const doan = (c, d) => {
  const v = docTT('du-doan');
  return v[c] === 'y' ? String(v[`${c}_y`] || '').trim() || d('Ý khác') : d(tenCua(DU_DOAN[c].chon, v[c]));
};

// Hạt giống câu chuyện của một chuyện (ở lớp, ở nhà).
const mucHat = (x, d) => [
  { nhan: 'Hoạt động Tết', chu: x.tet ? d(x.ten_tet) : x.ten_tet },
  { nhan: 'Nhân vật chính', chu: x.ten && x.nv && x.ten !== d(x.nv.ten) ? `${x.ten} (${d(tenCua(NHAN_VAT, x.nv.id))})` : x.ten },
  { nhan: 'Mong muốn', chu: x.muon },
];

// Mỗi mục: { nhan, chu, them, anh: [khoá ảnh] }; mục rỗng thì bỏ.
const MUC = {
  'du-doan': (d) => [
    { nhan: `Phim dừng lần 1. ${DU_DOAN.c1.hoi}`, chu: doan('c1', d) },
    { nhan: `Phim dừng lần 2. ${DU_DOAN.c2.hoi}`, chu: doan('c2', d) },
  ],
  xep(d) {
    const v = docTT('xep');
    return [
      { nhan: 'Lần chiếu thử đầu tiên', chu: thuTu(v.lan_1) },
      { nhan: 'Thứ tự em chốt', chu: thuTu(v.chot) },
      { nhan: XEP.bo_hoi, chu: d({ co: XEP.bo_co, khong: XEP.bo_khong }[v.bo] || '') },
    ];
  },
  'hat-giong': (d) => mucHat(docHat(), d),
  viet: (d) => [
    ...CHANG_4.map((p, i) => ({ nhan: `Bản nháp, chặng ${i + 1}: ${CHANG[p].ten}`, chu: cauNhap(p) })),
    { nhan: 'Ảnh tờ nháp', anh: [KHOA_ANH_NHAP] },
    { nhan: VIET.thu_tet, chu: d({ khac: VIET.khac, van: VIET.van }[docTT('viet').thu] || '') },
  ],
  'tro-ly'(d) {
    const v = docTT('tro-ly');
    return [
      ...CHANG_4.map((p, i) => ({ nhan: `Bản chốt, chặng ${i + 1}: ${CHANG[p].ten}`, chu: cauChot(p), them: cauChot(p) && cauChot(p) !== cauNhap(p) ? d(TRO_LY.da_sua) : '' })),
      { nhan: 'Ảnh bản chốt', anh: [KHOA_ANH_CHOT] },
      { nhan: TRO_LY.vi_sao, chu: d(tenCua(TRO_LY.ly_do, v.ly_do)) },
    ];
  },
  khung: () => CHANG_4.map((p, i) => ({ nhan: `Khung ${i + 1}: ${CHANG[p].ten}`, chu: coAnh(KHOA_KHUNG[i]) ? cauCua(p) : '', anh: [KHOA_KHUNG[i]] })),
  'phim-thu'(d) {
    const v = docTT('phim-thu');
    return [
      { nhan: 'Khung em chọn làm phim thử', chu: v.khung ? d(`Khung ${v.khung}: ${CHANG[CHANG_4[v.khung - 1]].ten}`) : '' },
      { nhan: PHIM_THU.doan_hoi, chu: noiChu((v.doan || []).map((x) => d(tenCua(PHIM_THU.doan, x)))) },
      { nhan: 'Phim 4 khung', chu: v.xem ? d('Em đã chiếu phim') : '' },
    ];
  },
  'giu-doi-dung'(d) {
    const v = docTT('giu-doi-dung');
    return XET.ba.map((x) => ({ nhan: `${d(x.ten)}. ${d(x.hoi)}`, chu: [d(tenCua([...XET.cai, { id: 'khong', ten: XET.khong }], v[x.id]?.cai)), v[x.id]?.vi].filter(Boolean).join('. ') }));
  },
  've-ra-cua'(d) {
    const v = docTT('ve-ra-cua');
    return [
      { nhan: VE.c2, chu: noiChu((v.c2 || []).map((p) => d(CHANG[p]?.ten || ''))) },
      { nhan: 'AI giúp gì?', chu: noiChu((v.c3 || []).map((x) => d(tenCua(VE.ai_giup, x)))) },
      { nhan: VE.quyet, chu: d({ em: VE.em, ai: VE.ai }[v.quyet] || '') },
    ];
  },
};

const coBai = (x) => x.chu || x.anh?.some(coAnh);
export const mucB2 = (id, d = (chu) => chu) => MUC[id]?.(d).filter(coBai) || [];

// Phim ở nhà (thử thách thêm của bài về nhà): hạt giống, bốn câu và bốn tranh. Rỗng khi em chưa làm.
export function mucPhimNha() {
  const giu_nguyen = (chu) => chu;
  const ds = [
    ...mucHat(NHA.docHat(), giu_nguyen),
    ...CHANG_4.map((p, i) => ({ nhan: `Khung ${i + 1}: ${CHANG[p].ten}`, chu: NHA.cauCua(p), anh: [NHA.KHOA_KHUNG[i]] })),
    { nhan: 'Ảnh tờ nháp', anh: [NHA.KHOA_ANH_NHAP] },
    { nhan: PHIM_NHA.chieu, chu: NHA.tramXong('chieu') ? 'Em đã chiếu phim' : '' },
  ].filter(coBai);
  return ds.length ? [{ nhan: PHIM_NHA.ten, tieu_de: true }, ...ds] : [];
}

// Câu ngắn ở trang đầu PDF tổng kết.
export function ketQuaB2(id) {
  switch (id) {
    case 'du-doan': return noiChu([doan('c1', dich), doan('c2', dich)]);
    case 'xep': return thuTu(docTT('xep').chot) && dich(`Thứ tự em chốt: ${thuTu(docTT('xep').chot)}.`);
    case 'hat-giong': return cauHat();
    case 'viet': return CHANG_4.some(cauNhap) ? dich(`Đã viết ${CHANG_4.filter((p) => cauNhap(p)).length}/4 chặng.`) : '';
    case 'khung': return soKhung() ? dich(`Có ${soKhung()}/4 khung tranh.`) : '';
    default: return chonGon(id) && !['tro-ly'].includes(id) ? noiChu(mucB2(id, dich).slice(0, 1).map((m) => m.chu)) : '';
  }
}
