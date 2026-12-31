// Hoạt động 1 (slide trang 4): rạp kéo màn, đếm ngược rồi chiếu lại phim 4 khung của em. Em ghim khung người xem chưa hiểu và điều còn
// thiếu; ghim ấy theo em tới Đoàn tàu của em. Vắng buổi 2 hoặc dùng máy khác thì mượn chuyện của Pai, hoặc bắt đầu bốn toa trống.
import { RAP, BON_HOI } from '../../noi_dung_b3.js';
import { CHANG, MAU_PAI } from '../../noi_dung_b2.js';
import { PHAN } from '../../content.js';
import { coAnh } from '../../db.js';
import { h, nut } from '../../ui.js';
import { cuaEm, dich } from '../../dich.js';
import { cuonToi } from '../../hieu_ung.js';
import { keuCanh } from '../../tieng_canh.js';
import { moPhim } from '../../film.js';
import { CHANG_4, KHOA_KHUNG, cauCua } from '../../buoi2.js';
import { cauToa, coBaiB2, docTau, docTT, ghimCua, luuTT, taoTau } from '../../buoi3.js';
import { chieuPhim4Khung } from '../b2/phim_thu.js';
import { khungB3, khoAnh, loiNhac, nhomChon, hinhB3 } from './khung_b3.js';
import { moManNhung } from './man_nhung.js';
import { chonChuyen } from './chon_chuyen.js';

export function manRap() {
  const k = khungB3('rap');
  const kho = khoAnh(k);
  if (!docTau() && coBaiB2()) taoTau('b2');
  const cuaPai = () => docTau()?.nguon === 'pai';
  const ban_ghi = []; // nạp sẵn bốn tranh để bấm là phim chạy ngay (tiếng cần chạy trong lúc bấm)
  KHOA_KHUNG.forEach((khoa, i) => { if (coAnh(khoa)) kho.napAnhNho(h('img'), khoa).then((x) => { ban_ghi[i] = x; }); });

  const chieu = () => {
    const khi_thoat = () => {
      luuTT('rap', { da_xem: true });
      ve();
    };
    const cho = moManNhung();
    if (cuaPai()) moPhim({ biet_danh: 'Pai', cho, khi_thoat, khung: CHANG_4.map((p, i) => ({ ...PHAN[p], anh: `img/b2n/ve_${i + 1}.webp`, cau: dich(MAU_PAI[p]), hoi_hop: i === 1 })) });
    else chieuPhim4Khung(ban_ghi, { cho, khi_thoat });
  };

  const manMo = () => [
    h('div', { class: 'b3-rap' }, hinhB3('man_nhung', 'b3-rap-nhung'),
      h('div', { class: 'b3-rap-giua' }, h('p', { class: 'n2-cau-to', text: cuaPai() ? RAP.cua_pai : RAP.cua_em }), nut(RAP.chieu, { bieu_tuong: 'player_play', kieu: 'chinh', lop: 'nut-to moi-bam', on: chieu }))),
    loiNhac('pai_ho', RAP.moi).el,
  ];

  const anhKhung = (i) => {
    if (cuaPai()) return hinhB3(`b2n/ve_${i + 1}`);
    if (!coAnh(KHOA_KHUNG[i])) return h('span', { class: 'b3-khong-tranh', 'aria-hidden': 'true', text: '?' });
    const anh = h('img', { alt: '' });
    kho.napAnhNho(anh, KHOA_KHUNG[i]);
    return anh;
  };
  const cauKhung = (p) => (cuaPai() ? MAU_PAI[p] : cuaEm(cauCua(p) || dich(CHANG[p].hoi)));
  const mieng = (p, i, ghim) => [anhKhung(i), h('b', { class: 'n2-chip-chang', style: { '--mau': CHANG[p].nen } }, h('b', { text: String(i + 1) }), h('span', { text: CHANG[p].ten })),
    h('span', { class: 'b3-khung-cau' }, cauKhung(p)), ghim ? hinhB3('ghim_do', 'b3-ghim') : null];

  const manHoi = () => {
    const { khung, thieu } = docTT('rap');
    const hoiThieu = (p) => RAP.hoi_thieu(CHANG_4.indexOf(p) + 1);
    const cau_hoi = h('h2', { class: `n2-cau-to${CHANG_4.includes(khung) ? ' da-ghim' : ''}`, text: RAP.hoi });
    const nhac = loiNhac('mai_gai_dau', CHANG_4.includes(khung) ? hoiThieu(khung) : RAP.hoi_nhac);
    const tiep = nut(RAP.ghim, { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to', on: () => {
      const g = ghimCua(docTau());
      luuTT('rap', { chot: true, truoc: g ? cauToa(g.toa, docTau()) : '' }, { gui: true }); // câu lúc đầu, để cuối buổi so với câu đã sửa (lam_ro.js)
      ve();
    } });
    const sanSang = () => {
      const tt = docTT('rap');
      const du = tt.khung === 'ro' || (CHANG_4.includes(tt.khung) && BON_HOI.some((x) => x.id === tt.thieu));
      tiep.disabled = !du;
      tiep.classList.toggle('moi-bam', du);
    };
    const cac = CHANG_4.map((p, i) => h('button', { type: 'button', class: 'b3-khung-phim', 'aria-pressed': String(khung === p), on: { click: () => {
      luuTT('rap', { khung: p, ro: false });
      keuCanh('cop');
      cac.forEach((x, j) => {
        x.setAttribute('aria-pressed', String(j === i));
        x.replaceChildren(...mieng(CHANG_4[j], j, j === i).filter(Boolean));
      });
      ro_ca.setAttribute('aria-pressed', 'false');
      cau_hoi.classList.add('da-ghim');
      o_thieu.hidden = false;
      o_thieu.setAttribute('aria-label', dich(hoiThieu(p)));
      nhac.hien('mai_gai_dau', hoiThieu(p));
      sanSang();
      cuonToi(o_thieu);
    } } }, mieng(p, i, khung === p)));
    const ro_ca = h('button', { type: 'button', class: 'nut nut-phu b3-ro-ca', 'aria-pressed': String(khung === 'ro'), on: { click: () => { luuTT('rap', { khung: 'ro', thieu: '', chot: true }, { gui: true }); ve(); } } }, h('span', { text: RAP.ro_ca }));
    const o_thieu = nhomChon({ nhan: CHANG_4.includes(khung) ? hoiThieu(khung) : RAP.hoi, ds: BON_HOI.map((x) => ({ id: x.id, ten: x.ten, hinh: x.hinh })), chon: thieu, lop: 'n2-doan-4 b3-thieu', khi_doi: (id) => {
      luuTT('rap', { thieu: id, ro: false });
      sanSang();
      cuonToi(tiep);
    } }).el;
    o_thieu.hidden = !CHANG_4.includes(khung);
    sanSang();
    return [cau_hoi, h('div', { class: 'b3-dai b3-bon-khung' }, cac), o_thieu,
      h('div', { class: 'n2-duoi' }, nhac.el, h('div', { class: 'hang-nut' }, nut(RAP.chieu_lai, { bieu_tuong: 'player_play', on: chieu }), ro_ca, tiep))];
  };

  const ket = () => {
    const { khung, thieu } = docTT('rap');
    const lai = () => { luuTT('rap', { chot: false }); ve(); };
    if (docTau().nguon === 'moi') k.xong({ tieu_de: RAP.xong_moi, noi_dung: h('p', { class: 'n2-cau-noi', text: RAP.xong_moi_loi }), hinh: 'dau_tau', xem_lai: () => { manDoi = true; ve(); } });
    else if (khung === 'ro') k.xong({ tieu_de: RAP.xong_ro, noi_dung: h('p', { class: 'n2-cau-noi', text: RAP.xong_ro_loi }), xem_lai: lai });
    else {
      const i = CHANG_4.indexOf(khung);
      k.xong({ tieu_de: RAP.xong, xem_lai: lai, noi_dung: h('div', { class: 'b3-da-ghim' }, h('div', { class: 'b3-khung-phim' }, mieng(khung, i, true)),
        h('div', {}, hinhB3(BON_HOI.find((x) => x.id === thieu).hinh), h('p', {}, h('b', {}, RAP.con_thieu, ' ', BON_HOI.find((x) => x.id === thieu).ten), h('span', { text: RAP.xong_loi })))) });
    }
  };

  let manDoi = false; // em bấm Xem lại ở bốn toa trống: cho chọn lại cách bắt đầu
  const ve = () => {
    const { da_xem, chot } = docTT('rap');
    const tau = docTau();
    if (!tau || manDoi) {
      manDoi = false;
      k.ve(chonChuyen(ve));
    } else if (tau.nguon === 'moi' || chot) ket();
    else k.ve(da_xem ? manHoi() : manMo());
  };
  ve();
  return k;
}
