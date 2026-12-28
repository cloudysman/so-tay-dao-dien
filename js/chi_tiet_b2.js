// Bài làm buổi 2 viết thành từng mục cho thầy (Sổ lớp) và câu ngắn cho PDF tổng kết. Chỉ đọc, không ghi gì.
import { DU_DOAN, XEP, CHANG, VIET, TRO_LY, PHIM_THU, XET, VE, NHAN_VAT } from './noi_dung_b2.js';
import { coAnh } from './db.js';
import { CHANG_4, KHOA_KHUNG, KHOA_ANH_NHAP, KHOA_ANH_CHOT, docTT, docHat, duThe, cauNhap, cauChot, cauCua, soKhung, chonGon } from './buoi2.js';

const tenCua = (ds, id) => ds.find((x) => x.id === id)?.ten || '';
const noiChu = (ds) => ds.filter(Boolean).join(', ');
const thuTu = (v) => (duThe(v) ? v.join(', ') : '');

const doan = (c) => {
  const v = docTT('du-doan');
  return v[c] === 'y' ? String(v[`${c}_y`] || 'Ý khác').trim() : tenCua(DU_DOAN[c].chon, v[c]);
};

// Mỗi mục: { nhan, chu, them, anh: [khoá ảnh] }; mục rỗng thì bỏ.
const MUC = {
  'du-doan': () => [
    { nhan: `Phim dừng lần 1. ${DU_DOAN.c1.hoi}`, chu: doan('c1') },
    { nhan: `Phim dừng lần 2. ${DU_DOAN.c2.hoi}`, chu: doan('c2') },
  ],
  xep() {
    const v = docTT('xep');
    return [
      { nhan: 'Lần chiếu thử đầu tiên', chu: thuTu(v.lan_1) },
      { nhan: 'Thứ tự em chốt', chu: thuTu(v.chot) },
      { nhan: XEP.bo_hoi, chu: { co: XEP.bo_co, khong: XEP.bo_khong }[v.bo] || '' },
    ];
  },
  'hat-giong'() {
    const x = docHat();
    return [
      { nhan: 'Hoạt động Tết', chu: x.ten_tet },
      { nhan: 'Nhân vật chính', chu: x.ten && x.nv && x.ten !== x.nv.ten ? `${x.ten} (${tenCua(NHAN_VAT, x.nv.id)})` : x.ten },
      { nhan: 'Mong muốn', chu: x.muon },
    ];
  },
  viet: () => [
    ...CHANG_4.map((p, i) => ({ nhan: `Bản nháp, chặng ${i + 1}: ${CHANG[p].ten}`, chu: cauNhap(p) })),
    { nhan: 'Ảnh tờ nháp', anh: [KHOA_ANH_NHAP] },
    { nhan: VIET.thu_tet, chu: { khac: VIET.khac, van: VIET.van }[docTT('viet').thu] || '' },
  ],
  'tro-ly'() {
    const v = docTT('tro-ly');
    return [
      ...CHANG_4.map((p, i) => ({ nhan: `Bản chốt, chặng ${i + 1}: ${CHANG[p].ten}`, chu: cauChot(p), them: cauChot(p) && cauChot(p) !== cauNhap(p) ? TRO_LY.da_sua : '' })),
      { nhan: 'Ảnh bản chốt', anh: [KHOA_ANH_CHOT] },
      { nhan: TRO_LY.vi_sao, chu: tenCua(TRO_LY.ly_do, v.ly_do) },
    ];
  },
  khung: () => CHANG_4.map((p, i) => ({ nhan: `Khung ${i + 1}: ${CHANG[p].ten}`, chu: coAnh(KHOA_KHUNG[i]) ? cauCua(p) : '', anh: [KHOA_KHUNG[i]] })),
  'phim-thu'() {
    const v = docTT('phim-thu');
    return [
      { nhan: 'Khung em chọn làm phim thử', chu: v.khung ? `Khung ${v.khung}: ${CHANG[CHANG_4[v.khung - 1]].ten}` : '' },
      { nhan: PHIM_THU.doan_hoi, chu: noiChu((v.doan || []).map((x) => tenCua(PHIM_THU.doan, x))) },
      { nhan: 'Phim 4 khung', chu: v.xem ? 'Em đã chiếu phim' : '' },
    ];
  },
  'giu-doi-dung'() {
    const v = docTT('giu-doi-dung');
    return XET.ba.map((x) => ({ nhan: `${x.ten}. ${x.hoi}`, chu: [tenCua([...XET.cai, { id: 'khong', ten: XET.khong }], v[x.id]?.cai), v[x.id]?.vi].filter(Boolean).join('. ') }));
  },
  've-ra-cua'() {
    const v = docTT('ve-ra-cua');
    return [
      { nhan: VE.c2, chu: noiChu((v.c2 || []).map((p) => CHANG[p]?.ten)) },
      { nhan: 'AI giúp gì?', chu: noiChu((v.c3 || []).map((x) => tenCua(VE.ai_giup, x))) },
      { nhan: VE.quyet, chu: { em: VE.em, ai: VE.ai }[v.quyet] || '' },
    ];
  },
};

export const mucB2 = (id) => MUC[id]?.().filter((x) => x.chu || x.anh?.some(coAnh)) || [];

// Câu ngắn ở trang đầu PDF tổng kết.
export function ketQuaB2(id) {
  const x = docHat();
  switch (id) {
    case 'du-doan': return noiChu([doan('c1'), doan('c2')]);
    case 'xep': return thuTu(docTT('xep').chot) && `Thứ tự em chốt: ${thuTu(docTT('xep').chot)}.`;
    case 'hat-giong': return x.ten && x.muon ? `${x.ten} muốn ${x.muon}.` : '';
    case 'viet': return CHANG_4.some(cauNhap) ? `Đã viết ${CHANG_4.filter((p) => cauNhap(p)).length}/4 chặng.` : '';
    case 'khung': return soKhung() ? `Có ${soKhung()}/4 khung tranh.` : '';
    default: return chonGon(id) && !['tro-ly'].includes(id) ? noiChu(mucB2(id).slice(0, 1).map((m) => m.chu)) : '';
  }
}
