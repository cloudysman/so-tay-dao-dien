// Lưu đáp án của các trò có chấm đúng sai (buổi 1: Đố vui, Tầng nào đây?, Ai làm việc này?; buổi 2: Câu này ở phần mấy?)
// để thầy xem trong PDF tổng kết và Sổ lớp.
// Khoá b<buổi>.<mã>.dap_an = { lan_dau, gan_nhat, so_luot }: lượt chơi đầu tiên giữ nguyên, lượt gần nhất ghi đè.
// Một lượt: { bat_dau, muc: [...], xong }. Mục của Đố vui là một câu: { hoi, chon, dap_an, dung };
// mục của trò kéo thẻ là một thẻ: { chu, dung, sai } (sai: các chỗ em đặt thử trước khi đặt đúng).
import { lay, dat } from './db.js';
import { TUI_MU } from './noi_dung_b1.js';

export const khoaDapAn = (id, so = 1) => `b${so}.${id}.dap_an`;

const hopLe = (v) => !!v && typeof v === 'object' && !!v.lan_dau && Array.isArray(v.lan_dau.muc);

export function docDapAn(id, so = 1) {
  const v = lay(khoaDapAn(id, so));
  return hopLe(v) ? v : null;
}

// Số câu, số thẻ đúng ngay lần thử đầu tiên của một lượt chơi.
export const demDung = (luot) => luot.muc.filter((m) => (Array.isArray(m.sai) ? m.sai.length === 0 : m.dung === true)).length;

// Mở một lượt chơi mới. Lượt chỉ được đếm khi em làm xong mục đầu tiên.
export function luotMoi(id, so = 1) {
  const khoa = khoaDapAn(id, so);
  const luot = { bat_dau: Date.now(), muc: [], xong: false };
  let da_dem = false;
  const luu = () => {
    const cu = lay(khoa);
    const co_cu = hopLe(cu);
    const lan_dau = !co_cu || cu.lan_dau.bat_dau === luot.bat_dau ? luot : cu.lan_dau;
    const so_luot = (co_cu ? Number(cu.so_luot) || 1 : 0) + (da_dem ? 0 : 1);
    da_dem = true;
    dat(khoa, { lan_dau, gan_nhat: luot, so_luot });
  };
  return {
    them(muc) {
      luot.muc.push(muc);
      luu();
    },
    xong() {
      if (!luot.muc.length || luot.xong) return;
      luot.xong = true;
      luu();
    },
  };
}

// Túi mù (cả lớp làm chung, khoá b1.tui-mu.trang_thai): tên các món đã bốc (null: chưa bốc), câu của lớp (đủ ba món
// mới có), kết quả soi lỗi từng câu (true: Đúng, false: Chưa đúng, null: chưa chấm). Chưa mở Túi mù thì null.
const LOAI_TUI = ['nhan_vat', 'lam_gi', 'o_dau'];

export function docTuiMu() {
  const tt = lay('b1.tui-mu.trang_thai');
  if (!tt?.chon) return null;
  const mon = Object.fromEntries(LOAI_TUI.map((l) => [l, Number.isInteger(tt.chon[l]) ? TUI_MU[l][tt.chon[l]]?.ten ?? null : null]));
  const du = LOAI_TUI.every((l) => mon[l]);
  return {
    mon,
    cau: du ? TUI_MU.cau_lop(mon.nhan_vat, mon.lam_gi, mon.o_dau).join('') : null,
    soi: du && Array.isArray(tt.soi) ? TUI_MU.soi_loi.map((f, j) => ({ hoi: f(mon), kq: tt.soi[j] ?? null })) : [],
  };
}
