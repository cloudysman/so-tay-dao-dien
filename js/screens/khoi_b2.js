// Các khối của bài về nhà buổi 2 (slide trang 22):
//   phim_4     xem lại phim 4 khung và bốn khung tranh
//   clip       lời gợi ý để em kể trong 60 đến 90 giây (lấy từ bài em đã làm), đồng hồ, đánh dấu đã quay. App không quay,
//              không tải clip lên: clip nằm ở máy của bố mẹ, chỉ gửi cho thầy khi bố mẹ đồng ý
//   thu_thach  việc làm thêm nếu thích
import { VE_NHA, CHANG, XET } from '../noi_dung_b2.js';
import { lay, datNgay } from '../db.js';
import { h, icon, nut } from '../ui.js';
import { dich, cuaEm } from '../dich.js';
import { khoaKhoi } from '../tien_do.js';
import { keu } from '../am_thanh.js';
import { CHANG_4, KHOA_KHUNG, cauCua, coCham, docHat, docTT, luuTT, soKhung } from '../buoi2.js';
import { nhomChon } from './b2/khung_b2.js';
import { bonKhung } from './b2/khung_tranh.js';
import { chieuPhim4Khung } from './b2/phim_thu.js';

// Phần em chọn Đổi ở lớp (hoạt động Giữ, Đổi, Đừng) và lý do, để bài về nhà nối tiếp; chưa chọn thì là hai chuỗi rỗng.
function doiOLop() {
  const { cai, vi } = docTT('giu-doi-dung').doi || {};
  return [dich(XET.cai.find((x) => x.id === cai)?.ten || ''), coCham(String(vi || '').trim())];
}

// ctx: xem screens/hoat_dong.js.
export function khoiBuoi2(ctx) {
  const { buoi, hd, don } = ctx;

  const khoiPhim4 = () => {
    const [phan, vi] = doiOLop();
    const nho = phan || vi ? h('p', { class: 'n2-loi-giua', text: VE_NHA.o_lop(phan === 'Tết' ? phan : phan.toLowerCase(), vi) }) : null;
    if (!soKhung()) { // máy của bố mẹ có thể chưa tới hoạt động 6: bấm nút là mở luôn, chụp xong quay về đây
      return h('section', { class: 'the khoi-phim-4 rong' }, h('p', { class: 'nhac' }, icon('alert_triangle', { co: 22 }), h('span', { text: VE_NHA.chua_tranh })),
        h('div', { class: 'hang-nut' }, h('a', { class: 'nut nut-phu', href: '#/b2/khung/ve-nha', on: { click: () => luuTT('khung', { mo: true }) } }, icon('camera'), h('span', { text: VE_NHA.them_tranh }))));
    }
    const ban_ghi = []; // nạp sẵn để bấm là phim chạy ngay (tiếng cần chạy trong lúc bấm)
    KHOA_KHUNG.forEach((khoa, i) => ctx.napAnhNho(h('img'), khoa).then((x) => { ban_ghi[i] = x; }));
    return h('section', { class: 'the khoi-phim-4 rong' }, bonKhung(ctx),
      h('div', { class: 'hang-nut' }, nut(VE_NHA.xem_phim, { bieu_tuong: 'player_play', kieu: 'chinh', lop: 'nut-to', on: () => chieuPhim4Khung(ban_ghi) })), nho);
  };

  const khoiClip = (k) => {
    const khoa = khoaKhoi(buoi.so, hd, k);
    const x = docHat();
    const doan = [ // [câu hỏi, lời gợi: chữ của em nếu có]
      [VE_NHA.y_tuong, x.ten ? [x.ten, dich(x.ten_tet)].filter(Boolean).join(', ') : dich(VE_NHA.y_tuong_goi)],
      [VE_NHA.bon_chang, ''],
      [VE_NHA.ai_giup, dich(VE_NHA.ai_giup_goi)],
      [VE_NHA.muon_sua, String(lay('b2.ve_nha.sua') || '').trim() || doiOLop().filter(Boolean).join(': ') || dich(VE_NHA.muon_sua_goi)],
    ];
    const bang = h('ol', { class: 'clip-loi' }, doan.map(([ten, goi], i) => h('li', {}, h('b', { text: ten }),
      i === 1 ? h('ul', {}, CHANG_4.map((p) => h('li', { style: { '--mau': CHANG[p].nen } }, cauCua(p) ? cuaEm(cauCua(p)) : CHANG[p].hoi))) : h('span', {}, cuaEm(goi)))));

    // Đồng hồ đếm lên tới k.giay giây, để bố mẹ biết khi nào clip đủ dài.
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
        so.textContent = String(s);
        vong.style.setProperty('--p', `${(s / k.giay) * 100}%`);
        vong.classList.toggle('du', s >= 60);
        if (s === 60) keu('mo');
        if (s >= k.giay) { dung(); keu('xong'); }
      }, 250);
    } });
    don.add(dung);

    const da = nut(VE_NHA.quay_xong, { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: () => { datNgay(khoa, lay(khoa) === true ? undefined : true); ve(); ctx.doi(); } });
    const dong_y = h('div', { class: 'clip-dong-y' }, h('p', { text: VE_NHA.dong_y_hoi }), nhomChon({ nhan: VE_NHA.dong_y_hoi, ds: VE_NHA.dong_y, chon: lay(`${khoa}.dong_y`), lop: 'n2-doi', khi_doi: (id) => { datNgay(`${khoa}.dong_y`, id); ctx.doi(); } }).el, h('p', { class: 'nhac', text: VE_NHA.clip_o_nha }));
    const ve = () => {
      const xong = lay(khoa) === true;
      da.querySelector('span').textContent = dich(xong ? VE_NHA.da_quay : VE_NHA.quay_xong);
      da.classList.toggle('da-xong', xong);
      dong_y.hidden = !xong;
    };
    ve();
    return h('section', { class: 'the khoi-clip rong' }, h('h3', { text: VE_NHA.loi_clip }), bang,
      h('div', { class: 'clip-duoi' }, vong, h('div', { class: 'hang-nut' }, nut_ho, da)), dong_y);
  };

  const khoiThuThach = (k) => h('section', { class: 'the khoi-thu-thach rong' }, h('h3', {}, icon('star', { co: 24, to_mau: true }), h('span', { text: VE_NHA.thu_thach })),
    h('p', { text: VE_NHA.thu_thach_loi }), ctx.oChu(khoaKhoi(buoi.so, hd, k), VE_NHA.thu_thach, VE_NHA.thu_thach_o));

  return { phim_4: khoiPhim4, clip: khoiClip, thu_thach: khoiThuThach };
}
