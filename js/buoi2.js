// Đọc, lưu bài làm buổi 2 trên máy; dùng chung cho các màn, phim 4 khung, gói gửi cho thầy và PDF tổng kết.
//   b2.<mã hoạt động>.tt    lựa chọn và bước đang làm của từng hoạt động
//   b2.nhap.p1..p4          bản nháp: khoá lại từ lúc em bấm "Em viết xong bản nháp" (b2.nhap.luc), không bị ghi đè
//   b2.nhap.anh             ảnh tờ nháp, khi em viết trên giấy
//   b2.kich_ban.nv, p1..p4  tên nhân vật và bản chốt; buổi 3 đọc từ đây
//   b2.khung.k1..k4         bốn khung tranh
//   b2.ai.goi_y             { luc, dong: [...] }: góp ý của AI mà thầy gửi về máy này (mo_buoi.js ghi)
//   b2.ve_nha.phim.*        phim em tự làm ở nhà: cùng các khoá hat-giong, nhap, kich_ban.nv, khung như trên (phim_nha.js)
//   b2.ve_nha.sua_o         { khung, cau, hinh }: chỗ em muốn sửa ở bài 1 của bài về nhà
import { HOAT_DONG_B2, BUOC_NHA, CHANG, TET, NHAN_VAT, THE, XET, TRO_LY, VE_NHA } from './noi_dung_b2.js';
import { lay, datNgay, coAnh } from './db.js';
import { dich, ngonNgu, dieuMuon } from './dich.js';
import { taoDuongTram } from './tram.js';

export const CHANG_4 = ['p1', 'p2', 'p3', 'p4'];
export const KHOA_ANH_CHOT = 'b2.kich_ban.anh'; // em viết trên giấy: ảnh tờ giấy sau khi sửa
const KHOA_CHO_SUA = 'b2.ve_nha.sua_o';
const KHOA_NV_B1 = 'b1.ve_nha.nv_moi'; // nhân vật em vẽ ở bài về nhà buổi 1

const vat = (khoa) => {
  const v = lay(khoa);
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
};
const chuoi = (v) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : '');

// ----- 2. Xếp lại câu chuyện -----
const CHU_CAI = THE.map((x) => x.id);
export const theChuyen = (id) => THE.find((x) => x.id === id);
export const duThe = (v) => Array.isArray(v) && v.length === 4 && CHU_CAI.every((c) => v.includes(c));
// Bốn ô đang xếp; thẻ lạ hay thẻ trùng (dữ liệu hỏng) thì coi là ô trống.
export const docO = (v) => [0, 1, 2, 3].map((i) => (Array.isArray(v) && CHU_CAI.includes(v[i]) && v.indexOf(v[i]) === i ? v[i] : null));

// ----- 3. Hạt giống -----
export const nhanVatB1 = () => ({ ten: chuoi(lay(`${KHOA_NV_B1}.ten`)), anh: coAnh(KHOA_NV_B1) ? KHOA_NV_B1 : null });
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

// ----- 3 đến 6. Một câu chuyện: hạt giống, bốn câu, bốn khung tranh -----
// Buổi 2 có hai câu chuyện làm theo cùng các bước: chuyện ở lớp (LOP) và phim em tự làm ở nhà (NHA). Mỗi chuyện một chỗ lưu (goc) và một
// đường đi (duong, xem tram.js); các màn hạt giống, viết, vẽ khung, chiếu phim nhận một chuyện rồi đọc và ghi theo chuyện đó.
function taoChuyen(goc, duong, { o_nha = false } = {}) {
  const khoaNhap = (p) => `${goc}.nhap.${p}`;
  const KHOA_NV = `${goc}.kich_ban.nv`;
  const KHOA_ANH_NHAP = khoaNhap('anh');
  const KHOA_KHUNG = ['k1', 'k2', 'k3', 'k4'].map((x) => `${goc}.khung.${x}`);
  const tenNhanVat = () => chuoi(lay(KHOA_NV));
  const docHat = () => {
    const v = duong.docTT('hat-giong');
    const tet = TET.find((x) => x.id === v.tet) || null;
    const nv = NHAN_VAT.find((x) => x.id === v.nv) || null;
    return {
      tet, ten_tet: tet ? tet.ten : chuoi(v.tet_y),
      nv, nv_rieng: v.nv === 'cu' || v.nv === 'khac' ? v.nv : null,
      ten: tenNhanVat(), muon: boLapMuon(chuoi(v.muon), tenNhanVat()), kho: v.kho === true,
    };
  };
  const cauHat = () => {
    const { ten, muon } = docHat();
    return ten && muon ? coCham(dich(`${hoaDau(ten)} muốn ${dieuMuon(muon)}`)) : '';
  };
  // Dấu của hạt giống lúc em viết xong bốn dòng (viet.tt.hat): sau đó em đổi chuyện Tết, nhân vật hay điều muốn thì nhắc em xem lại.
  const dauHat = () => { const { ten_tet, ten, muon } = docHat(); return [ten_tet, ten, muon].join('|'); };
  const doiHat = () => { const { hat } = duong.docTT('viet'); return !!hat && hat !== dauHat(); };
  const cauNhap = (p) => chuoi(lay(khoaNhap(p)));
  const cauChot = (p) => chuoi(lay(`${goc}.kich_ban.${p}`));
  return {
    goc, o_nha, ...duong, khoaNhap, KHOA_NV, KHOA_ANH_NHAP, KHOA_KHUNG, tenNhanVat, docHat, cauHat, dauHat, doiHat, cauNhap, cauChot,
    daNopNhap: () => Number(lay(khoaNhap('luc'))) > 0,
    // Em viết bản nháp trên giấy: có ảnh tờ nháp, trên máy nhiều nhất mới có dòng đầu ghép từ hạt giống.
    vietTrenGiay: () => coAnh(KHOA_ANH_NHAP) && !CHANG_4.slice(1).some(cauNhap),
    cauCua: (p) => cauChot(p) || cauNhap(p), // câu đang dùng của một chặng: bản chốt, chưa chốt thì bản nháp
    soKhung: () => KHOA_KHUNG.filter(coAnh).length,
  };
}

// Chuyện em làm ở lớp, trên đường lên núi. Các màn chỉ có ở lớp dùng thẳng những hàm này.
export const LOP = taoChuyen('b2', taoDuongTram(2, HOAT_DONG_B2));
export const {
  docTT, luuTT, tramXong, tramMo, tramMoTheoId, thayDangMo, tramKe, moHet: moHetB2, daMoHet: daMoHetB2,
  KHOA_ANH_NHAP, KHOA_KHUNG, tenNhanVat, docHat, cauHat, cauNhap, cauChot, daNopNhap, vietTrenGiay, cauCua, soKhung,
} = LOP;

// Phim em tự làm ở nhà: vẽ đủ bốn khung mới xong bước 3, chiếu cho cả nhà xem mới xong bước 4; có một khung thì xem thử được.
const GOC_NHA = 'b2.ve_nha.phim';
const duBonKhung = () => NHA.soKhung() === 4;
export const NHA = taoChuyen(GOC_NHA, taoDuongTram(2, BUOC_NHA, {
  goc: GOC_NHA, theo_thay: false, moSom: (id) => id === 'chieu' && NHA.soKhung() > 0,
  xet: { khung: duBonKhung, chieu: () => duBonKhung() && lay(`${GOC_NHA}.chieu.xong`) === true },
}), { o_nha: true });

// ----- 5. Trợ lý AI -----
export function goiYAI() {
  const v = vat('b2.ai.goi_y');
  const dong = Array.isArray(v.dong) ? v.dong.map(chuoi).filter(Boolean) : [];
  return dong.length ? dong.slice(0, 5) : null;
}

// ----- Bài về nhà -----
// Chỗ em muốn sửa: một khung (1 đến 4) hoặc cả phim ('ca'), sửa câu hay sửa hình.
export function docChoSua() {
  const v = vat(KHOA_CHO_SUA);
  return { khung: [1, 2, 3, 4, 'ca'].includes(v.khung) ? v.khung : null, cau: v.cau === true, hinh: v.hinh === true };
}
export const luuChoSua = (moi) => datNgay(KHOA_CHO_SUA, { ...docChoSua(), ...moi });
export const daChonChoSua = () => {
  const { khung, cau, hinh } = docChoSua();
  return !!khung && (cau || hinh);
};
// "Khung 2: Ôi không! Sửa câu và hình."; rỗng khi em chưa chọn. d: hàm đổi ngôn ngữ, bản gửi cho thầy thì giữ tiếng Việt.
export function chuChoSua(d = dich) {
  const { khung, cau, hinh } = docChoSua();
  if (!khung) return '';
  const viec = cau && hinh ? VE_NHA.sua_ca_hai : cau ? VE_NHA.sua_cau : hinh ? VE_NHA.sua_hinh : '';
  return [d(khung === 'ca' ? VE_NHA.ca_phim : `Khung ${khung}: ${CHANG[CHANG_4[khung - 1]].ten}`), d(viec)].filter(Boolean).map(coCham).join(' ');
}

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
    case 've_nha': return NHA.soKhung() ? `nha_${NHA.soKhung()}` : ''; // số khung của phim ở nhà, để thầy biết đã xem được chưa
    default: return '';
  }
}
export const tenLyDo = (id) => TRO_LY.ly_do.find((x) => x.id === id)?.ten || '';
