// Nộp kết quả cho thầy: chỉ chạy khi người lớn bật ở mục bố mẹ, thầy (gõ mã lớp 6 số thầy đọc cho).
// Gửi bảng tóm tắt lên máy chủ của lớp (MAY_CHU) để thầy chiếu Bảng vinh danh và xem Sổ lớp: biệt danh, hình đại diện,
// phiên bản app, và với mỗi hoạt động em đã làm: buổi, mã, tên, sao, số phần đã làm, số câu (thẻ) đúng ngay lần đầu,
// số lượt chơi. Không gửi chữ em viết, tranh vẽ, ảnh chụp hay họ tên thật.
// Đây là tệp duy nhất của app được gọi mạng ra ngoài, và chỉ tới MAY_CHU (cong_cu/kiem_tra.py kiểm).
//
// Cách gửi: mỗi lần bài làm được lưu thì 3 giây sau tính lại bảng tóm tắt; bảng khác lần gửi trước thì gửi bảng mới
// (bảng mới ghi đè bảng cũ trên máy chủ). Mở app thì gửi một lần. Mất mạng thì thử lại sau 15 giây, 30 giây... tối đa
// 5 phút một lần; có mạng trở lại hoặc app hiện lại trên màn hình thì xem lại ngay (iPad tắt màn hình có thể làm lỡ
// hẹn giờ và sự kiện có mạng). Thầy xoá kết quả của máy này (hoặc của cả lớp) thì máy thôi nộp, mục bố mẹ, thầy
// báo cho người lớn; muốn nộp lại thì gõ lại mã lớp.
import { BUOI, PHIEN_BAN } from './content.js';
import { lay, datNgay, suKien } from './db.js';
import { tienDo } from './tien_do.js';
import { docDapAn, demDung } from './ket_qua.js';

// Chạy thử bằng serve.py (localhost:8765) thì gửi tới máy chủ thử may_chu_lop/thu/may_chu_thu.mjs (cổng 8788).
const DANG_THU = ['localhost', '127.0.0.1'].includes(location.hostname) && location.port === '8765';
export const MAY_CHU = DANG_THU ? 'http://localhost:8788' : 'https://so-tay-dao-dien.vercel.app';
const KHOA = 'nop.cai_dat'; // { ma, ten_lop, thiet_bi, the, luc_bat }; thầy đã xoá: { ma, ten_lop, thiet_bi, da_xoa }
const CO_DAP_AN = new Set(['do-vui', 'tang-nao', 'ai-lam']);
const CHO_SAU_KHI_LUU = 3000;
const CHO_LAU_NHAT = 5 * 60 * 1000;

// Trạng thái gửi trong lần mở app này, để mục bố mẹ, thầy hiện cho người lớn xem.
//   dang_gui; luc: lần gửi được gần nhất; loi: lời báo lần gửi hỏng gần nhất (null nếu lần cuối gửi được).
const trang_thai = { dang_gui: false, luc: null, loi: null };
export const suKienNop = new EventTarget();
let da_gui = ''; // bảng tóm tắt đã gửi được gần nhất (dạng JSON), để không gửi lại bảng y hệt
let hen = null;
let cho_thu_lai = 15000;
let can_gui_lai = false;

const LOI = {
  sai_ma_lop: 'Mã lớp chưa đúng. Hỏi lại thầy mã lớp 6 số nhé.',
  thu_qua_nhieu: 'Gõ sai nhiều lần quá. Chờ 15 phút rồi thử lại.',
  lop_day: 'Lớp đã đủ 40 máy nộp kết quả. Báo thầy xoá bớt máy cũ ở Sổ lớp.',
  the_sai: 'Mã lớp đã đổi. Người lớn tắt rồi bật lại mục này với mã lớp mới.',
  da_xoa: 'Thầy đã xoá kết quả của máy này khỏi lớp nên máy thôi nộp.',
  gui_qua_nhanh: 'Máy gửi dồn dập quá, app sẽ tự gửi lại sau ít phút.',
  chua_cau_hinh: 'Máy chủ của lớp chưa sẵn sàng. Báo thầy nhé.',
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

// Gọi một API của máy chủ lớp. Thân gửi dạng text/plain để trình duyệt không phải hỏi trước (preflight);
// không gửi cookie, không gửi địa chỉ trang. Quá 10 giây chưa trả lời thì coi như mất mạng.
async function goi(duong, than) {
  const dung = new AbortController();
  const hen_gio = setTimeout(() => dung.abort(), 10000);
  let tl;
  try {
    tl = await fetch(`${MAY_CHU}${duong}`, {
      method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(than), signal: dung.signal,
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

// Gửi nếu bảng tóm tắt khác lần gửi được gần nhất (ep: gửi cả khi y hệt). Trả về true nếu bảng trên máy chủ đã mới nhất.
export async function guiNeuDoi({ ep = false } = {}) {
  clearTimeout(hen);
  const c = caiDatNop();
  if (!c) return false;
  if (trang_thai.dang_gui) {
    can_gui_lai = true;
    return false;
  }
  const tt = tomTatGui();
  if (!tt.biet_danh) return false; // chưa có hồ sơ: chưa có gì để thầy xem
  const chu = JSON.stringify(tt);
  if (!ep && chu === da_gui) return true;
  trang_thai.dang_gui = true;
  bao();
  try {
    await goi('/api/nop', { ma: c.ma, thiet_bi: c.thiet_bi, the: c.the, tom_tat: tt });
    da_gui = chu;
    Object.assign(trang_thai, { luc: Date.now(), loi: null });
    cho_thu_lai = 15000;
    return true;
  } catch (e) {
    const ma = e instanceof LoiNop ? e.ma : 'loi_may_chu';
    trang_thai.loi = loiNop(ma);
    if (ma === 'da_xoa') {
      // Thầy đã xoá: bỏ thẻ để máy thôi nộp, giữ mã máy để gõ lại mã lớp thì vẫn là bé này.
      da_gui = '';
      try {
        await datNgay(KHOA, { ma: c.ma, ten_lop: c.ten_lop, thiet_bi: c.thiet_bi, da_xoa: Date.now() });
      } catch {
        // ghi hỏng (bộ nhớ đầy): trong lần mở app này máy vẫn thôi nộp vì thẻ đã bỏ khỏi bộ nhớ tạm
      }
    } else if (ma !== 'the_sai' && ma !== 'sai_dang') {
      // Mất mạng, máy chủ bận: thử lại sau. Thẻ sai (mã lớp đã đổi), gửi sai dạng thì thử lại cũng không được.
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

function maMayMoi() {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

// Bật: gửi mã lớp để nhận thẻ của máy, lưu thẻ, gửi ngay bảng tóm tắt (cả các bài đã làm từ trước).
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
  await datNgay(KHOA, { ma: kq.ma, ten_lop: kq.ten_lop, thiet_bi, the: kq.the, luc_bat: Date.now() });
  da_gui = '';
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
  Object.assign(trang_thai, { luc: null, loi: null });
  bao();
  return da_rut;
}

// Gọi một lần lúc mở app (sau khi nạp xong bài làm).
export function khoiDongNop() {
  suKien.addEventListener('da-luu', () => {
    if (caiDatNop()) henGui(CHO_SAU_KHI_LUU);
  });
  suKien.addEventListener('tab-khac-doi', () => {
    if (caiDatNop()) henGui(CHO_SAU_KHI_LUU);
  });
  addEventListener('online', () => {
    if (caiDatNop()) henGui(1000);
  });
  // Hiện lại (mở lại tab, bật lại màn hình, quay lại trang): gửi nếu bảng đã đổi hoặc lần trước gửi hỏng.
  const khiHien = () => {
    if (document.visibilityState === 'visible' && caiDatNop()) henGui(1000);
  };
  document.addEventListener('visibilitychange', khiHien);
  addEventListener('pageshow', (e) => {
    if (e.persisted) khiHien();
  });
  if (caiDatNop()) setTimeout(() => guiNeuDoi({ ep: true }), 2000);
}
