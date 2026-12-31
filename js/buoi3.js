// Đọc, lưu bài làm buổi 3 trên máy; dùng chung cho các màn, gói gửi cho thầy và ảnh tổng kết. Bài buổi 2 chỉ đọc: kịch bản và
// bốn khung tranh được chép sang đoàn tàu một lần, sửa tàu không làm đổi bài buổi 2.
//   b3.<mã hoạt động>.tt   lựa chọn và bước đang làm của từng hoạt động (tram.js)
//   b3.tau                 { nguon, nv: { ten, hinh, muon }, so, toa: [...] } (xem sachToa); so: số thứ tự đã dùng để đặt mã toa
//   b3.toa.<mã toa>        tranh riêng của một toa; chưa có thì toa dùng khung tranh buổi 2 (toa.tranh)
//   b3.tau_giay            ảnh tờ giấy, khi em làm tàu trên giấy
//   b3.phac                bản phác bối cảnh
//   b3.duyet.thay          { luc, kq, viec, toa, tc }: lời của thầy về đoàn tàu (nop_ket_qua.js ghi); kq: duyet, sua, mo (mở khoá)
//   b3.duyet.tai_cho       { sau }: thầy đóng dấu ngay trên máy này, sau lời thầy có luc = sau
//   b3.anh_ai.thay         { luc }; b3.anh_ai.anh: ảnh bối cảnh thầy gửi, đã tải về máy
import { HOAT_DONG_B3, NOI, LUC, NGUOI, BON_HOI, DO_VAT, MAU_SAP, BOI_CANH, KIEM_DINH } from './noi_dung_b3.js';
import { MAU_PAI } from './noi_dung_b2.js';
import { lay, datNgay, coAnh, xoaAnh } from './db.js';
import { dich, ngonNgu } from './dich.js';
import { taoDuongTram } from './tram.js';
import { CHANG_4, KHOA_KHUNG, cauCua, coCham, docHat, nhanVatB1, soKhung, tenNhanVat } from './buoi2.js';

export const IT_NHAT = 4;
export const NHIEU_NHAT = 6;
export const KHOA_TAU = 'b3.tau';
export const KHOA_GIAY = 'b3.tau_giay';
export const KHOA_PHAC = 'b3.phac';
export const KHOA_ANH_AI = 'b3.anh_ai.anh';
export const khoaToa = (id) => `b3.toa.${id}`;

const vat = (khoa) => {
  const v = lay(khoa);
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
};
const chuoi = (v) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : '');

// Đường tàu: hoạt động nào đã xong, đã mở (tram.js).
export const { docTT, luuTT, tramXong, tramMo, tramMoTheoId, thayDangMo, thayMoi, tramKe, moHet: moHetB3, daMoHet: daMoHetB3 } = taoDuongTram(3, HOAT_DONG_B3);

// ----- Đoàn tàu -----
// Một toa. o, khi: mã trong NOI, LUC hoặc 'khac' (chữ em gõ ở o_y, khi_y); ai: 'nv' là nhân vật của em, mã trong NGUOI, 'khac' (ai_y);
// chang: chặng của câu chuyện (p1..p4); tranh: 'k1'..'k4' khung tranh buổi 2, 'v1'..'v4' tranh chuyện của Pai; tet: toa có Tết.
const sachToa = (t) => ({
  id: t.id, chang: CHANG_4.includes(t.chang) ? t.chang : 'p1', o: chuoi(t.o), o_y: chuoi(t.o_y), khi: chuoi(t.khi), khi_y: chuoi(t.khi_y),
  ai: Array.isArray(t.ai) ? t.ai.filter((x) => typeof x === 'string') : [], ai_y: chuoi(t.ai_y), lam: chuoi(t.lam), tranh: chuoi(t.tranh), tet: t.tet === true,
});

export function docTau() {
  const v = vat(KHOA_TAU);
  if (!Array.isArray(v.toa)) return null;
  const nv = v.nv && typeof v.nv === 'object' ? v.nv : {};
  const toa = v.toa.filter((t) => t && /^t\d{1,3}$/.test(t.id)).slice(0, NHIEU_NHAT).map(sachToa);
  return { nguon: chuoi(v.nguon), nv: { ten: chuoi(nv.ten), hinh: chuoi(nv.hinh), muon: chuoi(nv.muon) }, so: Number(v.so) || toa.length, toa };
}
export const luuTau = (tau) => datNgay(KHOA_TAU, tau);

// Bài buổi 2 có gì để chép sang không: ít nhất một câu hoặc một khung tranh.
export const coBaiB2 = () => soKhung() > 0 || CHANG_4.some((p) => cauCua(p));

// Tạo đoàn tàu bốn toa. nguon: 'b2' (kịch bản và khung tranh của em), 'pai' (mượn chuyện của Pai và Mai), 'moi' (bốn toa trống).
export function taoTau(nguon) {
  const hat = docHat();
  const cua_pai = nguon === 'pai';
  const nv = cua_pai ? { ten: 'Pai', hinh: 'pai', muon: '' }
    : { ten: tenNhanVat(), hinh: hat.nv ? `b2n/nv_${hat.nv.id}` : hat.nv_rieng === 'cu' ? 'cu' : '', muon: hat.muon };
  const toa = CHANG_4.map((p, i) => sachToa({
    id: `t${i + 1}`, chang: p,
    ai: cua_pai ? ['nv', 'khac'] : nguon === 'b2' && nv.ten ? ['nv'] : [], ai_y: cua_pai ? 'Mai' : '',
    lam: cua_pai ? dich(MAU_PAI[p]) : nguon === 'b2' ? cauCua(p) : '',
    tranh: cua_pai ? `v${i + 1}` : nguon === 'b2' && coAnh(KHOA_KHUNG[i]) ? `k${i + 1}` : '',
  }));
  const tau = { nguon, nv, so: 4, toa };
  luuTau(tau);
  return tau;
}

// Chữ có sẵn trong app đi qua hàm d: dich theo ngôn ngữ của máy, gói gửi cho thầy thì giữ tiếng Việt (chi_tiet_b3.js).
const tenCua = (ds, ma, y, d = dich) => (ma === 'khac' ? y : d(ds.find((x) => x.id === ma)?.ten || ''));
export const tenNoi = (t, d) => tenCua(NOI, t.o, t.o_y, d);
export const tenLuc = (t, d) => tenCua(LUC, t.khi, t.khi_y, d);
export const tenNguoi = (id, tau, y = '', d = dich) => (id === 'nv' ? tau.nv.ten || d('Nhân vật của em') : tenCua(NGUOI, id, y, d));
export const tenAi = (t, tau, d) => t.ai.map((id) => tenNguoi(id, tau, t.ai_y, d)).filter(Boolean);
// Tên có sẵn trong app mà đứng giữa câu thì chữ đầu viết thường: "Chợ hoa, buổi chiều". Tên riêng và chữ em gõ giữ nguyên.
const TEN_SAN = [...NOI, ...LUC, ...NGUOI, ...DO_VAT].map((x) => x.ten);
const TEN_RIENG = /^(Tết|Grandpa|Grandma|Dad|Mum)( |$)/;
export const giuaCau = (ten, d = dich) => (TEN_SAN.some((x) => d(x) === ten) && !TEN_RIENG.test(ten) ? ten[0].toLowerCase() + ten.slice(1) : ten);
const dsTen = (ds, d) => ds.filter(Boolean).map((ten, i) => (i ? giuaCau(ten, d) : ten)).join(', ');
export const noiLuc = (t, d) => dsTen([tenNoi(t, d), tenLuc(t, d)], d);
export const dsNguoi = (t, tau, d) => dsTen(tenAi(t, tau, d), d);
// Cả toa thành lời, để đọc to và làm phụ đề: "Chợ hoa, buổi chiều. Pai đuổi theo bao lì xì." Câu Làm gì? chưa nhắc tới ai trong toa thì
// kể thêm tên trước câu ấy.
const tachChu = (s) => ` ${s.toLowerCase().replace(/[.,!?…:;"“”()]/g, ' ').trim().replace(/\s+/g, ' ')} `;
export function cauToa(t, tau, d) {
  const chua_nhac = tenAi(t, tau, d).filter((ten) => !tachChu(t.lam).includes(tachChu(ten)));
  return [noiLuc(t, d), dsTen(chua_nhac, d), t.lam].filter(Boolean).map(coCham).join(' ');
}

// Hình của một người: hinh là tranh có sẵn, khoa là ảnh em vẽ trong máy; không có cả hai thì màn chỉ hiện tên.
export function hinhNguoi(id, tau, y = '') {
  const ten = tenNguoi(id, tau, y);
  if (id === 'nv') return tau.nv.hinh === 'cu' ? { id, ten, khoa: nhanVatB1().anh || '' } : { id, ten, hinh: tau.nv.hinh === 'pai' ? 'pai_chi_duong' : tau.nv.hinh };
  if (id === 'khac') return { id, ten, hinh: tau.nguon === 'pai' && y === 'Mai' ? 'mai_co' : '' };
  return { id, ten, hinh: `n_${id}` };
}
// Cửa sổ của một toa: khoa (ảnh trong máy) hoặc hinh (tranh có sẵn) làm nền, nguoi đứng trước nền, luc để pha màu trời. Toa có tranh
// em vẽ thì chỉ có tranh ấy. Toa còn trống thì null.
export function tranhToa(tau, t) {
  const nguoi = t.ai.map((id) => hinhNguoi(id, tau, t.ai_y)).filter((x) => x.ten);
  const { treo } = docTT('boi-canh');
  if (treo?.toa === t.id) {
    const khoa = treo.nguon === 'ai' && coAnhAI() ? KHOA_ANH_AI : KHOA_PHAC; // ảnh AI đã rút, đã xoá hoặc gia đình không dùng AI nữa thì về bản phác
    if (coAnh(khoa)) return { khoa, nguoi };
  }
  if (coAnh(khoaToa(t.id))) return { khoa: khoaToa(t.id), nguoi: [] };
  const khung = /^k([1-4])$/.exec(t.tranh);
  if (khung && coAnh(KHOA_KHUNG[khung[1] - 1])) return { khoa: KHOA_KHUNG[khung[1] - 1], nguoi: [] };
  return tranhMau(t, nguoi);
}
// Tranh có sẵn trong app cho một toa: chỗ em chọn và người trong toa. Gọi riêng khi cần ảnh không có tranh em vẽ (ảnh kỷ niệm để trình chiếu).
export function tranhMau(t, nguoi) {
  if (/^v[1-4]$/.test(t.tranh)) return { hinh: `b2n/ve_${t.tranh[1]}`, nguoi: [] };
  if (!tenNoi(t) && !tenLuc(t) && !nguoi.length) return null;
  return { hinh: t.o && t.o !== 'khac' ? `o_${t.o}` : 'nen_ga', nguoi, luc: t.khi };
}
export const nguoiMau = (tau, t) => t.ai.map((id) => hinhNguoi(id, tau, t.ai_y)).filter((x) => x.hinh);

// Bốn đèn của một toa: mỗi câu hỏi đã có câu trả lời thì đèn sáng.
export const denToa = (t) => ({ o: !!tenNoi(t), khi: !!tenLuc(t), ai: t.ai.some((id) => id !== 'khac' || t.ai_y), lam: !!t.lam });
export const thieuCua = (t) => BON_HOI.filter((x) => !denToa(t)[x.id]).map((x) => x.id);
export const soDen = (tau) => tau.toa.reduce((n, t) => n + 4 - thieuCua(t).length, 0);
export const duTau = (tau) => !!tau && tau.toa.length >= IT_NHAT && soDen(tau) === tau.toa.length * 4;

// Giữa hai toa liền nhau: 'noi' đổi nơi, 'luc' đổi lúc, 'cung' cùng nơi cùng lúc, null khi chưa đủ thông tin để so.
const giong = (a, b) => a.toLowerCase() === b.toLowerCase();
export function bienGiua(a, b) {
  const [o1, o2, k1, k2] = [tenNoi(a), tenNoi(b), tenLuc(a), tenLuc(b)];
  if (o1 && o2 && !giong(o1, o2)) return 'noi';
  if (k1 && k2 && !giong(k1, k2)) return 'luc';
  return o1 && o2 && k1 && k2 ? 'cung' : null;
}

// Gom các toa theo nơi, theo người: [{ khoa, ten, toa: [số thứ tự] }], theo thứ tự xuất hiện.
const gom = (cap) => {
  const ds = [];
  cap.forEach(([khoa, ten, so]) => {
    if (!ten) return;
    const cu = ds.find((x) => giong(x.ten, ten));
    if (!cu) ds.push({ khoa, ten, toa: [so] });
    else if (!cu.toa.includes(so)) cu.toa.push(so);
  });
  return ds;
};
export const noiTau = (tau, d) => gom(tau.toa.map((t, i) => [t.o, tenNoi(t, d), i + 1]));
// Nơi đầu tiên có ở hai toa mà hai toa khác lúc: { noi, so, luc, toi } của toa sau (toi: trời tối, cần thắp đèn); không có thì null.
export function noiKhacLuc(tau) {
  for (const { toa: [so_dau, ...sau] } of noiTau(tau)) {
    const dau = tau.toa[so_dau - 1];
    const t = sau.map((so) => tau.toa[so - 1]).find((x) => tenLuc(x) && tenLuc(dau) && !giong(tenLuc(x), tenLuc(dau)));
    if (t) return { noi: giuaCau(tenNoi(t)), so: tau.toa.indexOf(t) + 1, luc: giuaCau(tenLuc(t)), toi: t.khi === 'toi' || t.khi === 'giao_thua' };
  }
  return null;
}
export const nguoiTau = (tau, d) => gom(tau.toa.flatMap((t, i) => t.ai.map((id) => [id, tenNguoi(id, tau, t.ai_y, d), i + 1])));
export const soChang = (tau) => CHANG_4.filter((p) => tau.toa.some((t) => t.chang === p)).length;

// ----- Cắt, ghép, đổi chỗ: mỗi hàm trả về một đoàn tàu mới, đoàn tàu cũ giữ nguyên để em quay lại bước trước -----
const doiToa = (tau, toa, so = tau.so) => ({ ...tau, so, toa });
const viTriToa = (tau, id) => tau.toa.findIndex((t) => t.id === id);
export const suaToa = (tau, id, moi) => doiToa(tau, tau.toa.map((t) => (t.id === id ? { ...t, ...moi } : t)));
// Cắt câu "Làm gì?" làm hai: hết câu đầu, hoặc trước chữ "rồi", "sau đó". Không có chỗ cắt thì phần sau để trống.
const CHO_CAT = /\s*,?\s(?:rồi|sau đó|and then|then)\s+/i; // câu của em viết bằng tiếng nào cũng cắt được, máy để tiếng nào cũng vậy
const hoaDau = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
export function tachCau(cau) {
  const hai_cau = /^(.+?[.!?…])\s+(\S.*)$/.exec(cau);
  if (hai_cau) return [hai_cau[1], hai_cau[2]];
  const cho = CHO_CAT.exec(cau);
  return cho?.index ? [coCham(cau.slice(0, cho.index)), hoaDau(cau.slice(cho.index + cho[0].length))] : [cau, ''];
}
export function catDoi(tau, id) {
  const i = viTriToa(tau, id);
  if (i < 0 || tau.toa.length >= NHIEU_NHAT) return null;
  const [truoc, sau] = tachCau(tau.toa[i].lam);
  const moi = { ...tau.toa[i], id: `t${tau.so + 1}`, lam: sau, tranh: '', tet: false };
  return doiToa(tau, [...tau.toa.slice(0, i), { ...tau.toa[i], lam: truoc }, moi, ...tau.toa.slice(i + 1)], tau.so + 1);
}
// Thêm một toa trống vào cuối tàu, mang chặng còn thiếu đầu tiên (đủ bốn chặng thì là chặng cuối).
export function themToa(tau) {
  if (tau.toa.length >= NHIEU_NHAT) return null;
  const chang = CHANG_4.find((p) => !tau.toa.some((t) => t.chang === p)) || 'p4';
  const i = chang === 'p4' ? tau.toa.length : tau.toa.filter((t) => t.chang < chang).length;
  const moi = sachToa({ id: `t${tau.so + 1}`, chang });
  return doiToa(tau, [...tau.toa.slice(0, i), moi, ...tau.toa.slice(i)], tau.so + 1);
}
// Ghép một toa với toa đứng ngay sau nó: hai câu nối nhau. theo: mã của toa giữ nơi, lúc và tranh; chỗ nào toa ấy để trống thì lấy của toa kia.
const noiCau = (a, b) => (a && b ? `${coCham(a)} ${b}` : a || b);
export function gopToa(tau, id, theo = id) {
  const i = viTriToa(tau, id);
  const [a, b] = [tau.toa[i], tau.toa[i + 1]];
  if (!a || !b) return null;
  const [x, y] = theo === b.id ? [b, a] : [a, b];
  const chung = {
    ...x, chang: a.chang, o: x.o || y.o, o_y: x.o ? x.o_y : y.o_y, khi: x.khi || y.khi, khi_y: x.khi ? x.khi_y : y.khi_y,
    ai: [...new Set([...a.ai, ...b.ai])], ai_y: a.ai_y || b.ai_y, lam: noiCau(a.lam, b.lam).slice(0, 160), tranh: x.tranh || (coAnh(khoaToa(x.id)) ? '' : y.tranh), tet: a.tet || b.tet,
  };
  return doiToa(tau, [...tau.toa.slice(0, i), chung, ...tau.toa.slice(i + 2)]);
}
export function chuyenToa(tau, id, toi) {
  const i = viTriToa(tau, id);
  if (i < 0 || toi < 0 || toi >= tau.toa.length || toi === i) return null;
  const toa = tau.toa.filter((t) => t.id !== id);
  toa.splice(toi, 0, tau.toa[i]);
  return doiToa(tau, toa);
}
export const boToa = (tau, id) => doiToa(tau, tau.toa.filter((t) => t.id !== id));

// Tranh của những toa em đã bỏ: giữ lại tới lúc em rời màn (để còn quay lại bước trước), rồi mới xoá.
export function donTranhThua() {
  const tau = docTau();
  for (let i = 1; tau && i <= tau.so; i += 1) if (!tau.toa.some((t) => t.id === `t${i}`) && coAnh(khoaToa(`t${i}`))) xoaAnh(khoaToa(`t${i}`));
}

// ----- Chỗ người xem chưa hiểu (Rạp chiếu thử): ghim đỏ đi theo toa. Em trả lời câu hỏi còn thiếu, nghe lại cả toa rồi bấm "Rõ rồi"
// (rap.ro) thì ghim mới đổi sang xanh -----
export function ghimCua(tau) {
  const { khung, thieu, ro } = docTT('rap');
  if (!tau || !CHANG_4.includes(khung)) return null;
  const toa = tau.toa.find((t) => t.id === `t${CHANG_4.indexOf(khung) + 1}`) || tau.toa.find((t) => t.chang === khung);
  if (!toa) return null;
  const hoi = BON_HOI.find((x) => x.id === thieu) || null;
  return { toa, so: tau.toa.indexOf(toa) + 1, hoi, du: hoi ? denToa(toa)[hoi.id] : !thieuCua(toa).length, xong: ro === true };
}

// ----- Hành khách, bối cảnh -----
export const nvChinh = () => docTT('hanh-khach').chinh || 'nv';
export function nvPhu() {
  const { phu } = docTT('hanh-khach');
  return phu && phu !== 'khong' ? phu : null;
}
// Toa em khoanh để vẽ bối cảnh; chưa khoanh thì toa đầu tiên.
export const toaKhoanh = (tau) => tau?.toa.find((t) => t.id === docTT('hanh-khach').khoanh) || tau?.toa[0] || null;

export const tenDo = (id, y = '', d = dich) => tenCua(DO_VAT, id, y, d);
// Các đồ vật em chọn: [{ ten, mau }].
function doDaChon(d) {
  const v = docTT('boi-canh');
  const mau = v.mau && typeof v.mau === 'object' ? v.mau : {};
  return (Array.isArray(v.do) ? v.do : []).map((id) => ({ ten: tenDo(id, chuoi(v.do_y), d), mau: MAU_SAP.find((m) => m.id === mau[id]) })).filter((x) => x.ten);
}
// Đồ vật thứ i kèm màu: "Cành đào hồng, bánh chưng xanh lá"; tiếng Anh: "Pink peach blossom branch, green bánh chưng".
function doKemMau({ ten, mau }, i, d) {
  const chu_mau = d(mau.ten);
  return d === dich && ngonNgu() === 'en' ? `${i ? chu_mau.toLowerCase() : chu_mau} ${giuaCau(ten, d)}` : `${i ? giuaCau(ten, d) : ten} ${chu_mau.toLowerCase()}`;
}
// Lời mô tả bốn ý của em: [{ y, ten, chu }].
export function moTaBoiCanh(tau, d = dich) {
  const toa = toaKhoanh(tau);
  const cac_do = doDaChon(d);
  return [
    { y: 'noi', chu: toa ? tenNoi(toa, d) : '' }, { y: 'luc', chu: toa ? tenLuc(toa, d) : '' }, { y: 'do', chu: dsTen(cac_do.map((x) => x.ten), d) },
    { y: 'mau', chu: cac_do.filter((x) => x.mau).map((x, i) => doKemMau(x, i, d)).join(', ') },
  ].map((x) => ({ ...x, ten: BOI_CANH.y[x.y] }));
}
// Từng điều em đã tả, để em chạm chọn lúc xét ảnh AI: mỗi đồ vật kèm màu, rồi tới nơi.
export const dieuDaTa = (tau) => [...doDaChon(dich).map((x) => (x.mau ? doKemMau(x, 0, dich) : x.ten)), tenNoi(toaKhoanh(tau))].filter(Boolean);
// Cả lời mô tả thành một đoạn chữ, để thầy chép sang AI.
export const loiMoTa = (tau, d = dich) => [...moTaBoiCanh(tau, d).filter((x) => x.chu).map((x) => `${d(x.ten)}: ${x.chu}.`), d(BOI_CANH.phong_cach)].join(' ');
// Gia đình chọn không dùng AI thì máy không tải ảnh, ảnh tới từ trước cũng không hiện.
export const khongDungAI = () => docTT('boi-canh').khong_ai === true;
export const coAnhAI = () => !khongDungAI() && coAnh(KHOA_ANH_AI);
export const lucAnhAI = () => Number(vat('b3.anh_ai.thay').luc) || 1;
// Ảnh thầy gửi gần nhất: '' chưa có, 'anh' em chưa xét, 'xet' em đã xét, 'lai' em nhờ thầy tạo lại, hoặc báo đó là ảnh của bạn khác (xet.nham;
// ảnh ấy đã xoá khỏi máy).
export function xetAnhAI() {
  const { xet } = docTT('boi-canh');
  const da_xet = xet?.luc === lucAnhAI();
  if (!coAnhAI()) return da_xet && xet.nham && !khongDungAI() ? 'lai' : '';
  return !da_xet ? 'anh' : xet.lai === lucAnhAI() ? 'lai' : 'xet';
}

// Em đã gửi lời mô tả và chưa có ảnh để xét.
export const dangChoAnh = () => docTT('boi-canh').gui === true && ['', 'lai'].includes(xetAnhAI());
// Em chọn tranh cho cửa sổ toa: 'ai' ảnh mới, 'phac' bản phác của em. Chọn xong thì ảnh mới coi như đã xét.
export function treoTranh(nguon) {
  const luc = lucAnhAI();
  const { xet } = docTT('boi-canh');
  luuTT('boi-canh', {
    mo_bao: luc, xet: { ...(xet?.luc === luc ? xet : {}), luc, lai: 0 }, treo: nguon === 'ai' || coAnh(KHOA_PHAC) ? { toa: toaKhoanh(docTau()).id, nguon } : null,
  }, { gui: true });
}

// ----- Thầy duyệt tàu -----
// Lời mới nhất của thầy: { kq: 'duyet'|'sua'|'mo', viec, toa, tc, luc }; null khi thầy chưa xem. Dấu đóng tại chỗ tính là đã duyệt
// cho tới khi thầy gửi một lời mới hơn từ Sổ lớp.
export function loiThay() {
  const thay = vat('b3.duyet.thay');
  const luc = Number(thay.luc) || 0;
  const tai_cho = vat('b3.duyet.tai_cho');
  if (tai_cho.sau === luc) return { kq: 'duyet', viec: '', toa: null, tc: '', luc };
  if (!luc || !['duyet', 'sua', 'mo'].includes(thay.kq)) return null;
  return { kq: thay.kq, viec: chuoi(thay.viec), toa: /^t\d{1,3}$/.test(thay.toa) ? thay.toa : null, tc: chuoi(thay.tc), luc };
}
// Việc thầy nhờ sửa, thành lời: câu có sẵn của tiêu chí (tc) rồi tới chữ thầy viết thêm.
export function viecThay(d = dich) {
  const { viec = '', toa = null, tc = '' } = loiThay() || {};
  const san = KIEM_DINH.tieu_chi.find((x) => x.id === tc)?.sua;
  return { toa, viec: [san && d(san), viec].filter(Boolean).join(' ') };
}
export const dongDauTaiCho = () => datNgay('b3.duyet.tai_cho', { sau: Number(vat('b3.duyet.thay').luc) || 0 });
// '' em chưa gửi, 'cho' đang chờ thầy, 'duyet', 'sua' (còn một việc), 'mo' (thầy vừa mở khoá). Em bấm "mời thầy xem lại" thì ghi
// luc của lời thầy đã làm theo (tra), để lời cũ không hiện lại.
export function trangThaiDuyet() {
  const { gui, tra } = docTT('kiem-dinh');
  const loi = loiThay();
  if (loi && (loi.kq === 'duyet' || loi.luc !== tra)) return loi.kq;
  return gui ? 'cho' : '';
}
export const daKhoa = () => loiThay()?.kq === 'duyet';
// Em đang chờ thầy đóng dấu hoặc gửi ảnh bối cảnh: các màn vẫn hỏi máy chủ.
export const dangChoThay = () => trangThaiDuyet() === 'cho' || dangChoAnh();
export const moiThayXem = () => luuTT('kiem-dinh', { gui: true, nhan: false, tra: loiThay()?.luc || 0 }, { gui: true });

// ----- Hành trang, bản gọn gửi cho thầy -----
// Tám món hành trang (HANH_TRANG_B3): món nào em đã có. Dấu kiểm định chỉ có khi thầy đã duyệt.
export function hanhTrangB3() {
  const co = new Set(HOAT_DONG_B3.filter((x) => tramXong(x.id)).flatMap((x) => x.mon));
  if (!daKhoa()) co.delete(7);
  return Array.from({ length: 8 }, (_, i) => co.has(i));
}

// Năm đèn của trạm kiểm định: '1' em thấy đủ, '0' em muốn sửa, '-' chưa trả lời.
export const namDen = () => KIEM_DINH.tieu_chi.map((x) => ({ true: '1', false: '0' })[docTT('kiem-dinh').dat?.[x.id]] || '-').join('');

// Mốc của lời thầy mà máy này đã biết (cơ số 36), để Sổ lớp biết trạng thái em gửi là trước hay sau lời ấy.
const mocGon = (khoa) => (Number(vat(khoa).luc) || 0).toString(36).replace(/^0$/, '');

// Lựa chọn của em, viết gọn (chữ không dấu, số, _ | -) để Sổ lớp và Màn hình lớp của thầy hiện ngay.
export function chonGonB3(id) {
  const v = docTT(id);
  const ghep = (...ds) => (ds.some(Boolean) ? ds.map((x) => x || '').join('|') : '');
  const tau = docTau();
  switch (id) {
    case 'rap': return ghep(v.khung, v.thieu);
    case 'ho-chieu': return ghep(String(v.dau?.length || ''), String(v.viec?.length || ''));
    case 'tinh-mat': return ghep(v.c1, v.c2, v.c3);
    case 'tau-mau': return ghep(String(v.toa || ''), v.tach);
    case 'doan-tau': return tau ? ghep(String(tau.toa.length), String(soDen(tau)), coAnh(KHOA_GIAY) ? 'giay' : '', tau.toa.map((t) => t.id).join('_')) : '';
    case 'hanh-khach': return tau ? ghep(v.chinh, v.phu, v.khoanh, String(noiTau(tau).length || '')) : '';
    case 'boi-canh': return ghep(v.phac, v.khong_ai ? 'khong' : v.gui ? 'gui' : '', xetAnhAI(), v.treo?.nguon, mocGon('b3.anh_ai.thay'));
    case 'kiem-dinh': return v.dat || v.gui ? ghep(namDen(), trangThaiDuyet(), mocGon('b3.duyet.thay')) : '';
    case 've-ra-cua': return ghep(v.c1, (v.c2 || []).join('_'), (v.c3 || []).join('_'), v.c4 ? 'c4' : '', v.ke);
    default: return '';
  }
}
