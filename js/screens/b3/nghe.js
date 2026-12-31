// Nút đọc to một câu bằng giọng của máy. Máy không có giọng cho ngôn ngữ đang dùng thì nút không hiện.
import { CHUNG_B3 } from '../../noi_dung_b3.js';
import { nut } from '../../ui.js';
import { timGiong, docTo } from '../../am_thanh.js';

export function nutNghe(layChu, ten = CHUNG_B3.nghe) {
  let giong = null;
  const el = nut(ten, { bieu_tuong: 'volume', kieu: 'phu', lop: 'b3-nghe', nhan: ten, on: () => docTo(layChu(), giong) });
  el.hidden = true;
  timGiong().then((v) => {
    giong = v;
    el.hidden = !v;
  });
  return el;
}
