// Bước 4 của phim ở nhà: rạp trong phòng khách. Em chiếu phim bốn khung của mình hoặc dừng ở từng khung để kể cho cả nhà nghe. Có một khung
// là xem thử được; chiếu đủ bốn khung một lần thì xong, về ngôi nhà cho phòng cuối sáng đèn.
import { PHIM_NHA, PHIM_THU } from '../../noi_dung_b2.js';
import { coAnh, datNgay } from '../../db.js';
import { h, icon, nut } from '../../ui.js';
import { NHA } from '../../buoi2.js';
import { guiSom } from '../../nop_ket_qua.js';
import { moManNhung } from '../b3/man_nhung.js';
import { hinhB2, khoAnh, loiNhac } from './khung_b2.js';
import { duongNha, khungNha } from './khung_nha.js';
import { chieuPhim4Khung } from './phim_thu.js';

export function manChieuNha() {
  const k = khungNha('chieu');
  const kho = khoAnh(k);
  const thieu = 4 - NHA.soKhung();
  const ten = thieu ? PHIM_NHA.thu : PHIM_NHA.chieu;
  const ban_ghi = [];

  const nhac = loiNhac(thieu ? 'mai_chi' : 'pai_nhay', thieu ? PHIM_NHA.con_thieu(thieu) : PHIM_NHA.moi_xem);
  let so_lan = 0;
  // Em xem hết phim, hoặc xem dở tới lần thứ hai: coi như cả nhà đã xem.
  const khi_thoat = (xem_het) => {
    so_lan += 1;
    if (thieu || NHA.tramXong('chieu')) return;
    if (!xem_het && so_lan < 2) {
      nhac.hien('mai_chi', PHIM_NHA.xem_het);
      return;
    }
    datNgay(`${NHA.goc}.chieu.xong`, true);
    guiSom();
    location.hash = duongNha();
  };
  const chieu = () => chieuPhim4Khung(ban_ghi, { chuyen: NHA, khi_thoat, cho: thieu ? undefined : moManNhung() });
  const ke = () => chieuPhim4Khung(ban_ghi, { chuyen: NHA, ke: true, khi_thoat });

  // Màn trắng trong phòng khách hiện khung đầu tiên em đã vẽ, chạm vào là chiếu.
  const bia = h('img', { class: 'nr-bia', alt: '', draggable: 'false' });
  kho.napAnhNho(bia, NHA.KHOA_KHUNG.find(coAnh));
  const phat = h('button', { type: 'button', class: 'nr-phat', 'aria-label': ten, on: { click: chieu } }, icon('player_play', { co: 44, to_mau: true }));
  const phong = h('div', { class: 'nr-phong' }, h('div', { class: 'nr-trong' }, hinhB2('rap_nha', 'nr-nen'), h('div', { class: 'nr-man' }, bia, phat)));

  const nut_chieu = nut(ten, { bieu_tuong: 'player_play', kieu: thieu ? 'phu' : 'chinh', lop: `nut-to${thieu ? '' : ' moi-bam'}`, on: chieu });
  const cac_nut = thieu ? [h('a', { class: 'nut nut-chinh nut-to moi-bam', href: duongNha('khung') }, icon('brush'), h('span', { text: PHIM_NHA.ve_tiep })), nut_chieu]
    : [nut_chieu, nut(PHIM_THU.ke, { bieu_tuong: 'microphone', lop: 'nut-to', on: ke })];
  const cho_nap = [phat, ...cac_nut.filter((x) => x.tagName === 'BUTTON')];
  cho_nap.forEach((x) => { x.disabled = true; });
  Promise.all(NHA.KHOA_KHUNG.map((khoa, i) => kho.napAnhNho(h('img'), khoa).then((x) => { ban_ghi[i] = x; })))
    .then(() => cho_nap.forEach((x) => { x.disabled = false; })); // đủ tranh rồi mới chiếu

  k.ve(phong, h('div', { class: 'n2-duoi' }, nhac.el, h('div', { class: 'hang-nut' }, cac_nut)));
  return k;
}
