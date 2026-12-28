// Hoạt động 7 (slide trang 19): em chọn một khung để thầy nhờ AI làm phim thử, đoán chỗ AI dễ làm sai, và trong lúc chờ
// thì chiếu phim ghép từ bốn khung tranh của mình.
import { PHIM_THU } from '../../noi_dung_b2.js';
import { lay } from '../../db.js';
import { PHAN } from '../../content.js';
import { h, nut } from '../../ui.js';
import { moPhim } from '../../film.js';
import { lapLanh, cuonToi } from '../../hieu_ung.js';
import { caiDatNop } from '../../nop_ket_qua.js';
import { CHANG_4, KHOA_KHUNG, cauCua, soKhung, docTT, luuTT } from '../../buoi2.js';
import { khungB2, loiNhac, nhomChon, hinhB2, khoAnh } from './khung_b2.js';
import { bonKhung } from './khung_tranh.js';

// Chiếu phim 4 khung: ban_ghi là bốn ảnh đã nạp sẵn, để bấm là chạy ngay (tiếng phải bật trong lúc bấm).
export const chieuPhim4Khung = (ban_ghi, { ke = false, khi_thoat } = {}) => moPhim({
  biet_danh: lay('ho_so')?.biet_danh || 'Em', ke, khi_thoat,
  khung: CHANG_4.map((p, i) => ({ ...PHAN[p], anh: ban_ghi[i]?.blob, noi: '', cau: cauCua(p), hoi_hop: i === 1 })),
});

export function manPhimThu() {
  const k = khungB2('phim-thu');
  const kho = khoAnh(k);
  const luu = (moi, gui) => luuTT('phim-thu', moi, { gui });
  const ban_ghi = [];
  const nap_xong = Promise.all(KHOA_KHUNG.map((khoa, i) => kho.napAnhNho(h('img'), khoa).then((x) => { ban_ghi[i] = x; })));

  const chuaTranh = () => [h('section', { class: 'the n2-trong-tranh' }, hinhB2('but_ve'), h('p', { text: PHIM_THU.chua_tranh }), h('a', { class: 'nut nut-chinh nut-to', href: '#/b2/khung' }, PHIM_THU.toi_khung))];

  const chon = () => {
    const tt = docTT('phim-thu');
    const nhac = loiNhac('pai_chi', tt.khung ? loiThay(tt.khung) : PHIM_THU.chon_nhac);
    const sau = h('div', { class: 'n2-sau-chon', hidden: !tt.khung });
    const khung = bonKhung(kho, { chon: tt.khung, khi_chon: (so, ds) => {
      luu({ khung: so }, true);
      ds.forEach((x, i) => x.setAttribute('aria-pressed', String(i === so - 1)));
      lapLanh(ds[so - 1], 9);
      nhac.hien('pai_nhay', loiThay(so), 'dung');
      sau.hidden = false;
      cuonToi(sau);
    } });
    const xong = nut(PHIM_THU.xong, { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: () => { luu({ xem: true, buoc: 'xong' }, true); ve(); } });
    xong.hidden = !tt.xem;
    const daXem = () => {
      luu({ xem: true });
      if (!k.el.isConnected) return;
      xong.hidden = false;
      xong.classList.add('moi-bam');
      cuonToi(xong);
    };
    const nut_chieu = [nut(PHIM_THU.chieu, { bieu_tuong: 'player_play', kieu: tt.xem ? 'phu' : 'chinh', lop: 'nut-to', on: () => chieuPhim4Khung(ban_ghi, { khi_thoat: daXem }) }),
      nut(PHIM_THU.ke, { bieu_tuong: 'microphone', kieu: 'phu', lop: 'nut-to', on: () => chieuPhim4Khung(ban_ghi, { ke: true, khi_thoat: daXem }) })];
    nut_chieu.forEach((x) => { x.disabled = true; });
    nap_xong.then(() => nut_chieu.forEach((x) => { x.disabled = false; })); // đủ tranh rồi mới chiếu
    sau.append(
      h('section', { class: 'the n2-doan-ai' }, h('h3', { text: PHIM_THU.doan_hoi }), nhomChon({ nhan: PHIM_THU.doan_hoi, ds: PHIM_THU.doan, chon: tt.doan, nhieu: true, lop: 'n2-hai', khi_doi: (ds) => luu({ doan: ds }, true) }).el),
      h('section', { class: 'the n2-chieu-4' }, hinhB2('ht_8', 'n2-chieu-hinh'), h('div', {}, h('h3', { text: PHIM_THU.cho }), h('div', { class: 'hang-nut' }, nut_chieu))));
    return [h('h2', { class: 'n2-cau-to', text: PHIM_THU.chon }), khung, sau, h('div', { class: 'n2-duoi' }, nhac.el, xong)];
  };
  const loiThay = (so) => (caiDatNop() ? PHIM_THU.bao_thay(so) : PHIM_THU.chi_thay(so));

  const ve = () => {
    if (docTT('phim-thu').buoc === 'xong') {
      k.xong({ tieu_de: PHIM_THU.xong_ten, noi_dung: [bonKhung(kho, { chon: docTT('phim-thu').khung }), h('div', { class: 'hang-nut' }, nut(PHIM_THU.chieu, { bieu_tuong: 'player_play', kieu: 'phu', lop: 'nut-to', on: () => chieuPhim4Khung(ban_ghi) })), h('p', { class: 'n2-loi-giua', text: PHIM_THU.thu_dau })],
        xem_lai: () => { luu({ buoc: 'chon' }); ve(); } });
    } else k.ve(soKhung() ? chon() : chuaTranh());
  };
  ve();
  return k;
}
