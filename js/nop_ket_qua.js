// Nộp kết quả cho thầy: chỉ chạy khi máy đã vào lớp, tức là bố mẹ bấm Nộp bài cho thầy, em bấm Vào lớp, hoặc người lớn bật
// ở mục bố mẹ, thầy. Không ai phải gõ mã: link thầy gửi cho biết lớp nào, máy chủ có một lớp thì link nào cũng vào lớp đó.
// Gửi lên máy chủ của lớp (MAY_CHU) để thầy chiếu Bảng vinh danh và xem Sổ lớp:
//   bảng tóm tắt: biệt danh, hình đại diện, phiên bản app, và với mỗi hoạt động em đã làm: buổi, mã, tên, sao,
//   số phần đã làm, số câu (thẻ) đúng ngay lần đầu, số lượt chơi, lựa chọn em đã chốt ở buổi 2, buổi 3 (Màn hình lớp);
//   chi tiết bài làm của từng buổi (chi_tiet.js): chữ em viết, đáp án em chọn ở trò chơi, các tranh, ảnh có trên máy;
//   ảnh thu nhỏ của từng tranh, ảnh (anh_nho.js: JPEG cạnh dài tối đa 720 px, ảnh bài về nhà 1280 px, không còn EXIF),
//   gửi riêng từng ảnh;
//   phim 4 khung, phim ở nhà lúc em bấm Lưu phim về máy, gửi từng khúc (gui_phim.js); máy chủ chưa nối thư mục Drive của thầy thì không gửi.
// Không gửi họ tên thật. Đây là tệp duy nhất của app được gọi mạng ra ngoài, và chỉ tới MAY_CHU (cong_cu/kiem_tra.py kiểm).
//
// Cách gửi: mỗi lần bài làm được lưu thì chờ 3 giây yên rồi tính lại bảng tóm tắt và gói chi tiết của từng buổi; em gõ
// liên tục thì cứ tối đa 20 giây gửi một lần; rời một hoạt động thì gửi sau 1 giây; em chốt lựa chọn ở trò buổi 2 (cả lớp
// đang chờ trên Màn hình lớp) hoặc app bị ẩn thì gửi ngay. Chỉ gửi phần
// khác lần gửi được gần nhất (gói của buổi chưa đổi thì không gửi lại); một lượt gửi tối đa khoảng 72 KB, còn thì gửi
// tiếp ngay sau. Phần mới ghi đè phần cũ trên máy chủ. Mở app thì gửi lại tất cả một lần. Mất mạng thì cứ
// 15 giây thử lại một lần, vì Wi-Fi vẫn nối mà internet mất thì trình duyệt không báo gì (ảnh: 15 giây, 30 giây, rồi mỗi
// phút). Có mạng trở lại, app hiện lại trên màn hình (iPad tắt màn hình có thể làm lỡ hẹn giờ và sự kiện có mạng) hoặc em
// vừa chốt lựa chọn thì gửi ngay; chưa được thì thử lại sau 3 giây, 6 giây, 12 giây, rồi về nhịp trên, vì Wi-Fi vừa nối
// lại thường mất vài giây mới thông. Thầy xoá kết quả của máy này (hoặc của cả lớp) thì máy thôi nộp,
// mục bố mẹ, thầy báo cho người lớn; muốn nộp lại thì bấm nộp bài hoặc vào lớp lần nữa.
//
// Ảnh thu nhỏ: sau mỗi lần nộp được, máy gửi lần lượt từng ảnh mới hoặc vừa sửa (so mốc của ảnh, db.js phienAnh) và
// xoá trên máy chủ ảnh em đã xoá; chỉ khi app đang hiện trên màn hình. Ảnh gửi được thì gói chi tiết ghi lúc gửi (luc)
// để Sổ lớp biết mà đọc ảnh; luc 0: ảnh chưa gửi; luc 1: thầy đã xoá bản ảnh này (máy không gửi lại bản đó).
//
// Bài về nhà: bố mẹ bấm Nộp bài cho thầy (screens/bai_ve_nha.js) thì máy vào lớp luôn, ghi lúc bấm vào bài
// rồi gửi ngay, ảnh của bài đi trước. Máy chủ nhận đủ cả chữ và ảnh thì ghi giờ
// nhận để em và bố mẹ thấy; em sửa bài sau đó thì bản mới vẫn tự gửi như mọi bài khác.
//
// Thầy gửi về máy của em (theo câu trả lời lúc máy hỏi, xem dưới): góp ý của AI, phim thử (buổi 2), lời duyệt đoàn tàu, ảnh bối
// cảnh AI vẽ (buổi 3).
//
// Buổi, hoạt động thầy mở: lúc vào lớp, máy chủ trả kèm các buổi, các hoạt động thầy đang mở; sau đó mo_buoi.js hỏi lại
// (hoiBuoiMo, chỉ gửi thẻ của máy) khi em ở trang chủ, màn "buổi chưa mở" hoặc đang chờ thầy mở hoạt động tiếp theo.
import { BUOI, PHIEN_BAN } from './content.js';
import { lay, datNgay, datIm, suKien, layAnh, datAnh, xoaAnh, phienAnh } from './db.js';
import { tienDo } from './tien_do.js';
import { docDapAn, demDung } from './ket_qua.js';
import { goiChiTiet, CAC_BUOI_CO_HD } from './chi_tiet.js';
import { anhNho } from './anh_nho.js';
import { chonGon } from './buoi2.js';
import { KHOA_ANH_AI, chonGonB3, khongDungAI } from './buoi3.js';
import { taoLuotGui } from './gui_phim.js';

// Địa chỉ của app và máy chủ của lớp (cùng một nơi trên Vercel).
export const DIA_CHI_APP = 'https://so-tay-dao-dien.vercel.app';
// App mở ở địa chỉ cũ (GitHub Pages) thì gửi sang DIA_CHI_APP; chạy thử bằng serve.py (cổng 8765) thì gửi tới máy chủ
// thử may_chu_lop/thu/may_chu_thu.mjs (cổng 8788); còn lại (Vercel, máy chủ thử phục vụ cả app) gửi về chính nơi mở app.
export const DIA_CHI_CU = location.hostname.endsWith('.github.io');
const DANG_THU = ['localhost', '127.0.0.1'].includes(location.hostname) && location.port === '8765';
export const MAY_CHU = DANG_THU ? 'http://localhost:8788' : DIA_CHI_CU ? DIA_CHI_APP : '';
const KHOA = 'nop.cai_dat'; // { ma, ten_lop, thiet_bi, the, luc_bat }; thầy đã xoá: { ma, ten_lop, thiet_bi, da_xoa }
const KHOA_ANH = 'nop.anh'; // ảnh thu nhỏ đã gửi: { [khoá ảnh]: { t, luc } } (t: mốc của bản đã gửi)
// Theo lần gần nhất máy chủ trả lời: các buổi thầy mở ([1, 2]), đã mở tới hoạt động thứ mấy của từng buổi ({ "2": 3 }).
export const KHOA_BUOI_THAY = 'mo_buoi.thay';
export const KHOA_DEN_THAY = 'mo_buoi.den';
export const KHOA_GOI_Y = 'b2.ai.goi_y'; // { luc, dong }: góp ý của AI cho bản nháp, thầy gửi về máy này
const KHOA_PHIM_THU = 'b2.phim_thu.thay'; // { url, luc }: phim thử thầy đã thêm cho em, url trên máy chủ của lớp
const KHOA_DUYET = 'b3.duyet.thay'; // { luc, kq, viec, toa, tc }: lời của thầy về đoàn tàu của em
const KHOA_ANH_THAY = 'b3.anh_ai.thay'; // { luc }: ảnh bối cảnh thầy gửi, đã tải về máy (ảnh nằm ở KHOA_ANH_AI)
const KHOA_PHIM = { '4-khung': 'nop.phim', 'phim-nha': 'nop.phim_nha' }; // { ky }: phim mỗi loại thầy đã nhận, xem phần Phim
const KHOA_BAI = 'nop.bai'; // bài về nhà đã bấm nộp: { '<buổi>.<mã>': { bam, bam_nhan, nhan, ky } }, xem phần Bài về nhà
const KHOA_LINK = 'nop.ma_lop_link'; // lớp ghi trong link thầy gửi (mã nội bộ; link cũ là mã 6 số), giữ tới khi vào lớp xong
const CO_DAP_AN = new Set(['do-vui', 'tang-nao', 'ai-lam']);
const CHO_SAU_KHI_LUU = 3000;
const CHO_TOI_DA = 20000;
const CHO_KHI_ROI = 1000;
const CACH_GUI = 2000; // ms, hai lần tự gửi cách nhau ít nhất chừng này: máy chủ nhận mỗi máy tối đa 40 lần một phút
// ms chờ trước lần thử lại. Mỗi lần hỏng thì gấp đôi, tới THU_LAI với phần chữ, tới THU_LAI_ANH với ảnh.
const [THU_LAI_SOM, THU_LAI, THU_LAI_ANH] = [3000, 15000, 60000];
const TOI_DA_LUOT = 72 * 1024; // byte của thân một lượt gửi (máy chủ nhận tối đa 96 KB)
const TOI_DA_GOI = 24 * 1024; // byte của một gói chi tiết (máy chủ nhận tối đa 24 KB)
const TOI_DA_KEEPALIVE = 55000; // byte; gửi lúc app bị ẩn (keepalive) trình duyệt chỉ cho tối đa 64 KiB
const NGHI_GIUA_ANH = 300; // ms nghỉ giữa hai ảnh, để máy không giật khi em đang vẽ

// Trạng thái gửi trong lần mở app này, để mục bố mẹ, thầy hiện cho người lớn xem.
//   dang_gui; luc: lần gửi được gần nhất; loi, ma_loi: lời báo và mã lỗi của lần gửi hỏng gần nhất (null nếu lần cuối
//   gửi được); loi_anh: như loi, cho lần gửi ảnh gần nhất; anh_cho: số tranh, ảnh chờ gửi; anh_du: máy đã gửi đủ số ảnh
//   tối đa, ảnh mới không gửi thêm.
const trang_thai = { dang_gui: false, luc: null, loi: null, ma_loi: null, loi_anh: null, anh_cho: 0, anh_du: false };
export const suKienNop = new EventTarget();
let da_gui = ''; // bảng tóm tắt đã gửi được gần nhất (dạng JSON), để không gửi lại bảng y hệt
const da_gui_ct = new Map(); // số buổi -> gói chi tiết (JSON) đã gửi gần nhất (máy chủ nhận, hoặc từ chối vì sai dạng)
const gui_lai_het = new Set(); // các buổi phải gửi lại dù gói không đổi (mở app, Gửi lại ngay, vừa bật)
let cho_tu = 0; // lúc bài được lưu mà chưa gửi (0: không có bài chờ gửi)
let hen = null;
let luc_gui = 0; // lúc bắt đầu lần gửi gần nhất
let cho_thu_lai = THU_LAI;
let can_gui_lai = false;
let dang_gui_anh = false;
let hen_anh = null;
let cho_thu_lai_anh = THU_LAI;
const bo_qua_anh = new Map(); // khoá ảnh -> mốc của bản ảnh không gửi được (ảnh hỏng, quá lớn, máy đã đủ ảnh)
const anhHong = (khoa) => bo_qua_anh.has(khoa) && bo_qua_anh.get(khoa) === phienAnh(khoa); // em chụp lại thì gửi bản mới

const LOI = {
  can_link_lop: 'Máy chưa biết vào lớp nào. Bố mẹ mở lại đúng link thầy gửi nhé.',
  thu_qua_nhieu: 'Mạng này vừa có nhiều máy vào lớp quá. Chờ một lúc rồi bấm lại nhé.',
  lop_day: 'Lớp đã đủ 40 máy nộp kết quả. Báo thầy xoá bớt máy cũ ở Sổ lớp.',
  the_sai: 'Máy cần vào lại lớp. Người lớn bấm Gửi lại ngay ở mục Dành cho bố mẹ và thầy nhé.',
  da_xoa: 'Thầy đã xoá kết quả của máy này khỏi lớp nên máy thôi nộp.',
  gui_qua_nhanh: 'Máy gửi dồn dập quá, app sẽ tự gửi lại sau ít phút.',
  chua_cau_hinh: 'Máy chủ của lớp chưa sẵn sàng. Báo thầy nhé.',
  chua_nop: 'Máy chưa nộp kết quả lần nào, app sẽ gửi tranh, ảnh sau.',
  nguon_la: 'Bản app này chưa nộp được kết quả. Mở app bằng Safari hoặc Chrome theo đường dẫn thầy gửi.',
  mang: 'Chưa kết nối được máy chủ (máy đang mất mạng?). App sẽ tự gửi lại khi có mạng.',
};
export const loiNop = (ma) => LOI[ma] || 'Máy chủ đang bận, app sẽ tự gửi lại sau ít phút.';

// Những thứ máy gửi, để nói rõ với bố mẹ ở mục bố mẹ, thầy và cạnh nút Nộp bài cho thầy.
export const CHU_CAC_THU = 'bảng tóm tắt (biệt danh, hình đại diện, số sao, số phần đã làm của từng hoạt động, số câu đúng '
  + 'ngay lần đầu, số lượt chơi, lựa chọn của em ở các hoạt động buổi 2, buổi 3, lúc nộp bài về nhà); chữ em viết trong các hoạt động và đáp án em chọn ở trò chơi; ảnh '
  + 'thu nhỏ của tranh em vẽ và ảnh em chụp (ảnh không kèm vị trí hay giờ chụp); phim 4 khung và phim ở nhà khi em bấm Lưu phim về máy, '
  + 'nếu lớp có thư mục Google Drive để thầy cất phim';

export function caiDatNop() {
  const c = lay(KHOA);
  return c && typeof c === 'object' && c.ma && c.thiet_bi && c.the ? c : null;
}

export const trangThaiNop = () => ({ ...trang_thai });

// Lúc thầy xoá kết quả của máy này (máy đã thôi nộp), hoặc null.
export const lucThayXoa = () => Number(lay(KHOA)?.da_xoa) || null;

function bao() {
  suKienNop.dispatchEvent(new Event('doi'));
}

class LoiNop extends Error {
  constructor(ma, trang_thai_http = 0) {
    super(ma);
    this.ma = ma;
    this.trang_thai_http = trang_thai_http;
  }
}

const ma_hoa = new TextEncoder();
const soByte = (chu) => ma_hoa.encode(chu).length;

// Gọi một API của máy chủ lớp. Thân (khúc phim thì gửi nguyên, còn lại là JSON) gửi dạng text/plain để trình duyệt không phải
// hỏi trước (preflight); không gửi cookie, không gửi địa chỉ trang. Quá `cho` ms chưa trả lời thì coi như mất mạng.
// roi_app: app đang bị ẩn, gửi kèm keepalive để trình duyệt gửi nốt (chỉ khi thân đủ nhỏ).
async function goi(duong, than, { roi_app = false, cho = 20000 } = {}) {
  const dung = new AbortController();
  const hen_gio = setTimeout(() => dung.abort(), cho);
  const chu = than instanceof Blob ? than : JSON.stringify(than);
  let tl;
  try {
    tl = await fetch(`${MAY_CHU}${duong}`, {
      method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: chu, signal: dung.signal,
      keepalive: roi_app && soByte(chu) < TOI_DA_KEEPALIVE,
    });
  } catch {
    throw new LoiNop('mang');
  } finally {
    clearTimeout(hen_gio);
  }
  let du_lieu = null;
  try {
    du_lieu = await tl.json();
  } catch {
    // phản hồi không phải JSON
  }
  if (!tl.ok) throw new LoiNop(du_lieu?.loi || 'loi_may_chu', tl.status);
  return du_lieu;
}

// Bảng tóm tắt gửi đi: chỉ các hoạt động em đã làm (có sao, đã làm một phần, hoặc đã chơi).
export function tomTatGui() {
  const ho_so = lay('ho_so') || {};
  const hd = [];
  let tong_hd = 0;
  for (const b of BUOI) {
    for (const x of b.hoat_dong || []) {
      tong_hd += 1;
      const td = tienDo(b.so, x);
      const m = { so: b.so, id: x.id, ten: x.ten, sao: td.sao };
      if (!x.tro_choi) Object.assign(m, { xong: td.xong, tong: td.tong });
      const da = x.tro_choi && CO_DAP_AN.has(x.id) ? docDapAn(x.id, b.so) : null;
      if (da) Object.assign(m, { dung: demDung(da.lan_dau), cau: da.lan_dau.muc.length, luot: Number(da.so_luot) || 1 });
      const nop = lucNop(b.so, x.id);
      if (nop) m.nop = nop;
      const chon = { 2: chonGon, 3: chonGonB3 }[b.so]?.(x.id) || '';
      if (chon) m.chon = chon;
      const da_choi_tui_mu = x.id === 'tui-mu' && !!lay('b1.tui-mu.trang_thai')?.chon;
      if (td.sao || (!x.tro_choi && td.xong > 0) || !!da || da_choi_tui_mu || nop || chon) hd.push(m);
    }
  }
  return {
    v: 1, biet_danh: String(ho_so.biet_danh || '').trim(), avatar: ho_so.avatar || '', phien_ban: PHIEN_BAN,
    tong_hd, sao: hd.filter((m) => m.sao).length, hd,
  };
}

function henGui(ms) {
  clearTimeout(hen);
  hen = setTimeout(() => guiNeuDoi(), Math.max(ms, Math.min(CACH_GUI, luc_gui + CACH_GUI - Date.now())));
}

// Bài vừa được lưu: chờ CHO_SAU_KHI_LUU yên rồi gửi, nhưng không để bài chờ quá CHO_TOI_DA (em gõ liên tục).
function henSauKhiLuu() {
  if (!caiDatNop()) return;
  const bay_gio = Date.now();
  if (!cho_tu) cho_tu = bay_gio;
  henGui(Math.max(0, Math.min(CHO_SAU_KHI_LUU, cho_tu + CHO_TOI_DA - bay_gio)));
}

// Gửi sau ms; nếu chưa được thì thử lại dày hơn lúc mất mạng lâu.
function guiLaiSom(ms) {
  if (!caiDatNop()) return;
  cho_thu_lai = THU_LAI_SOM;
  cho_thu_lai_anh = THU_LAI_SOM;
  henGui(ms);
}

// Em vừa chốt một lựa chọn mà cả lớp đang chờ: gửi ngay sau khi ghi xong, không chờ thêm.
export function guiSom() {
  cho_tu = Date.now() - CHO_TOI_DA;
  guiLaiSom(300);
}

// Lúc ảnh thu nhỏ của khoá đó đã gửi lên (gói chi tiết ghi lại để Sổ lớp đọc ảnh); 0 nếu bản ảnh đang có chưa gửi.
export function lucAnh(khoa) {
  const g = lay(KHOA_ANH)?.[khoa];
  return g && g.t === phienAnh(khoa) ? Number(g.luc) || 0 : 0;
}

// Gói chi tiết cần gửi: gói đã đổi so với lần gửi gần nhất, gói phải gửi lại; gói rỗng của buổi chưa từng gửi thì bỏ.
function goiCanGui() {
  const ra = [];
  for (const so of CAC_BUOI_CO_HD) {
    const goi = goiChiTiet(so, { lucAnh, lucNop });
    const chu = JSON.stringify(goi);
    const cu = da_gui_ct.get(so);
    if (!gui_lai_het.has(so) && (cu !== undefined ? cu === chu : !goi.hd.length)) continue;
    if (soByte(chu) > TOI_DA_GOI) {
      // Máy chủ không nhận gói quá lớn: bỏ qua tới khi bài đổi (thầy xem bài này trong PDF tổng kết).
      console.warn(`Gói chi tiết buổi ${so} quá lớn, không gửi`);
      da_gui_ct.set(so, chu);
      gui_lai_het.delete(so);
      continue;
    }
    ra.push({ so, goi, chu, ky: new Map(goi.hd.filter((x) => x.nop).map((x) => [x.id, kyBai(x)])) });
  }
  return ra;
}

// Thầy đã nhận mọi thứ em vừa làm: bảng tóm tắt và các gói không còn gì mới (ảnh thì gửi sau).
export const thayDaNhan = () => !!caiDatNop() && JSON.stringify(tomTatGui()) === da_gui && !goiCanGui().length;

// Gửi bảng tóm tắt và các gói chi tiết đã đổi (ep: gửi lại tất cả). Trả về true nếu máy chủ đã nhận lượt gửi này
// (hoặc không có gì mới để gửi). roi_app: app đang bị ẩn.
export async function guiNeuDoi({ ep = false, roi_app = false } = {}) {
  clearTimeout(hen);
  const c = caiDatNop();
  if (!c) return false;
  if (ep) for (const so of CAC_BUOI_CO_HD) gui_lai_het.add(so);
  if (trang_thai.dang_gui) {
    can_gui_lai = true;
    return false;
  }
  const tt = tomTatGui();
  if (!tt.biet_danh) return false; // chưa có hồ sơ: chưa có gì để thầy xem
  cho_tu = 0;
  const chu = JSON.stringify(tt);
  const cac_goi = goiCanGui();
  if (!ep && chu === da_gui && !cac_goi.length) {
    henGuiAnh(1000); // không có gì mới để nộp, nhưng có thể còn ảnh chờ gửi (app vừa hiện lại, vừa có mạng)
    return true;
  }
  // Chia lượt: lượt này lấy các gói vừa TOI_DA_LUOT (luôn có ít nhất một gói nếu còn gói chờ), còn lại gửi ở lượt sau.
  const luot = [];
  let co = soByte(chu) + 400;
  for (const g of cac_goi) {
    const n = soByte(g.chu);
    if (luot.length && co + n > TOI_DA_LUOT) break;
    luot.push(g);
    co += n;
  }
  trang_thai.dang_gui = true;
  luc_gui = Date.now();
  bao();
  try {
    const than = { ma: c.ma, thiet_bi: c.thiet_bi, the: c.the, tom_tat: tt };
    if (luot.length) than.chi_tiet = luot.map((g) => g.goi);
    const kq = await goi('/api/nop', than, { roi_app });
    da_gui = chu;
    // Gói máy chủ từ chối (ct_loi: sai dạng, quá lớn) cũng ghi là đã gửi: gửi lại y hệt cũng không được, bài đổi thì gửi lại.
    for (const g of luot) {
      da_gui_ct.set(g.so, g.chu);
      gui_lai_het.delete(g.so);
    }
    const tu_choi = new Set(Array.isArray(kq?.ct_loi) ? kq.ct_loi : []);
    if (tu_choi.size) console.warn('Máy chủ không nhận gói chi tiết của buổi', [...tu_choi].join(', '));
    await ghiNhanBai(luot.filter((g) => !tu_choi.has(g.so)), Number(kq?.luc) || Date.now());
    if (luot.length < cac_goi.length) can_gui_lai = true;
    Object.assign(trang_thai, { luc: Date.now(), loi: null, ma_loi: null });
    cho_thu_lai = THU_LAI;
    henGuiAnh(coBaiCho() ? 0 : 1000);
    return true;
  } catch (e) {
    const ma = e instanceof LoiNop ? e.ma : 'loi_may_chu';
    Object.assign(trang_thai, { loi: loiNop(ma), ma_loi: ma });
    if (ma === 'da_xoa') {
      await thoiNop(c);
    } else if (ma !== 'the_sai' && ma !== 'sai_dang') {
      // Mất mạng, máy chủ bận: thử lại sau. Thẻ hết hiệu lực, gửi sai dạng thì thử lại cũng không được.
      if (!cho_tu) cho_tu = Date.now();
      henGui(cho_thu_lai);
      cho_thu_lai = Math.min(cho_thu_lai * 2, THU_LAI);
    }
    return false;
  } finally {
    trang_thai.dang_gui = false;
    bao();
    if (can_gui_lai) {
      can_gui_lai = false;
      henGui(500);
    }
  }
}

// ----- Bài về nhà -----
// Mỗi bài đã bấm nộp ghi ở KHOA_BAI: bam (lúc bấm, giờ của máy em); nhan (lúc máy chủ nhận đủ chữ và ảnh, giờ máy chủ);
// bam_nhan (bản đã nhận thuộc lần bấm nào); ky (nội dung của bản đã nhận, để biết em có sửa thêm sau khi nộp không).

const khoaBai = (so, id) => `${so}.${id}`;

// Lúc em bấm nộp bài đó, 0 nếu chưa bấm. Hàm thường (function) vì tomTatGui ở trên cũng dùng.
function lucNop(so, id) {
  return Number(lay(KHOA_BAI)?.[khoaBai(so, id)]?.bam) || 0;
}

// Có bài đã bấm nộp mà máy chủ chưa nhận đủ: gửi ngay, không chờ như bài tự gửi; app.js chưa tải lại trang để đổi bản.
const chuaNhan = (b) => !!b.bam && b.bam_nhan !== b.bam;
export const coBaiCho = () => Object.values(lay(KHOA_BAI) || {}).some(chuaNhan);

// Nội dung một hoạt động trong gói chi tiết: chữ và mốc của từng ảnh.
const kyBai = (hd) => JSON.stringify(hd.muc.map((m) => [m.chu || '', (m.anh || []).map((a) => [a.khoa, phienAnh(a.khoa)])]));

// Máy chủ vừa nhận các gói này: bài nào đã bấm nộp và mọi ảnh đều đã gửi thì ghi giờ nhận.
async function ghiNhanBai(cac_goi, luc) {
  const bai = { ...(lay(KHOA_BAI) || {}) };
  let doi = false;
  for (const { so, goi, ky } of cac_goi) {
    for (const hd of goi.hd) {
      const k = khoaBai(so, hd.id);
      if (!hd.nop || !bai[k] || hd.muc.some((m) => m.anh?.some((a) => !a.luc))) continue;
      if (bai[k].ky === ky.get(hd.id) && bai[k].bam_nhan === hd.nop) continue; // gửi lại bản đã nhận: giữ giờ cũ
      bai[k] = { ...bai[k], bam_nhan: hd.nop, nhan: luc, ky: ky.get(hd.id) };
      doi = true;
    }
  }
  if (doi) await datIm(KHOA_BAI, bai);
}

// Trạng thái của một bài: co_bai (đã làm được gì chưa), bam, nhan, da_nhan (máy chủ đã nhận lần bấm gần nhất), khop (bản
// thầy có đúng là bản trên máy), anh_loi (có ảnh không gửi được).
export function trangThaiBai(so, id) {
  const hd = goiChiTiet(so).hd.find((x) => x.id === id);
  const b = lay(KHOA_BAI)?.[khoaBai(so, id)] || {};
  return {
    co_bai: !!hd, bam: b.bam || 0, nhan: b.nhan || 0, da_nhan: !!b.nhan && b.bam_nhan === b.bam, khop: !!hd && b.ky === kyBai(hd),
    anh_loi: !!hd && hd.muc.some((m) => m.anh?.some((a) => anhHong(a.khoa))),
  };
}

// Bố mẹ bấm Nộp bài cho thầy. Máy chưa vào lớp, thầy vừa xoá máy này, hoặc thẻ của máy hết hiệu lực thì vào lớp rồi gửi.
// Không vào được thì ném lỗi có .ma và coi như chưa bấm; mất mạng thì bài vẫn ghi là chờ gửi.
export async function nopBai(so, id) {
  const k = khoaBai(so, id);
  const ghiBam = () => datIm(KHOA_BAI, { ...lay(KHOA_BAI), [k]: { ...lay(KHOA_BAI)?.[k], bam: Date.now() } });
  const conTrongLop = () => !!caiDatNop() && trang_thai.ma_loi !== 'the_sai';
  let truoc = lay(KHOA_BAI);
  await ghiBam();
  if (conTrongLop()) {
    await guiNeuDoi();
    if (conTrongLop()) return;
    if (!caiDatNop()) truoc = undefined; // thầy đã xoá máy này: các bài nộp trước cũng không còn trên máy chủ
    await ghiBam();
  }
  try {
    await batNop();
  } catch (e) {
    if (e.ma !== 'mang') await datIm(KHOA_BAI, truoc);
    throw e;
  }
}

// Lớp ghi trong link thầy gửi (app.js đọc từ địa chỉ trang); rỗng khi link không ghi lớp.
export const lopLink = () => String(lay(KHOA_LINK) || '');
export function luuLopLink(lop) {
  if (lop !== lopLink()) datIm(KHOA_LINK, lop || undefined);
}

// ----- Phim -----
// ky: chữ ký của phim (tên em, bốn tranh, bốn câu). Em lưu lại đúng phim thầy đã nhận thì máy không gửi nữa; phim đã khác thì thầy
// nhận thêm bản mới.
const phim_dang_gui = new Map(); // loại phim -> { ky, luot } của phim em vừa lưu; đóng hộp lưu thì vẫn gửi tiếp

// Gửi phim em vừa lưu; loai: '4-khung' (phim ở lớp), 'phim-nha'. Trả về lượt gửi (gui_phim.js), hoặc null khi máy chưa vào lớp.
export function guiPhim(tep, ky, loai) {
  const c = caiDatNop();
  if (!c) return null;
  if (phim_dang_gui.get(loai)?.ky !== ky) {
    const luot = taoLuotGui({
      tep, da_xong: lay(KHOA_PHIM[loai])?.ky === ky,
      xin: () => goi('/api/phim', { ma: c.ma, thiet_bi: c.thiet_bi, the: c.the, viec: 'xin', loai, so: 2, kieu: tep.type, co: tep.size }, { cho: 60000 }),
      goi: (g, tu, khuc) => goi(`/api/phim?g=${g}&tu=${tu}`, khuc || new Blob([]), { cho: 120000 }),
    });
    phim_dang_gui.set(loai, { ky, luot });
    luot.nghe(() => { if (luot.tt === 'xong' && phim_dang_gui.get(loai)?.luot === luot) datIm(KHOA_PHIM[loai], { ky }); });
  }
  const { luot } = phim_dang_gui.get(loai);
  luot.gui();
  return luot;
}

// Phim thử thầy đã thêm cho em: { url, luc }, null khi chưa có. Máy chủ đổi url mỗi ngày; luc đổi thì là phim khác; thầy bỏ phim thì
// máy cũng quên theo. Có gì đổi thì suKienNop báo 'phim'.
export function phimThu() {
  const p = caiDatNop() && lay(KHOA_PHIM_THU);
  return p ? { url: `${MAY_CHU}${p.url}`, luc: p.luc } : null;
}
async function luuPhimThu(phim) {
  const moi = String(phim?.url).startsWith('/api/phim?') ? { url: phim.url, luc: phim.luc } : undefined;
  if (JSON.stringify(moi) === JSON.stringify(lay(KHOA_PHIM_THU))) return;
  await datIm(KHOA_PHIM_THU, moi);
  suKienNop.dispatchEvent(new Event('phim'));
}

// ----- Ảnh bối cảnh AI vẽ (buổi 3) -----
// Thầy gửi ảnh thì máy tải về một lần, để mất mạng em vẫn xem được. tin: { luc } hoặc { luc, rut: true } khi thầy rút ảnh (gửi nhầm bé, gia
// đình đổi ý). Ảnh đổi thì suKienNop báo 'anh_ai'; tải hỏng thì lần hỏi sau tải lại.
let dang_tai_anh = false;
async function luuAnhThay(c, tin) {
  if (!Number.isInteger(tin?.luc) || tin.luc === lay(KHOA_ANH_THAY)?.luc || dang_tai_anh || (khongDungAI() && !tin.rut)) return;
  dang_tai_anh = true;
  try {
    if (tin.rut) await xoaAnh(KHOA_ANH_AI);
    else {
      const { anh } = await goi('/api/anh', { ma: c.ma, thiet_bi: c.thiet_bi, the: c.the, viec: 'lay' });
      const blob = new Blob([Uint8Array.from(atob(anh), (x) => x.charCodeAt(0))], { type: 'image/jpeg' });
      if (!await datAnh(KHOA_ANH_AI, { blob, loai: 'anh' })) return;
    }
    await datIm(KHOA_ANH_THAY, { luc: tin.luc });
    suKienNop.dispatchEvent(new Event('anh_ai'));
  } catch (e) {
    console.warn('Chưa tải được ảnh bối cảnh', e);
  } finally {
    dang_tai_anh = false;
  }
}

// ----- Ảnh thu nhỏ -----

function henGuiAnh(ms) {
  clearTimeout(hen_anh);
  hen_anh = setTimeout(guiAnh, ms);
}

// Máy chủ không còn ảnh, phim nào ghi tên máy này (rút, thầy xoá, bật lại): quên những thứ đã gửi để lần sau gửi lại từ đầu.
async function quenDaGui() {
  clearTimeout(hen_anh);
  bo_qua_anh.clear();
  phim_dang_gui.clear();
  Object.assign(trang_thai, { anh_cho: 0, anh_du: false, loi_anh: null });
  await Promise.all([datIm(KHOA_ANH, undefined), ...Object.values(KHOA_PHIM).map((k) => datIm(k, undefined)), luuPhimThu(null)]);
}

// Việc tiếp theo: ảnh của bài về nhà đang chờ nộp; xoá trên máy chủ ảnh em đã xoá trên máy (không còn trong bài làm);
// rồi gửi ảnh mới hoặc vừa sửa.
function viecAnh() {
  const co = new Set();
  for (const so of CAC_BUOI_CO_HD) {
    for (const hd of goiChiTiet(so).hd) for (const m of hd.muc) for (const a of m.anh || []) co.add(a.khoa);
  }
  const da = lay(KHOA_ANH) || {};
  const xoa = Object.keys(da).filter((k) => !co.has(k));
  const gui = [...co].filter((k) => !anhHong(k) && da[k]?.t !== phienAnh(k));
  const bai_cho = Object.entries(lay(KHOA_BAI) || {}).filter(([, b]) => chuaNhan(b)).map(([k]) => `b${k}.`);
  const cua_bai = gui.find((k) => bai_cho.some((b) => k.startsWith(b)));
  return { khoa: cua_bai || xoa[0] || gui[0] || null, xoa: !cua_bai && xoa.length > 0, so_cho: gui.length };
}

async function guiMotAnh(c, khoa) {
  const t = phienAnh(khoa);
  const ban_ghi = await layAnh(khoa);
  const du_lieu = ban_ghi?.blob ? await anhNho(ban_ghi.blob, khoa) : null;
  if (!du_lieu) throw new LoiNop('sai_dang'); // ảnh hỏng hoặc quá lớn: bỏ qua bản này
  if (phienAnh(khoa) !== t) return; // em vừa sửa tranh trong lúc thu nhỏ: vòng sau gửi bản mới
  const kq = await goi('/api/anh', { ma: c.ma, thiet_bi: c.thiet_bi, the: c.the, khoa, t, anh: du_lieu });
  await datIm(KHOA_ANH, { ...(lay(KHOA_ANH) || {}), [khoa]: { t, luc: kq?.bi_xoa ? 1 : Number(kq?.luc) || 1 } });
  // Gửi lại gói chi tiết có lúc gửi ảnh mới.
  if (coBaiCho()) henGui(200);
  else henSauKhiLuu();
}

async function xoaAnhDaGui(c, khoa) {
  if (Number(lay(KHOA_ANH)?.[khoa]?.luc) > 1) {
    await goi('/api/anh', { ma: c.ma, thiet_bi: c.thiet_bi, the: c.the, khoa, xoa: true });
  }
  const da = { ...(lay(KHOA_ANH) || {}) };
  delete da[khoa];
  await datIm(KHOA_ANH, da);
}

// Gửi lần lượt các ảnh còn chờ, mỗi lần một ảnh. Mất mạng, máy chủ bận thì thử lại như gửi kết quả; máy chưa nộp kết quả
// hoặc thầy đã xoá thì để lần nộp kết quả kế tiếp xử lý rồi gửi tiếp.
async function guiAnh() {
  clearTimeout(hen_anh);
  if (dang_gui_anh) return;
  dang_gui_anh = true;
  let cho = 0;
  try {
    for (;;) {
      const c = caiDatNop();
      if (!c || document.visibilityState !== 'visible') break;
      const viec = viecAnh();
      if (viec.so_cho !== trang_thai.anh_cho) {
        trang_thai.anh_cho = viec.so_cho;
        bao();
      }
      if (!viec.khoa) break;
      try {
        await (viec.xoa ? xoaAnhDaGui(c, viec.khoa) : guiMotAnh(c, viec.khoa));
        cho_thu_lai_anh = THU_LAI;
        if (trang_thai.loi_anh) {
          trang_thai.loi_anh = null;
          bao();
        }
      } catch (e) {
        const ma = e instanceof LoiNop ? e.ma : 'loi_may_chu';
        if (['sai_dang', 'qua_lon', 'qua_nhieu_anh'].includes(ma)) {
          bo_qua_anh.set(viec.khoa, phienAnh(viec.khoa));
          if (ma === 'qua_nhieu_anh') trang_thai.anh_du = true;
          bao();
          continue;
        }
        if (['chua_nop', 'da_xoa', 'the_sai'].includes(ma)) {
          henGui(1000);
        } else {
          cho = cho_thu_lai_anh;
          cho_thu_lai_anh = Math.min(cho_thu_lai_anh * 2, THU_LAI_ANH);
          trang_thai.loi_anh = loiNop(ma);
          bao();
        }
        break;
      }
      await new Promise((ok) => { setTimeout(ok, NGHI_GIUA_ANH); });
    }
  } finally {
    dang_gui_anh = false;
    if (cho) henGuiAnh(cho);
  }
}

function maMayMoi() {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

// Thầy đã xoá kết quả của máy này (hoặc của cả lớp): bỏ thẻ để máy thôi nộp, giữ mã máy để vào lại lớp thì vẫn là bé này.
// Ảnh trên máy chủ cũng đã xoá.
async function thoiNop(c) {
  Object.assign(trang_thai, { loi: loiNop('da_xoa'), ma_loi: 'da_xoa' });
  da_gui = '';
  da_gui_ct.clear();
  await quenDaGui();
  await datIm(KHOA_BAI, undefined); // bài đã nộp cũng không còn trên máy chủ
  try {
    await datNgay(KHOA, { ma: c.ma, ten_lop: c.ten_lop, thiet_bi: c.thiet_bi, da_xoa: Date.now() });
  } catch {
    // ghi hỏng (bộ nhớ đầy): trong lần mở app này máy vẫn thôi nộp vì thẻ đã bỏ khỏi bộ nhớ tạm
  }
  bao();
}

// Lưu các buổi (mo), các hoạt động (den) thầy đang mở, góp ý của AI thầy gửi về máy (goi_y), lời của thầy về đoàn tàu (duyet) theo
// câu trả lời của máy chủ. Trả về mo, hoặc null khi không có. Lời mới của thầy về đoàn tàu thì suKienNop báo 'duyet'.
async function luuTheoThay(kq) {
  const mo = Array.isArray(kq?.mo) && kq.mo.every(Number.isInteger) ? kq.mo : null;
  const den = kq?.den && Object.values(kq.den).every(Number.isInteger) ? kq.den : null;
  const goi_y = Number.isInteger(kq?.goi_y?.luc) && Array.isArray(kq.goi_y.dong) ? kq.goi_y : null;
  const duyet = Number.isInteger(kq?.duyet?.luc) ? kq.duyet : null;
  for (const [khoa, v] of [[KHOA_BUOI_THAY, mo], [KHOA_DEN_THAY, den], [KHOA_GOI_Y, goi_y], [KHOA_DUYET, duyet]]) {
    if (!v || JSON.stringify(v) === JSON.stringify(lay(khoa))) continue;
    await datIm(khoa, v);
    if (khoa === KHOA_DUYET) suKienNop.dispatchEvent(new Event('duyet'));
  }
  return mo;
}

// Hỏi máy chủ các buổi, các hoạt động thầy đang mở, phim thử, ảnh bối cảnh, lời duyệt tàu của em (mo_buoi.js gọi). Trả về mảng số buổi, hoặc null nếu chưa hỏi được: máy
// chưa vào lớp, mất mạng, máy chủ bận; thầy đã xoá máy này thì máy thôi nộp như khi nộp kết quả.
export async function hoiBuoiMo() {
  const c = caiDatNop();
  if (!c) return null;
  try {
    const kq = await goi('/api/hoi-buoi', { ma: c.ma, thiet_bi: c.thiet_bi, the: c.the });
    await luuPhimThu(kq.phim);
    luuAnhThay(c, kq.anh_ai);
    return await luuTheoThay(kq);
  } catch (e) {
    if (e instanceof LoiNop && e.ma === 'da_xoa' && caiDatNop()) await thoiNop(c);
    return null;
  }
}

// Vào lớp: nhận thẻ của máy, lưu thẻ (và các buổi, các hoạt động thầy đang mở), gửi ngay bảng tóm tắt (cả các bài đã làm từ
// trước). lop: lớp ghi trong link; không có thì theo link đã mở trước đó, rồi tới lớp máy từng vào. Máy đang ở đúng lớp này
// rồi (em bấm lại link vào lớp) thì ảnh đã gửi còn trên máy chủ, không gửi lại.
// Không vào được thì ném lỗi có lời báo và .ma ('mang' là mất mạng).
export async function batNop(lop = '') {
  const cua_lop = lop || lopLink() || lay(KHOA)?.ma || '';
  const thiet_bi = lay(KHOA)?.thiet_bi || maMayMoi();
  let kq;
  try {
    kq = await goi('/api/dang-ky', { thiet_bi, [/^\d{6}$/.test(cua_lop) ? 'ma_lop' : 'lop']: cua_lop });
  } catch (e) {
    const ma = e instanceof LoiNop ? e.ma : 'loi_may_chu';
    throw Object.assign(new Error(loiNop(ma)), { ma });
  }
  await luuTheoThay(kq);
  if (kq.da_co && caiDatNop()?.the === kq.the) return guiNeuDoi({ ep: true });
  await datNgay(KHOA, { ma: kq.ma, ten_lop: kq.ten_lop, thiet_bi, the: kq.the, luc_bat: Date.now() });
  await datIm(KHOA_LINK, undefined);
  // Máy vừa vào lớp: bài đã bấm nộp phải gửi lại từ đầu mới tính là đã nhận.
  await datIm(KHOA_BAI, Object.fromEntries(Object.entries(lay(KHOA_BAI) || {}).map(([k, b]) => [k, { bam: b.bam }])));
  da_gui = '';
  da_gui_ct.clear();
  await quenDaGui();
  Object.assign(trang_thai, { luc: null, loi: null, ma_loi: null });
  bao();
  return guiNeuDoi({ ep: true });
}

// Nút Gửi lại ngay ở mục bố mẹ, thầy. Thẻ của máy hết hiệu lực thì vào lại lớp rồi gửi. Trả về true nếu gửi được.
export const guiLaiNgay = () => (trang_thai.ma_loi === 'the_sai' ? batNop().catch(() => false) : guiNeuDoi({ ep: true }));

// Tắt: rút kết quả của máy này khỏi lớp (nếu có mạng), rồi xoá thẻ trên máy.
// Trả về true nếu đã rút được; false nếu chỉ tắt trên máy (mất mạng): thầy xoá ở Sổ lớp.
export async function tatNop() {
  const c = caiDatNop();
  clearTimeout(hen);
  let da_rut = !c;
  if (c) {
    try {
      await goi('/api/rut', { ma: c.ma, thiet_bi: c.thiet_bi, the: c.the });
      da_rut = true;
    } catch {
      da_rut = false;
    }
  }
  await datNgay(KHOA, undefined);
  da_gui = '';
  da_gui_ct.clear();
  gui_lai_het.clear();
  await quenDaGui();
  await datIm(KHOA_BAI, undefined);
  cho_tu = 0;
  Object.assign(trang_thai, { luc: null, loi: null, ma_loi: null });
  bao();
  return da_rut;
}

// Gọi một lần lúc mở app (sau khi nạp xong bài làm).
export function khoiDongNop() {
  suKien.addEventListener('da-luu', henSauKhiLuu);
  suKien.addEventListener('tab-khac-doi', henSauKhiLuu);
  addEventListener('online', () => guiLaiSom(1000));
  // Rời một hoạt động (đổi địa chỉ #): bài vừa làm gửi sớm.
  addEventListener('hashchange', () => {
    if (cho_tu && caiDatNop()) henGui(CHO_KHI_ROI);
  });
  // Hiện lại (mở lại tab, bật lại màn hình, quay lại trang): gửi nếu bài đã đổi hoặc lần trước gửi hỏng.
  // Bị ẩn (về màn hình chính, tắt màn hình, đóng tab): bài còn chờ thì gửi ngay.
  const khiDoiHien = () => {
    if (document.visibilityState === 'visible') guiLaiSom(1000);
    else if (cho_tu && caiDatNop()) guiNeuDoi({ roi_app: true });
  };
  document.addEventListener('visibilitychange', khiDoiHien);
  addEventListener('pageshow', (e) => {
    if (e.persisted) khiDoiHien();
  });
  addEventListener('pagehide', () => {
    if (cho_tu && caiDatNop()) guiNeuDoi({ roi_app: true });
  });
  if (caiDatNop()) setTimeout(() => guiNeuDoi({ ep: true }), 2000);
}
