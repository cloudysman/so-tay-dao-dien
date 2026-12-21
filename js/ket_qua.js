// Lưu đáp án của ba trò buổi 1 (Đố vui, Tầng nào đây?, Ai làm việc này?) để thầy xem trong PDF tổng kết.
// Khoá b1.<mã>.dap_an = { lan_dau, gan_nhat, so_luot }: lượt chơi đầu tiên giữ nguyên, lượt gần nhất ghi đè.
// Một lượt: { bat_dau, muc: [...], xong }. Mục của Đố vui là một câu: { hoi, chon, dap_an, dung };
// mục của hai trò kéo thẻ là một thẻ: { chu, dung, sai } (sai: các chỗ em đặt thử trước khi đặt đúng).
import { lay, dat } from './db.js';

export const khoaDapAn = (id) => `b1.${id}.dap_an`;

const hopLe = (v) => !!v && typeof v === 'object' && !!v.lan_dau && Array.isArray(v.lan_dau.muc);

export function docDapAn(id) {
  const v = lay(khoaDapAn(id));
  return hopLe(v) ? v : null;
}

// Số câu, số thẻ đúng ngay lần thử đầu tiên của một lượt chơi.
export const demDung = (luot) => luot.muc.filter((m) => (Array.isArray(m.sai) ? m.sai.length === 0 : m.dung === true)).length;

// Mở một lượt chơi mới. Lượt chỉ được đếm khi em làm xong mục đầu tiên.
export function luotMoi(id) {
  const khoa = khoaDapAn(id);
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
