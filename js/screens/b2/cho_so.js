// Các màn dùng chung của ba trò buổi 2: gõ số để vào trò, chờ cả lớp tới trang slide sau, nạp hình.
import { h, nut } from '../../ui.js';
import { oGoSo } from '../../mat_ma.js';
import { napHinh } from '../../san_khau.js';
import { CHUNG } from '../../noi_dung_b2.js';
import { oLoiNhac } from '../b1/khung.js';

// Em mở trò khi thầy chưa tới trang của trò: hỏi số ngay. loi: câu nói trước khi hỏi; khi_dung: vẽ lại màn khi gõ đúng.
export function manGoSo({ khi_dung, loi = '' }) {
  const pad = oGoSo({ khi_dung });
  return { el: h('div', { class: 'b2-cho' }, loi ? h('p', { class: 'b2-cho-loi', text: loi }) : null, pad.el), don_dep: pad.don_dep };
}

// Em làm xong phần của trang này, cả lớp còn xem phim, vẽ giấy hay nghe bạn kể rồi mới tới trang có số sau. Bàn phím số nằm
// sau nút Gõ số của thầy, để màn chờ không mời em bấm chơi.
//   truoc: hình tóm tắt việc em vừa xong; hinh, loi: nhân vật và lời dặn; ghi_chu: câu nói thêm.
export const manCho = ({ truoc, hinh = 'pai_vui_chao', loi, ghi_chu = '', cac_nut }) => h('div', { class: 'b2-cho co-truoc' },
  h('div', { class: 'b2-cho-truoc' }, truoc),
  h('div', { class: 'b2-cho-sau' }, oLoiNhac(hinh, loi).el, ghi_chu ? h('p', { class: 'b2-cho-loi', text: ghi_chu }) : null,
    h('div', { class: 'hang-nut' }, cac_nut)));

export const nguonTranh = () => h('p', { class: 'b2-nguon', text: CHUNG.tranh_ai });

// Nạp hình của trò rồi mới dựng màn (k: khung trò); mất mạng giữa chừng thì có nút Thử lại.
export function napRoiVe(k, ds, ve) {
  const thu = () => {
    k.than.replaceChildren(h('p', { class: 'b2-nap', role: 'status', text: CHUNG.dang_nap }));
    napHinh(ds).then(() => { if (k.el.isConnected) ve(); }, () => {
      k.than.replaceChildren(h('div', { class: 'b2-nap' }, h('p', { role: 'status', text: CHUNG.chua_nap }),
        nut('Thử lại', { bieu_tuong: 'repeat', kieu: 'chinh', lop: 'nut-to', on: thu })));
    });
  };
  thu();
}
