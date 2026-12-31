// Hoạt động 9 (slide trang 27): ba câu của vé ra cửa, chọn những thứ không đưa cho AI, kể một toa. Trả lời xong thì có vé, em bấm vé và đoàn tàu
// của chính em chạy về làng lúc giao thừa. Thầy chưa duyệt tàu thì vé ghi "Chờ thầy đóng dấu". Ảnh bối cảnh tới muộn thì em chọn tranh
// cho toa ở đây rồi mới bấm vé.
import { BOI_CANH, VE_B3 } from '../../noi_dung_b3.js';
import { lay } from '../../db.js';
import { h, icon, nut } from '../../ui.js';
import { cuaEm } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { chuyenDong, cuonToi, lac, lapLanh } from '../../hieu_ung.js';
import { suKienNop } from '../../nop_ket_qua.js';
import { daKhoa, dangChoAnh, docTau, docTT, luuTT, xetAnhAI } from '../../buoi3.js';
import { hinhB3, khoAnh, khungB3, loiNhac, nhomChon } from './khung_b3.js';
import { tapKe } from './tap_ke.js';
import { tauVeLang } from './tau_ve_lang.js';
import { luuKyNiem } from './ky_niem.js';
import { moiLapTau } from './mo_tau.js';
import { chonTranh } from './bao_li_xi.js';
import { moLamRo, toaLamRo } from './lam_ro.js';

const SO_CAU = 5;

export function manVeRaCua() {
  const k = khungB3('ve-ra-cua');
  const kho = khoAnh(k);
  const luu = (moi, gui = false) => luuTT('ve-ra-cua', moi, { gui });
  const sang = (buoc, them = {}) => { luu({ buoc, ...them }, true); ve(); };
  const cauSo = (so, chu) => h('div', { class: 'n2-hoi nho' }, h('span', { class: 'n2-so-cau', text: `${so}/${SO_CAU}` }), h('h2', { text: chu }));
  const nutTruoc = (buoc) => nut(VE_B3.cau_truoc, { bieu_tuong: 'arrow_left', on: () => sang(buoc) });
  // Nút Đi tiếp sáng lên khi câu đã trả lời xong, kể cả lúc em lùi về xem lại câu ấy.
  const nutTiep = (buoc, da_xong) => {
    const el = nut(VE_B3.tiep, { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to', on: () => sang(buoc) });
    const xet = (xong) => { el.disabled = !xong; el.classList.toggle('moi-bam', xong); };
    xet(da_xong);
    return { el, xet };
  };

  // Câu chọn được nhiều ý (câu 2, câu 3).
  const cauNhieu = (so, hoi, ds, loi, rieng) => {
    const khoa = `c${so}`;
    const chon = docTT('ve-ra-cua')[khoa] || [];
    const tiep = nutTiep(so + 1, chon.length > 0);
    return [cauSo(so, hoi), nhomChon({ nhan: hoi, ds, chon, nhieu: true, rieng, lop: 'n2-ba', khi_doi: (c, el) => { luu({ [khoa]: c }); lapLanh(el, 5); tiep.xet(c.length > 0); } }).el,
      h('div', { class: 'n2-duoi' }, loiNhac('pai_gai_dau', loi).el, h('div', { class: 'hang-nut' }, nutTruoc(so - 1), tiep.el))];
  };

  const CAU = {
    1() {
      const xong = docTT('ve-ra-cua').c1 === 'dung';
      const nhac = xong ? loiNhac('pai_bat_nhay', VE_B3.c1_dung, 'dung') : loiNhac('pai_gai_dau', VE_B3.c1_nhac);
      const tiep = nutTiep(2, xong);
      const khoa = () => chon.el.querySelectorAll('button').forEach((x) => { x.disabled = true; });
      const chon = nhomChon({ nhan: VE_B3.c1, ds: VE_B3.c1_chon, chon: docTT('ve-ra-cua').c1, lop: 'b3-mot-cot', khi_doi: (id, el) => {
        if (id !== 'dung') {
          lac(el);
          nhac.hien('mai_gio_dau', VE_B3.c1_sai);
          return;
        }
        khoa();
        luu({ c1: id });
        lapLanh(el, 10);
        keu('dung');
        nhac.hien('pai_bat_nhay', VE_B3.c1_dung, 'dung');
        tiep.xet(true);
        cuonToi(tiep.el);
      } });
      if (xong) khoa();
      return [cauSo(1, VE_B3.c1), chon.el, h('div', { class: 'n2-duoi' }, nhac.el, h('div', { class: 'hang-nut' }, tiep.el))];
    },
    2: () => cauNhieu(2, VE_B3.c2, VE_B3.c2_chon, VE_B3.c2_nhac),
    3: () => cauNhieu(3, VE_B3.c3, VE_B3.c3_chon, VE_B3.c2_nhac, 'chua'),
    // Bốn thứ em giữ cho riêng mình; hai thứ còn lại AI cần để vẽ.
    4() {
      const cam = VE_B3.c4_the.filter((x) => x.cam).map((x) => x.id);
      let da = cam.filter((id) => docTT('ve-ra-cua').c4_giu?.includes(id));
      const xong = da.length === cam.length;
      const nhac = xong ? loiNhac('hai_ban_mung', VE_B3.c4_dung, 'dung') : loiNhac('mai_bang', VE_B3.c4_nhac);
      const tiep = nutTiep(5, xong);
      const the = VE_B3.c4_the.map((x) => h('button', { type: 'button', class: `n2-chon co-hinh b3-rieng${da.includes(x.id) ? ' khoa' : ''}`, 'aria-pressed': String(da.includes(x.id)), on: { click: (e) => {
        const el = e.currentTarget;
        if (da.includes(x.id)) return;
        if (!x.cam) {
          lac(el);
          keu('sai');
          nhac.hien('mai_gio_dau', VE_B3.c4_sai);
          return;
        }
        da = [...da, x.id];
        el.classList.add('khoa');
        el.setAttribute('aria-pressed', 'true');
        keuCanh('cop');
        luu({ c4_giu: da });
        if (da.length < cam.length) return;
        luu({ c4: true });
        nhac.hien('hai_ban_mung', VE_B3.c4_dung, 'dung');
        tiep.xet(true);
        cuonToi(tiep.el);
      } } }, hinhB3(x.hinh), h('span', { text: x.ten }), h('i', { class: 'b3-khoa', 'aria-hidden': 'true' }, icon('lock', { co: 22 }))));
      return [cauSo(4, VE_B3.c4), h('div', { class: 'n2-nhom n2-ba b3-luoi-rieng' }, the), h('div', { class: 'n2-duoi' }, nhac.el, h('div', { class: 'hang-nut' }, nutTruoc(3), tiep.el))];
    },
    5() {
      const xong = nut(VE_B3.nhan_ve, { bieu_tuong: 'star', kieu: 'chinh', lop: 'nut-to', on: () => sang('ve') });
      const xet = () => { xong.disabled = !docTT('ve-ra-cua').ke; xong.classList.toggle('moi-bam', !xong.disabled); };
      xet();
      return [cauSo(5, VE_B3.ke), tapKe(kho, { chinh: () => xong.disabled, khi_ke: (id) => { luu({ ke: id }, true); xet(); cuonToi(xong); } }), h('div', { class: 'n2-duoi' }, loiNhac('pai_ngoi', VE_B3.ke_nhac).el, h('div', { class: 'hang-nut' }, nutTruoc(4), xong))];
    },
  };

  const tamVe = (lop = '') => {
    const ten = String(lay('ho_so')?.biet_danh || '');
    return h('div', { class: `n2-ve b3-ve ${lop}` }, hinhB3('b2n/ve_tau', 'n2-ve-nen'),
      h('div', { class: 'n2-ve-chu' }, h('p', { class: 'n2-ve-ten', text: VE_B3.ten_ve }), h('p', { class: 'n2-ve-ga', text: VE_B3.ga(docTau().toa.length) }), ten ? h('p', { class: 'n2-ve-khach' }, VE_B3.khach, ' ', h('b', {}, cuaEm(ten))) : null),
      h('div', { class: 'n2-ve-cuong' }, daKhoa() ? hinhB3('bt_8', 'b3-ve-dau', VE_B3.da_dong_dau) : h('b', { class: 'b3-ve-cho', text: VE_B3.cho_thay })));
  };
  // Còn chờ ảnh: nói rõ toa đang mang bản phác.
  const dongPhac = () => {
    const { treo } = docTT('boi-canh');
    const so = docTau().toa.findIndex((t) => t.id === treo?.toa) + 1;
    return so && dangChoAnh() ? h('p', { class: 'b3-trang-thai' }, hinhB3('den_vang'), h('b', { text: BOI_CANH.con_phac(so) })) : null;
  };
  const veLang = () => tauVeLang(kho, docTau(), () => { if (docTT('ve-ra-cua').buoc !== 'xong') sang('xong'); });

  const manVe = () => {
    const ve_tau = tamVe('moi');
    const bam = nut(VE_B3.bam, { bieu_tuong: 'train', kieu: 'chinh', lop: 'nut-to moi-bam', on: () => {
      bam.disabled = true;
      keuCanh('cach');
      ve_tau.classList.add('da-bam');
      chuyenDong(ve_tau, [{ transform: 'none' }, { transform: 'scale(.94) rotate(-1.5deg)' }, { transform: 'none' }], 320).then(veLang);
    } });
    k.ve(ve_tau, dongPhac(), h('div', { class: 'n2-duoi' }, loiNhac('pai_ho', daKhoa() ? VE_B3.moi_bam : [VE_B3.cho_dau, VE_B3.moi_bam]).el, h('div', { class: 'hang-nut' }, bam)));
  };
  const ket = () => k.xong({ tieu_de: VE_B3.xong, hinh: 'hai_ban_mung', noi_dung: [tamVe('da-bam'), dongPhac(),
    h('div', { class: 'hang-nut b3-giua' }, toaLamRo().length ? nut(VE_B3.lam_ro, { bieu_tuong: 'search', lop: 'nut-to', on: () => moLamRo(kho) }) : null, nut(VE_B3.luu, { bieu_tuong: 'photo', lop: 'nut-to', on: () => luuKyNiem(docTau()) }), nut(VE_B3.xem_lai, { bieu_tuong: 'player_play', lop: 'nut-to', on: veLang }))] });

  const ve = () => {
    const { buoc = 1 } = docTT('ve-ra-cua');
    if (!docTau()) k.ve(moiLapTau());
    else if ((buoc === 've' || buoc === 'xong') && xetAnhAI() === 'anh') chonTranh(k, kho, ve);
    else if (buoc === 'xong') ket();
    else if (buoc === 've') manVe();
    else k.ve((CAU[buoc] || CAU[1])());
  };
  ve();

  const anhToi = () => { if (['ve', 'xong'].includes(docTT('ve-ra-cua').buoc)) ve(); };
  suKienNop.addEventListener('anh_ai', anhToi);
  k.don.add(() => suKienNop.removeEventListener('anh_ai', anhToi));
  return k;
}
