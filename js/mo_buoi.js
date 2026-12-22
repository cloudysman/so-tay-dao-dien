// Khoá buổi: buổi chưa mở thì trang chủ hiện thẻ "Sắp mở", địa chỉ một hoạt động của buổi đó hiện màn "Buổi N chưa mở"
// (screens/chua_mo.js). Bài làm của buổi đang khoá vẫn giữ trên máy và vẫn gửi cho thầy.
//   Máy đã bật Nộp kết quả cho thầy: mở các buổi thầy mở ở Sổ lớp (lần gần nhất máy chủ trả lời, KHOA_BUOI_THAY),
//     cộng các buổi người lớn mở tạm trên máy lúc máy chưa hỏi được thầy (mất mạng); hỏi được thầy thì bỏ phần mở tạm.
//   Máy chưa bật: theo người lớn mở, khoá ở mục bố mẹ, thầy; chưa chỉnh lần nào thì theo lần gần nhất máy hỏi được thầy
//     (máy từng bật rồi tắt); không có nữa thì chỉ buổi 1.
// Hỏi máy chủ khi máy đã bật, có màn đang theo dõi (trang chủ, màn "chưa mở"), app đang hiện trên màn hình và có người
// chạm máy trong 15 phút gần đây: hỏi ngay rồi 20 giây một lần, hai lần hỏi cách nhau ít nhất 5 giây. Máy để yên quá
// 15 phút thì thôi hỏi; chạm lại hoặc bật lại màn hình thì hỏi ngay.
import { lay, datNgay, datIm, suKien } from './db.js';
import { caiDatNop, hoiBuoiMo, suKienNop, KHOA_BUOI_THAY } from './nop_ket_qua.js';

export const MO_MAC_DINH = [1];
const KHOA_MAY = 'mo_buoi.may'; // máy chưa bật nộp: các buổi người lớn mở
const KHOA_TAM = 'mo_buoi.tam'; // máy đang bật nộp: các buổi người lớn mở tạm khi chưa hỏi được thầy
const NHIP = 20 * 1000;
const CACH_IT_NHAT = 5 * 1000;
const NGHI_SAU = 15 * 60 * 1000;

// Báo "doi" mỗi khi các buổi đang mở trên máy này đổi (app.js vẽ lại trang chủ, màn "chưa mở").
export const suKienBuoi = new EventTarget();

const ds = (v) => (Array.isArray(v) ? v.filter((x) => Number.isInteger(x)) : null);
const xep = (tap) => [...tap].sort((a, b) => a - b);

export const theoThay = () => !!caiDatNop();
export const buoiThay = () => new Set(ds(lay(KHOA_BUOI_THAY)) ?? MO_MAC_DINH);
export const buoiTam = () => new Set(ds(lay(KHOA_TAM)) ?? []);

export function buoiMo() {
  if (caiDatNop()) return new Set([...buoiThay(), ...buoiTam()]);
  return new Set(ds(lay(KHOA_MAY)) ?? ds(lay(KHOA_BUOI_THAY)) ?? MO_MAC_DINH);
}

export const daMo = (so) => buoiMo().has(Number(so));

let da_bao = '';
function kiemDoi() {
  const moi = JSON.stringify(xep(buoiMo()));
  if (moi === da_bao) return;
  da_bao = moi;
  suKienBuoi.dispatchEvent(new Event('doi'));
}

// Người lớn mở hoặc khoá một buổi ở mục bố mẹ, thầy. Máy đang bật nộp thì chỉ mở tạm (hoặc bỏ mở tạm) buổi thầy chưa mở.
export function datBuoi(so, mo) {
  if (caiDatNop()) {
    const tam = buoiTam();
    if (mo) tam.add(so);
    else tam.delete(so);
    datNgay(KHOA_TAM, tam.size ? xep(tam) : undefined);
  } else {
    const tap = buoiMo();
    if (mo) tap.add(so);
    else tap.delete(so);
    datNgay(KHOA_MAY, xep(tap));
  }
  kiemDoi();
}

let so_man = 0; // số màn đang theo dõi
let hen = null;
let dang_hoi = false;
let luc_hoi = 0;
let luc_cham = Date.now();
let dang_nghi = false; // thôi hỏi vì máy để yên quá NGHI_SAU

// Hỏi máy chủ một lần; hỏi được thì bỏ phần mở tạm. Trả về true nếu hỏi được.
async function hoiMayChu() {
  dang_hoi = true;
  luc_hoi = Date.now();
  let mo = null;
  try {
    mo = await hoiBuoiMo();
    if (mo && lay(KHOA_TAM) !== undefined) await datIm(KHOA_TAM, undefined);
  } finally {
    dang_hoi = false;
  }
  kiemDoi();
  return !!mo;
}

async function hoi() {
  clearTimeout(hen);
  hen = null;
  if (!so_man || !caiDatNop() || document.visibilityState !== 'visible' || dang_hoi) return;
  if (Date.now() - luc_cham > NGHI_SAU) {
    dang_nghi = true;
    return;
  }
  const con = CACH_IT_NHAT - (Date.now() - luc_hoi);
  if (con > 0) {
    hen = setTimeout(hoi, con);
    return;
  }
  await hoiMayChu();
  if (so_man && !hen) hen = setTimeout(hoi, NHIP);
}

// Màn cần biết buổi vừa mở, vừa khoá (trang chủ, màn "chưa mở") gọi lúc dựng màn; trả về hàm dừng, gọi khi rời màn.
export function theoDoiBuoi() {
  so_man += 1;
  hoi();
  let da_dung = false;
  return () => {
    if (da_dung) return;
    da_dung = true;
    so_man -= 1;
    if (!so_man) {
      clearTimeout(hen);
      hen = null;
    }
  };
}

// Nút "Hỏi lại thầy ngay" ở mục bố mẹ, thầy. Trả về true nếu hỏi được thầy.
export async function hoiNgay() {
  if (!caiDatNop()) return false;
  const con = CACH_IT_NHAT - (Date.now() - luc_hoi);
  if (con > 0) await new Promise((ok) => { setTimeout(ok, con); });
  if (dang_hoi || !caiDatNop()) return false;
  return hoiMayChu();
}

// Gọi một lần lúc mở app (sau khi nạp xong bài làm).
export function khoiDongBuoi() {
  da_bao = JSON.stringify(xep(buoiMo()));
  const cham = () => {
    luc_cham = Date.now();
    if (dang_nghi) {
      dang_nghi = false;
      hoi();
    }
  };
  document.addEventListener('pointerdown', cham, { capture: true, passive: true });
  document.addEventListener('keydown', cham, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    luc_cham = Date.now(); // bật lại màn hình, mở lại app cũng là có người dùng máy
    dang_nghi = false;
    hoi();
  });
  // Bật, tắt nộp kết quả, thầy xoá máy này: nguồn của các buổi mở đổi theo.
  suKienNop.addEventListener('doi', () => {
    kiemDoi();
    if (so_man && !hen && !dang_hoi) hoi();
  });
  suKien.addEventListener('tab-khac-doi', kiemDoi);
}
