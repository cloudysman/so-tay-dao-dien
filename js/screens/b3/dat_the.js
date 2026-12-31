// Trò đặt thẻ vào ô, dùng ở Hộ chiếu, Tàu mẫu và Giữ, Đổi, Đừng. Ô đang hỏi sáng viền: em chạm một thẻ là trả lời cho ô ấy; kéo thẻ vào
// ô khác, hoặc chạm ô khác rồi chạm thẻ, cũng được. Mỗi thẻ có đúng một ô mang cùng mã.
import { keu } from '../../am_thanh.js';
import { lac } from '../../hieu_ung.js';
import { taoKeoTha } from '../../keo_tha.js';

// o: [{ id, el }]; the: các nút thẻ (dataset.id); co: mã các ô đã xong; khiDung(o, id, co), khiSai(id), khiDu(): việc của từng trò.
export function datThe({ goc, o, the, co: da_xong = [], khiDung, khiSai, khiDu = () => {} }) {
  let co = [...da_xong];
  let dang = null;
  const hoi = (id) => {
    dang = id;
    o.forEach((x) => x.el.classList.toggle('dang', x.id === id));
  };
  const hoiTiep = () => hoi(o.find((x) => !co.includes(x.id))?.id || null);
  const thu = (el, id) => {
    if (co.includes(id)) return false;
    const dich = o.find((x) => x.id === id).el;
    if (el.dataset.id !== id) {
      keu('sai');
      lac(dich);
      khiSai(id);
      return false;
    }
    co = [...co, id];
    el.classList.add('da-dung');
    el.disabled = true;
    khiDung(dich, id, co);
    hoiTiep();
    if (co.length === o.length) khiDu();
    return true;
  };
  const kt = taoKeoTha({
    goc, cho_dat: o, khiDat: thu,
    khiChon: (el) => { if (dang && !el.disabled) thu(el, dang); },
    khiChamTrong: (id) => {
      if (co.includes(id)) return;
      hoi(id);
      keu('cham');
    },
  });
  the.forEach((el) => {
    if (co.includes(el.dataset.id)) {
      el.classList.add('da-dung');
      el.disabled = true;
    }
    kt.them(el);
  });
  hoiTiep();
}
