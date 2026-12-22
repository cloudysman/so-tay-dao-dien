// Nộp kết quả cho thầy: chỉ chạy khi người lớn bật ở mục bố mẹ, thầy (gõ mã lớp 6 số thầy đọc cho).
// Gửi lên máy chủ của lớp (MAY_CHU) để thầy chiếu Bảng vinh danh và xem Sổ lớp:
//   bảng tóm tắt: biệt danh, hình đại diện, phiên bản app, và với mỗi hoạt động em đã làm: buổi, mã, tên, sao,
//   số phần đã làm, số câu (thẻ) đúng ngay lần đầu, số lượt chơi;
//   chi tiết bài làm của từng buổi (chi_tiet.js): chữ em viết, đáp án em chọn ở trò chơi, các tranh, ảnh có trên máy;
//   ảnh thu nhỏ của từng tranh, ảnh (anh_nho.js: JPEG cạnh dài tối đa 720 px, không còn EXIF), gửi riêng từng ảnh.
// Không gửi họ tên thật. Đây là tệp duy nhất của app được gọi mạng ra ngoài, và chỉ tới MAY_CHU (cong_cu/kiem_tra.py kiểm).
//
// Cách gửi: mỗi lần bài làm được lưu thì chờ 3 giây yên rồi tính lại bảng tóm tắt và gói chi tiết của từng buổi; em gõ
// liên tục thì cứ tối đa 20 giây gửi một lần; rời một hoạt động thì gửi sau 1 giây; app bị ẩn thì gửi ngay. Chỉ gửi phần
// khác lần gửi được gần nhất (gói của buổi chưa đổi thì không gửi lại); một lượt gửi tối đa khoảng 72 KB, còn thì gửi
// tiếp ngay sau. Phần mới ghi đè phần cũ trên máy chủ. Mở app thì gửi lại tất cả một lần. Mất mạng thì thử lại sau
// 15 giây, 30 giây... tối đa 5 phút một lần; có mạng trở lại hoặc app hiện lại trên màn hình thì xem lại ngay (iPad tắt
// màn hình có thể làm lỡ hẹn giờ và sự kiện có mạng). Thầy xoá kết quả của máy này (hoặc của cả lớp) thì máy thôi nộp,
// mục bố mẹ, thầy báo cho người lớn; muốn nộp lại thì gõ lại mã lớp.
//
// Ảnh thu nhỏ: sau mỗi lần nộp được, máy gửi lần lượt từng ảnh mới hoặc vừa sửa (so mốc của ảnh, db.js phienAnh) và
// xoá trên máy chủ ảnh em đã xoá; chỉ khi app đang hiện trên màn hình. Ảnh gửi được thì gói chi tiết ghi lúc gửi (luc)
// để Sổ lớp biết mà đọc ảnh; luc 0: ảnh chưa gửi; luc 1: thầy đã xoá bản ảnh này (máy không gửi lại bản đó).
//
// Buổi thầy mở: lúc bật, máy chủ trả kèm các buổi thầy đang mở; sau đó mo_buoi.js hỏi lại (hoiBuoiMo, chỉ gửi thẻ của
// máy) khi em ở trang chủ hoặc màn "buổi chưa mở". Câu trả lời lưu ở KHOA_BUOI_THAY.
import { BUOI, PHIEN_BAN } from './content.js';
import { lay, datNgay, datIm, suKien, layAnh, phienAnh } from './db.js';
import { tienDo } from './tien_do.js';
import { docDapAn, demDung } from './ket_qua.js';
import { goiChiTiet, CAC_BUOI_CO_HD } from './chi_tiet.js';
import { anhNho } from './anh_nho.js';

// Địa chỉ của app và máy chủ của lớp (cùng một nơi trên Vercel).
export const DIA_CHI_APP = 'https://so-tay-dao-dien.vercel.app';
// App mở ở địa chỉ cũ (GitHub Pages) thì gửi sang DIA_CHI_APP; chạy thử bằng serve.py (cổng 8765) thì gửi tới máy chủ
// thử may_chu_lop/thu/may_chu_thu.mjs (cổng 8788); còn lại (Vercel, máy chủ thử phục vụ cả app) gửi về chính nơi mở app.
export const DIA_CHI_CU = location.hostname.endsWith('.github.io');
const DANG_THU = ['localhost', '127.0.0.1'].includes(location.hostname) && location.port === '8765';
export const MAY_CHU = DANG_THU ? 'http://localhost:8788' : DIA_CHI_CU ? DIA_CHI_APP : '';
const KHOA = 'nop.cai_dat'; // { ma, ten_lop, thiet_bi, the, luc_bat }; thầy đã xoá: { ma, ten_lop, thiet_bi, da_xoa }
const KHOA_ANH = 'nop.anh'; // ảnh thu nhỏ đã gửi: { [khoá ảnh]: { t, luc } } (t: mốc của bản đã gửi)
export const KHOA_BUOI_THAY = 'mo_buoi.thay'; // các buổi thầy mở, theo lần gần nhất máy chủ trả lời: [1, 2]
const CO_DAP_AN = new Set(['do-vui', 'tang-nao', 'ai-lam']);
const CHO_SAU_KHI_LUU = 3000;
const CHO_TOI_DA = 20000;
const CHO_KHI_ROI = 1000;
const CHO_LAU_NHAT = 5 * 60 * 1000;
const TOI_DA_LUOT = 72 * 1024; // byte của thân một lượt gửi (máy chủ nhận tối đa 96 KB)
const TOI_DA_GOI = 24 * 1024; // byte của một gói chi tiết (máy chủ nhận tối đa 24 KB)
const TOI_DA_KEEPALIVE = 55000; // byte; gửi lúc app bị ẩn (keepalive) trình duyệt chỉ cho tối đa 64 KiB
const NGHI_GIUA_ANH = 300; // ms nghỉ giữa hai ảnh, để máy không giật khi em đang vẽ

// Trạng thái gửi trong lần mở app này, để mục bố mẹ, thầy hiện cho người lớn xem.
//   dang_gui; luc: lần gửi được gần nhất; loi: lời báo lần gửi hỏng gần nhất (null nếu lần cuối gửi được);
//   anh_cho: số tranh, ảnh chờ gửi; anh_du: máy đã gửi đủ số ảnh tối đa, ảnh mới không gửi thêm.
const trang_thai = { dang_gui: false, luc: null, loi: null, anh_cho: 0, anh_du: false };
export const suKienNop = new EventTarget();
let da_gui = ''; // bảng tóm tắt đã gửi được gần nhất (dạng JSON), để không gửi lại bảng y hệt
const da_gui_ct = new Map(); // số buổi -> gói chi tiết (JSON) đã gửi gần nhất (máy chủ nhận, hoặc từ chối vì sai dạng)
const gui_lai_het = new Set(); // các buổi phải gửi lại dù gói không đổi (mở app, Gửi lại ngay, vừa bật)
let cho_tu = 0; // lúc bài được lưu mà chưa gửi (0: không có bài chờ gửi)
let hen = null;
let cho_thu_lai = 15000;
let can_gui_lai = false;
let dang_gui_anh = false;
let hen_anh = null;
let cho_thu_lai_anh = 15000;
const bo_qua_anh = new Set(); // khoá ảnh không gửi được trong lần mở app này (ảnh hỏng, quá lớn, máy đã đủ ảnh)

const LOI = {
  sai_ma_lop: 'Mã lớp chưa đúng. Hỏi lại thầy mã lớp 6 số nhé.',
  thu_qua_nhieu: 'Gõ sai nhiều lần quá. Chờ 15 phút rồi thử lại.',
  lop_day: 'Lớp đã đủ 40 máy nộp kết quả. Báo thầy xoá bớt máy cũ ở Sổ lớp.',
  the_sai: 'Mã lớp đã đổi. Người lớn tắt rồi bật lại mục này với mã lớp mới.',
  da_xoa: 'Thầy đã xoá kết quả của máy này khỏi lớp nên máy thôi nộp.',
  gui_qua_nhanh: 'Máy gửi dồn dập quá, app sẽ tự gửi lại sau ít phút.',
  chua_cau_hinh: 'Máy chủ của lớp chưa sẵn sàng. Báo thầy nhé.',
  chua_nop: 'Máy chưa nộp kết quả lần nào, app sẽ gửi tranh, ảnh sau.',
  nguon_la: 'Bản app này chưa nộp được kết quả. Mở app bằng Safari hoặc Chrome theo đường dẫn thầy gửi.',
  mang: 'Chưa kết nối được máy chủ (máy đang mất mạng?). App sẽ tự gửi lại khi có mạng.',
};
export const loiNop = (ma) => LOI[ma] || 'Máy chủ đang bận, app sẽ tự gửi lại sau ít phút.';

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

// Gọi một API của máy chủ lớp. Thân gửi dạng text/plain để trình duyệt không phải hỏi trước (preflight);
// không gửi cookie, không gửi địa chỉ trang. Quá 20 giây chưa trả lời thì coi như mất mạng.
// roi_app: app đang bị ẩn, gửi kèm keepalive để trình duyệt gửi nốt (chỉ khi thân đủ nhỏ).
async function goi(duong, than, { roi_app = false } = {}) {
  const dung = new AbortController();
  const hen_gio = setTimeout(() => dung.abort(), 20000);
  const chu = JSON.stringify(than);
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
      const da = x.tro_choi && CO_DAP_AN.has(x.id) ? docDapAn(x.id) : null;
      if (da) Object.assign(m, { dung: demDung(da.lan_dau), cau: da.lan_dau.muc.length, luot: Number(da.so_luot) || 1 });
      const da_choi_tui_mu = x.id === 'tui-mu' && !!lay('b1.tui-mu.trang_thai')?.chon;
      if (td.sao || (!x.tro_choi && td.xong > 0) || !!da || da_choi_tui_mu) hd.push(m);
    }
  }
  return {
    v: 1, biet_danh: String(ho_so.biet_danh || '').trim(), avatar: ho_so.avatar || '', phien_ban: PHIEN_BAN,
    tong_hd, sao: hd.filter((m) => m.sao).length, hd,
  };
}

function henGui(ms) {
  clearTimeout(hen);
  hen = setTimeout(() => guiNeuDoi(), ms);
}

// Bài vừa được lưu: chờ CHO_SAU_KHI_LUU yên rồi gửi, nhưng không để bài chờ quá CHO_TOI_DA (em gõ liên tục).
function henSauKhiLuu() {
  if (!caiDatNop()) return;
  const bay_gio = Date.now();
  if (!cho_tu) cho_tu = bay_gio;
  henGui(Math.max(0, Math.min(CHO_SAU_KHI_LUU, cho_tu + CHO_TOI_DA - bay_gio)));
}

// Lúc ảnh thu nhỏ của khoá đó đã gửi lên (gói chi tiết ghi lại để Sổ lớp đọc ảnh); 0 nếu bản ảnh đang có chưa gửi.
function lucAnh(khoa) {
  const g = lay(KHOA_ANH)?.[khoa];
  return g && g.t === phienAnh(khoa) ? Number(g.luc) || 0 : 0;
}

// Gói chi tiết cần gửi: gói đã đổi so với lần gửi gần nhất, gói phải gửi lại; gói rỗng của buổi chưa từng gửi thì bỏ.
function goiCanGui() {
  const ra = [];
  for (const so of CAC_BUOI_CO_HD) {
    const goi = goiChiTiet(so, { lucAnh });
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
    ra.push({ so, goi, chu });
  }
  return ra;
}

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
    if (Array.isArray(kq?.ct_loi) && kq.ct_loi.length) console.warn('Máy chủ không nhận gói chi tiết của buổi', kq.ct_loi.join(', '));
    if (luot.length < cac_goi.length) can_gui_lai = true;
    Object.assign(trang_thai, { luc: Date.now(), loi: null });
    cho_thu_lai = 15000;
    henGuiAnh(1000);
    return true;
  } catch (e) {
    const ma = e instanceof LoiNop ? e.ma : 'loi_may_chu';
    trang_thai.loi = loiNop(ma);
    if (ma === 'da_xoa') {
      await thoiNop(c);
    } else if (ma !== 'the_sai' && ma !== 'sai_dang') {
      // Mất mạng, máy chủ bận: thử lại sau. Thẻ sai (mã lớp đã đổi), gửi sai dạng thì thử lại cũng không được.
      if (!cho_tu) cho_tu = Date.now();
      henGui(cho_thu_lai);
      cho_thu_lai = Math.min(cho_thu_lai * 2, CHO_LAU_NHAT);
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

// ----- Ảnh thu nhỏ -----

function henGuiAnh(ms) {
  clearTimeout(hen_anh);
  hen_anh = setTimeout(guiAnh, ms);
}

// Máy chủ không còn ảnh nào của máy này (rút, thầy xoá, bật lại): quên các ảnh đã gửi để lần sau gửi lại từ đầu.
async function quenAnhDaGui() {
  clearTimeout(hen_anh);
  bo_qua_anh.clear();
  Object.assign(trang_thai, { anh_cho: 0, anh_du: false });
  await datIm(KHOA_ANH, undefined);
}

// Việc tiếp theo: xoá trên máy chủ ảnh em đã xoá trên máy (không còn trong bài làm), rồi gửi ảnh mới hoặc vừa sửa.
function viecAnh() {
  const co = new Set();
  for (const so of CAC_BUOI_CO_HD) {
    for (const hd of goiChiTiet(so).hd) for (const m of hd.muc) for (const a of m.anh || []) co.add(a.khoa);
  }
  const da = lay(KHOA_ANH) || {};
  const xoa = Object.keys(da).filter((k) => !co.has(k));
  const gui = [...co].filter((k) => !bo_qua_anh.has(k) && da[k]?.t !== phienAnh(k));
  return { khoa: xoa[0] || gui[0] || null, xoa: xoa.length > 0, so_cho: gui.length };
}

async function guiMotAnh(c, khoa) {
  const t = phienAnh(khoa);
  const ban_ghi = await layAnh(khoa);
  const du_lieu = ban_ghi?.blob ? await anhNho(ban_ghi.blob) : null;
  if (!du_lieu) throw new LoiNop('sai_dang'); // ảnh hỏng hoặc quá lớn: bỏ qua trong lần mở app này
  if (phienAnh(khoa) !== t) return; // em vừa sửa tranh trong lúc thu nhỏ: vòng sau gửi bản mới
  const kq = await goi('/api/anh', { ma: c.ma, thiet_bi: c.thiet_bi, the: c.the, khoa, t, anh: du_lieu });
  await datIm(KHOA_ANH, { ...(lay(KHOA_ANH) || {}), [khoa]: { t, luc: kq?.bi_xoa ? 1 : Number(kq?.luc) || 1 } });
  henSauKhiLuu(); // gửi lại gói chi tiết có lúc gửi ảnh mới
}

async function xoaAnhDaGui(c, khoa) {
  if (Number(lay(KHOA_ANH)?.[khoa]?.luc) > 1) {
    await goi('/api/anh', { ma: c.ma, thiet_bi: c.thiet_bi, the: c.the, khoa, xoa: true });
  }
  const da = { ...(lay(KHOA_ANH) || {}) };
  delete da[khoa];
  await datIm(KHOA_ANH, da);
}

// Gửi lần lượt các ảnh còn chờ, mỗi lần một ảnh. Mất mạng, máy chủ bận thì thử lại sau 15 giây, 30 giây... tối đa
// 5 phút; máy chưa nộp kết quả hoặc thầy đã xoá thì để lần nộp kết quả kế tiếp xử lý rồi gửi tiếp.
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
        cho_thu_lai_anh = 15000;
      } catch (e) {
        const ma = e instanceof LoiNop ? e.ma : 'loi_may_chu';
        if (['sai_dang', 'qua_lon', 'qua_nhieu_anh'].includes(ma)) {
          bo_qua_anh.add(viec.khoa);
          if (ma === 'qua_nhieu_anh' && !trang_thai.anh_du) {
            trang_thai.anh_du = true;
            bao();
          }
          continue;
        }
        if (['chua_nop', 'da_xoa', 'the_sai'].includes(ma)) {
          henGui(1000);
        } else {
          cho = cho_thu_lai_anh;
          cho_thu_lai_anh = Math.min(cho_thu_lai_anh * 2, CHO_LAU_NHAT);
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

// Thầy đã xoá kết quả của máy này (hoặc của cả lớp): bỏ thẻ để máy thôi nộp, giữ mã máy để gõ lại mã lớp thì vẫn là
// bé này. Ảnh trên máy chủ cũng đã xoá.
async function thoiNop(c) {
  trang_thai.loi = loiNop('da_xoa');
  da_gui = '';
  da_gui_ct.clear();
  await quenAnhDaGui();
  try {
    await datNgay(KHOA, { ma: c.ma, ten_lop: c.ten_lop, thiet_bi: c.thiet_bi, da_xoa: Date.now() });
  } catch {
    // ghi hỏng (bộ nhớ đầy): trong lần mở app này máy vẫn thôi nộp vì thẻ đã bỏ khỏi bộ nhớ tạm
  }
  bao();
}

const dsBuoi = (v) => (Array.isArray(v) && v.every((x) => Number.isInteger(x)) ? v : null);

// Hỏi máy chủ các buổi thầy đang mở (mo_buoi.js gọi). Trả về mảng số buổi (đã lưu ở KHOA_BUOI_THAY), hoặc null nếu
// chưa hỏi được: máy chưa bật nộp, mất mạng, máy chủ bận; thầy đã xoá máy này thì máy thôi nộp như khi nộp kết quả.
export async function hoiBuoiMo() {
  const c = caiDatNop();
  if (!c) return null;
  let mo;
  try {
    mo = dsBuoi((await goi('/api/hoi-buoi', { ma: c.ma, thiet_bi: c.thiet_bi, the: c.the }))?.mo);
  } catch (e) {
    if (e instanceof LoiNop && e.ma === 'da_xoa' && caiDatNop()) await thoiNop(c);
    return null;
  }
  if (mo && JSON.stringify(mo) !== JSON.stringify(lay(KHOA_BUOI_THAY))) await datIm(KHOA_BUOI_THAY, mo);
  return mo;
}

// Bật: gửi mã lớp để nhận thẻ của máy, lưu thẻ (và các buổi thầy đang mở), gửi ngay bảng tóm tắt (cả các bài đã làm
// từ trước).
export async function batNop(ma_lop) {
  const so = String(ma_lop).replace(/[^0-9]/g, '');
  if (so.length !== 6) throw new Error('Mã lớp gồm 6 chữ số.');
  const thiet_bi = lay(KHOA)?.thiet_bi || maMayMoi();
  let kq;
  try {
    kq = await goi('/api/dang-ky', { ma_lop: so, thiet_bi });
  } catch (e) {
    throw new Error(loiNop(e instanceof LoiNop ? e.ma : ''));
  }
  if (dsBuoi(kq.mo)) await datIm(KHOA_BUOI_THAY, kq.mo);
  await datNgay(KHOA, { ma: kq.ma, ten_lop: kq.ten_lop, thiet_bi, the: kq.the, luc_bat: Date.now() });
  da_gui = '';
  da_gui_ct.clear();
  await quenAnhDaGui();
  Object.assign(trang_thai, { luc: null, loi: null });
  bao();
  return guiNeuDoi({ ep: true });
}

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
  await quenAnhDaGui();
  cho_tu = 0;
  Object.assign(trang_thai, { luc: null, loi: null });
  bao();
  return da_rut;
}

// Gọi một lần lúc mở app (sau khi nạp xong bài làm).
export function khoiDongNop() {
  suKien.addEventListener('da-luu', henSauKhiLuu);
  suKien.addEventListener('tab-khac-doi', henSauKhiLuu);
  addEventListener('online', () => {
    if (caiDatNop()) henGui(1000);
  });
  // Rời một hoạt động (đổi địa chỉ #): bài vừa làm gửi sớm.
  addEventListener('hashchange', () => {
    if (cho_tu && caiDatNop()) henGui(CHO_KHI_ROI);
  });
  // Hiện lại (mở lại tab, bật lại màn hình, quay lại trang): gửi nếu bài đã đổi hoặc lần trước gửi hỏng.
  // Bị ẩn (về màn hình chính, tắt màn hình, đóng tab): bài còn chờ thì gửi ngay.
  const khiDoiHien = () => {
    if (!caiDatNop()) return;
    if (document.visibilityState === 'visible') henGui(1000);
    else if (cho_tu) guiNeuDoi({ roi_app: true });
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
