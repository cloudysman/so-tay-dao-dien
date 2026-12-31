// Khối quay clip kể chuyện của bài về nhà, dùng chung cho buổi 2 và buổi 3: lời gợi ý để em nhìn mà kể, đồng hồ đếm giây, nút báo đã quay
// xong và câu hỏi bố mẹ có gửi clip cho thầy không. App không quay, không tải clip lên: clip nằm ở máy của bố mẹ.
import { VE_NHA } from '../noi_dung_b2.js';
import { lay, datNgay } from '../db.js';
import { h, nut } from '../ui.js';
import { dich } from '../dich.js';
import { khoaKhoi } from '../tien_do.js';
import { keu } from '../am_thanh.js';
import { nhomChon } from './b2/khung_b2.js';

// ctx: xem screens/hoat_dong.js. k.du: từ giây này là clip đủ dài; k.giay: đồng hồ đếm tới giây này thì dừng.
// loi: các thẻ li gợi ý lời kể; truoc: phần đặt trước lời gợi ý.
export function khoiClip({ buoi, hd, don, doi }, k, loi, truoc = null) {
  const khoa = khoaKhoi(buoi.so, hd, k);

  const so = h('span', { class: 'clip-so', text: '0' });
  const vong = h('div', { class: 'clip-vong', role: 'timer', 'aria-label': 'Số giây đã kể' }, so, h('small', { text: 'giây' }));
  let hen = null;
  const dung = () => { clearInterval(hen); hen = null; nut_ho.querySelector('span').textContent = dich(VE_NHA.bat_dong_ho); };
  const nut_ho = nut(VE_NHA.bat_dong_ho, { bieu_tuong: 'player_play', kieu: 'phu', on: () => {
    if (hen) { dung(); return; }
    const tu = Date.now();
    nut_ho.querySelector('span').textContent = dich(VE_NHA.dung_dong_ho);
    hen = setInterval(() => {
      const s = Math.min(k.giay, Math.floor((Date.now() - tu) / 1000));
      const vua_du = s >= k.du && !vong.classList.contains('du');
      so.textContent = String(s);
      vong.style.setProperty('--p', `${(s / k.giay) * 100}%`);
      vong.classList.toggle('du', s >= k.du);
      if (vua_du) keu('mo');
      if (s >= k.giay) { dung(); keu('xong'); }
    }, 250);
  } });
  don.add(dung);

  const da = nut(VE_NHA.quay_xong, { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: () => { datNgay(khoa, lay(khoa) === true ? undefined : true); ve(); doi(); } });
  const dong_y = h('div', { class: 'clip-dong-y' }, h('p', { text: VE_NHA.dong_y_hoi }),
    nhomChon({ nhan: VE_NHA.dong_y_hoi, ds: VE_NHA.dong_y, chon: lay(`${khoa}.dong_y`), lop: 'n2-doi', khi_doi: (id) => { datNgay(`${khoa}.dong_y`, id); doi(); } }).el, h('p', { class: 'nhac', text: VE_NHA.clip_o_nha }));
  const ve = () => {
    const xong = lay(khoa) === true;
    da.querySelector('span').textContent = dich(xong ? VE_NHA.da_quay : VE_NHA.quay_xong);
    da.classList.toggle('da-xong', xong);
    dong_y.hidden = !xong;
  };
  ve();
  return h('section', { class: 'the khoi-clip rong' }, truoc, h('h3', { text: VE_NHA.loi_clip }), h('ol', { class: 'clip-loi' }, loi),
    h('div', { class: 'clip-duoi' }, vong, h('div', { class: 'hang-nut' }, nut_ho, da)), dong_y);
}
