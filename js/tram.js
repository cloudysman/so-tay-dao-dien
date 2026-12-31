// Đường đi qua các hoạt động nối nhau (buổi 2: ngọn núi, buổi 3: đoàn tàu, phim ở nhà của buổi 2: ngôi nhà): hoạt động nào đã xong, đã
// mở, nên làm tiếp hoạt động nào.
//   <gốc>.<mã>.tt    lựa chọn và bước đang làm của hoạt động
//   <gốc>.<mã>.xong  đã làm xong
//   <gốc>.mo_het     người lớn mở mọi hoạt động ở mục bố mẹ, thầy
import { lay, datNgay } from './db.js';
import { denTram, vuaMo } from './mo_buoi.js';
import { guiSom } from './nop_ket_qua.js';

// so, ds: buổi và danh sách hoạt động; goc: phần đầu các khoá. theo_thay: thầy mở từng hoạt động từ Sổ lớp, việc em tự làm ở nhà thì không.
// xet: { <mã>: () => đã xong chưa } cho hoạt động không tính theo dấu .xong; moSom(mã): hoạt động mở được trước khi tới lượt.
export function taoDuongTram(so, ds, { goc = `b${so}`, theo_thay = true, xet = {}, moSom = () => false } = {}) {
  const docTT = (id) => {
    const v = lay(`${goc}.${id}.tt`);
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  };
  const tramXong = (id) => (xet[id] ? xet[id]() : lay(`${goc}.${id}.xong`) === true);
  const daMoHet = () => lay(`${goc}.mo_het`) === true;
  const denThay = () => (theo_thay ? denTram(so) : null);
  // Hoạt động thứ i (từ 1) đã mở chưa. Thầy dùng nút "Mở hoạt động tiếp theo" thì theo thầy; thầy chưa dùng thì xong hoạt
  // động trước mới tới hoạt động sau. Hoạt động em đã bắt đầu thì lúc nào cũng mở lại được.
  const tramMo = (i) => {
    const hd = ds[i - 1];
    if (!hd) return false;
    if (i === 1 || daMoHet() || tramXong(hd.id) || moSom(hd.id) || Object.keys(docTT(hd.id)).length) return true;
    const den = denThay();
    return den === null ? tramXong(ds[i - 2].id) : i <= den;
  };
  return {
    docTT,
    // Ghi thêm vào phần đang làm của một hoạt động. gui: lựa chọn vừa chốt, gửi cho thầy ngay.
    luuTT(id, moi, { gui = false } = {}) {
      const cho = datNgay(`${goc}.${id}.tt`, { ...docTT(id), ...moi });
      if (gui) guiSom();
      return cho;
    },
    tramXong, tramMo, daMoHet,
    moHet: (mo = true) => datNgay(`${goc}.mo_het`, mo ? true : undefined),
    tramMoTheoId: (id) => tramMo(ds.findIndex((x) => x.id === id) + 1),
    thayDangMo: () => denThay() !== null && !daMoHet(),
    // Hoạt động thầy đang mời cả lớp tới; 0: không có. Thầy mở tới hoạt động cuối thường là mở sẵn cả buổi, nên lúc ấy chỉ tính khi thầy
    // vừa mở trong giờ học.
    thayMoi() {
      const den = daMoHet() ? 0 : denThay() || 0;
      return den < ds.length || vuaMo(so) === den ? den : 0;
    },
    tramKe: () => ds.findIndex((x) => !tramXong(x.id)) + 1, // thứ tự (từ 1) của hoạt động nên làm tiếp; làm hết rồi thì 0
  };
}
