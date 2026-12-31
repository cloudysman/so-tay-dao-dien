// Đường đi của một buổi có bản đồ (buổi 2: ngọn núi, buổi 3: đoàn tàu): hoạt động nào đã xong, đã mở, nên làm tiếp hoạt động nào.
//   b<buổi>.<mã>.tt    lựa chọn và bước đang làm của hoạt động
//   b<buổi>.<mã>.xong  đã làm xong
//   b<buổi>.mo_het     người lớn mở mọi hoạt động ở mục bố mẹ, thầy
import { lay, datNgay } from './db.js';
import { denTram, vuaMo } from './mo_buoi.js';
import { guiSom } from './nop_ket_qua.js';

export function taoDuongTram(so, ds) {
  const docTT = (id) => {
    const v = lay(`b${so}.${id}.tt`);
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  };
  const tramXong = (id) => lay(`b${so}.${id}.xong`) === true;
  const daMoHet = () => lay(`b${so}.mo_het`) === true;
  // Hoạt động thứ i (từ 1) đã mở chưa. Thầy dùng nút "Mở hoạt động tiếp theo" thì theo thầy; thầy chưa dùng thì xong hoạt
  // động trước mới tới hoạt động sau. Hoạt động em đã bắt đầu thì lúc nào cũng mở lại được.
  const tramMo = (i) => {
    const hd = ds[i - 1];
    if (!hd) return false;
    if (i === 1 || daMoHet() || tramXong(hd.id) || Object.keys(docTT(hd.id)).length) return true;
    const den = denTram(so);
    return den === null ? tramXong(ds[i - 2].id) : i <= den;
  };
  return {
    docTT,
    // Ghi thêm vào phần đang làm của một hoạt động. gui: lựa chọn vừa chốt, gửi cho thầy ngay.
    luuTT(id, moi, { gui = false } = {}) {
      const cho = datNgay(`b${so}.${id}.tt`, { ...docTT(id), ...moi });
      if (gui) guiSom();
      return cho;
    },
    tramXong, tramMo, daMoHet,
    moHet: (mo = true) => datNgay(`b${so}.mo_het`, mo ? true : undefined),
    tramMoTheoId: (id) => tramMo(ds.findIndex((x) => x.id === id) + 1),
    thayDangMo: () => denTram(so) !== null && !daMoHet(),
    // Hoạt động thầy đang mời cả lớp tới; 0: không có. Thầy mở tới hoạt động cuối thường là mở sẵn cả buổi, nên lúc ấy chỉ tính khi thầy
    // vừa mở trong giờ học.
    thayMoi() {
      const den = daMoHet() ? 0 : denTram(so) || 0;
      return den < ds.length || vuaMo(so) === den ? den : 0;
    },
    tramKe: () => ds.findIndex((x) => !tramXong(x.id)) + 1, // thứ tự (từ 1) của hoạt động nên làm tiếp; làm hết rồi thì 0
  };
}
