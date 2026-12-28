// Đọc, lưu bài làm buổi 2 trên máy; dùng chung cho các màn, phim 4 khung, gói gửi cho thầy và PDF tổng kết.
//   b2.<mã hoạt động>.tt    lựa chọn và bước đang làm của từng hoạt động
//   b2.nhap.p1..p4          bản nháp: khoá lại từ lúc em bấm "Em viết xong bản nháp" (b2.nhap.luc), không bị ghi đè
//   b2.nhap.anh             ảnh tờ nháp, khi em viết trên giấy
//   b2.kich_ban.nv, p1..p4  tên nhân vật và bản chốt; buổi 3 đọc từ đây
//   b2.khung.k1..k4         bốn khung tranh
//   b2.ai.goi_y             { luc, dong: [...] }: góp ý của AI mà thầy gửi về máy này (mo_buoi.js ghi)
import { HOAT_DONG_B2, TET, NHAN_VAT, THE, XET, TRO_LY } from './noi_dung_b2.js';
import { lay, datNgay, coAnh } from './db.js';
import { dich, ngonNgu, dieuMuon } from './dich.js';
import { denTram } from './mo_buoi.js';
import { guiSom } from './nop_ket_qua.js';

export const CHANG_4 = ['p1', 'p2', 'p3', 'p4'];
export const KHOA_KHUNG = ['k1', 'k2', 'k3', 'k4'].map((x) => `b2.khung.${x}`);
export const KHOA_ANH_CHOT = 'b2.kich_ban.anh'; // em viết trên giấy: ảnh tờ giấy sau khi sửa
export const KHOA_ANH_NHAP = 'b2.nhap.anh';
const KHOA_NV_B1 = 'b1.ve_nha.nv_moi'; // nhân vật em vẽ ở bài về nhà buổi 1

const vat = (khoa) => {
  const v = lay(khoa);
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
};
const chuoi = (v) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : '');

export const docTT = (id) => vat(`b2.${id}.tt`);
// Ghi thêm vào phần đang làm của một hoạt động. gui: lựa chọn vừa chốt, gửi cho thầy ngay.
export function luuTT(id, moi, { gui = false } = {}) {
  const cho = datNgay(`b2.${id}.tt`, { ...docTT(id), ...moi });
  if (gui) guiSom();
  return cho;
}

export const tramXong = (id) => lay(`b2.${id}.xong`) === true;

// ----- 2. Xếp lại câu chuyện -----
const CHU_CAI = THE.map((x) => x.id);
export const theChuyen = (id) => THE.find((x) => x.id === id);
export const duThe = (v) => Array.isArray(v) && v.length === 4 && CHU_CAI.every((c) => v.includes(c));
// Bốn ô đang xếp; thẻ lạ hay thẻ trùng (dữ liệu hỏng) thì coi là ô trống.
export const docO = (v) => [0, 1, 2, 3].map((i) => (Array.isArray(v) && CHU_CAI.includes(v[i]) && v.indexOf(v[i]) === i ? v[i] : null));

// ----- 3. Hạt giống -----
export const nhanVatB1 = () => ({ ten: chuoi(lay(`${KHOA_NV_B1}.ten`)), anh: coAnh(KHOA_NV_B1) ? KHOA_NV_B1 : null });
export function docHat() {
  const v = docTT('hat-giong');
  const tet = TET.find((x) => x.id === v.tet) || null;
  const nv = NHAN_VAT.find((x) => x.id === v.nv) || null;
  return {
    tet, ten_tet: tet ? tet.ten : chuoi(v.tet_y),
    nv, nv_rieng: v.nv === 'cu' || v.nv === 'khac' ? v.nv : null,
    ten: tenNhanVat(), muon: boLapMuon(chuoi(v.muon), tenNhanVat()), kho: v.kho === true,
  };
}
export const tenNhanVat = () => chuoi(lay('b2.kich_ban.nv'));
// Em gõ cả "muốn…" hay "Mầm muốn…" thì bỏ phần lặp, vì câu hạt giống đã có sẵn mấy chữ đó.
const LAP_MUON = { vi: /^muốn\s+/i, en: /^(?:wants?(?:\s+to)?|to)\s+/i };
function boLapMuon(cau, ten) {
  const lap = LAP_MUON[ngonNgu()];
  const sau_ten = ten && cau.toLowerCase().startsWith(`${ten} `.toLowerCase()) ? cau.slice(ten.length + 1) : '';
  return (lap.test(sau_ten) ? sau_ten : cau).replace(lap, '');
}
// Tên hoạt động Tết đứng giữa câu: chỉ hạ chữ đầu, giữ chữ hoa ở Tết, ông Công ông Táo.
const DAU_THUONG = /^(Giao thừa|Cơm|Dọn|Đi|Gói|Tiễn|Xông|Chúc|Thăm|Cleaning|Going|Wrapping|Saying|Year-end|First|Pagoda|Visiting)/;
export const thuongDau = (s) => (DAU_THUONG.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const hoaDau = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
export const coCham = (s) => (s && !/[.!?…]$/.test(s) ? `${s}.` : s);
export function cauHat() {
  const { ten, muon } = docHat();
  return ten && muon ? coCham(dich(`${hoaDau(ten)} muốn ${dieuMuon(muon)}`)) : '';
}

// ----- 4, 5. Bản nháp, bản chốt -----
export const cauNhap = (p) => chuoi(lay(`b2.nhap.${p}`));
export const cauChot = (p) => chuoi(lay(`b2.kich_ban.${p}`));
export const daNopNhap = () => Number(lay('b2.nhap.luc')) > 0;
// Em viết bản nháp trên giấy: có ảnh tờ nháp, trên máy nhiều nhất mới có dòng đầu ghép từ hạt giống.
export const vietTrenGiay = () => coAnh(KHOA_ANH_NHAP) && !CHANG_4.slice(1).some(cauNhap);
// Câu đang dùng của một chặng: bản chốt, chưa chốt thì bản nháp.
export const cauCua = (p) => cauChot(p) || cauNhap(p);
export function goiYAI() {
  const v = vat('b2.ai.goi_y');
  const dong = Array.isArray(v.dong) ? v.dong.map(chuoi).filter(Boolean) : [];
  return dong.length ? dong.slice(0, 5) : null;
}
// Câu của một khung tranh, cho phim 4 khung, ảnh bài làm và Sổ lớp.
export const cauKhung = (p) => ({ noi: '', cau: cauCua(p), du: cauCua(p) });

export const soKhung = () => KHOA_KHUNG.filter(coAnh).length;

// ----- Đường lên núi -----
export const moHetB2 = (mo = true) => datNgay('b2.mo_het', mo ? true : undefined);
export const daMoHetB2 = () => lay('b2.mo_het') === true;

// Hoạt động thứ i (từ 1) đã mở chưa. Thầy dùng nút "Mở hoạt động tiếp theo" thì theo thầy; thầy chưa dùng thì xong hoạt
// động trước mới tới hoạt động sau. Hoạt động em đã bắt đầu thì lúc nào cũng mở lại được.
export function tramMo(i) {
  const hd = HOAT_DONG_B2[i - 1];
  if (!hd) return false;
  if (i === 1 || daMoHetB2() || tramXong(hd.id) || Object.keys(docTT(hd.id)).length) return true;
  const den = denTram(2);
  return den === null ? tramXong(HOAT_DONG_B2[i - 2].id) : i <= den;
}
export const tramMoTheoId = (id) => tramMo(HOAT_DONG_B2.findIndex((x) => x.id === id) + 1);
export const thayDangMo = () => denTram(2) !== null && !daMoHetB2();
// Thứ tự (từ 1) của hoạt động em nên làm tiếp; làm hết rồi thì 0.
export const tramKe = () => HOAT_DONG_B2.findIndex((x) => !tramXong(x.id)) + 1;

// Tám món hành trang (HANH_TRANG): món nào em đã có.
export function hanhTrang() {
  const co = new Set(HOAT_DONG_B2.filter((x) => x.id !== 'khung' && tramXong(x.id)).flatMap((x) => x.mon));
  if (soKhung() === 4) co.add(6); // đủ 4 khung tranh mới có món "4 khung"
  return Array.from({ length: 8 }, (_, i) => co.has(i));
}

// Lựa chọn của em, viết gọn (chữ không dấu, số, _ | -) để Màn hình lớp của thầy hiện ngay.
export function chonGon(id) {
  const v = docTT(id);
  const ghep = (...ds) => (ds.some(Boolean) ? ds.map((x) => x || '').join('|') : '');
  switch (id) {
    case 'du-doan': return ghep(v.c1, v.c2);
    case 'xep': return duThe(v.chot) ? ghep(v.chot.join(''), v.bo) : '';
    case 'hat-giong': return ghep(v.tet ? String(v.tet) : v.tet_y ? 'y' : '', v.nv, v.muon ? 'muon' : '');
    case 'viet': return ghep(String(CHANG_4.filter((p) => cauNhap(p)).length || ''), daNopNhap() ? 'nop' : '');
    case 'tro-ly': return ghep(CHANG_4.filter((p) => v.xet?.[p] === 'sua').join('_'), CHANG_4.some((p) => cauChot(p)) ? 'chot' : '', v.ly_do);
    case 'khung': return ghep(String(soKhung() || ''));
    case 'phim-thu': return ghep(v.khung ? `k${v.khung}` : '', (v.doan || []).join('_'));
    case 'giu-doi-dung': return ghep(...XET.ba.map((x) => v[x.id]?.cai));
    case 've-ra-cua': return ghep((v.c2 || []).join('_'), (v.c3 || []).join('_'), v.quyet);
    default: return '';
  }
}
export const tenLyDo = (id) => TRO_LY.ly_do.find((x) => x.id === id)?.ten || '';
