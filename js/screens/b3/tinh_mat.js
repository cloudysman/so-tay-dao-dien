// Hoạt động 3 (slide trang 8 đến 13): ba cặp hình, em hô "Quay tiếp!" hay "Cắt! Cảnh mới!". Quay tiếp thì hai khung phim liền nhau chạy tiếp;
// cắt thì thanh clap sập xuống và cuộn phim tách đôi. Hô một lần là đủ; phần "Vì sao?" chọn thêm nếu muốn.
import { TINH_MAT } from '../../noi_dung_b3.js';
import { h, nut } from '../../ui.js';
import { cuaEm, dich } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { chuyenDong, cuonToi, lac } from '../../hieu_ung.js';
import { rungNhe } from '../../hieu_ung_b3.js';
import { docTT, luuTT } from '../../buoi3.js';
import { khungB3, loiNhac, nhomChon, hinhB3 } from './khung_b3.js';

const CAU = TINH_MAT.cau;

// "Cắt! Cảnh mới!" gồm hai nhịp hô: nút hẹp thì xuống dòng giữa hai nhịp, không gãy giữa một nhịp.
const nhipHo = (chu) => h('span', {}, (dich(chu).match(/[^!]+!/g) || [dich(chu)]).map((x) => [h('span', { class: 'b3-nhip' }, cuaEm(x.trim())), ' ']));

// Thanh clap: thân và thanh gõ xoay quanh góc trái. sap(): gõ một cái.
export function clap(lop = '') {
  const thanh = hinhB3('clap_thanh', 'b3-clap-thanh');
  const el = h('span', { class: `b3-clap ${lop}`.trim(), 'aria-hidden': 'true' }, hinhB3('clap_than', 'b3-clap-than'), thanh);
  return {
    el,
    sap() {
      keuCanh('cach');
      return chuyenDong(thanh, [{ transform: 'rotate(-26deg)' }, { transform: 'rotate(2deg)', offset: 0.45 }, { transform: 'rotate(-4deg)', offset: 0.62 }, { transform: 'rotate(0deg)', offset: 0.78 }, { transform: 'rotate(0deg)' }], 420, 'cubic-bezier(.6,0,.7,1)');
    },
  };
}

export function manTinhMat() {
  const k = khungB3('tinh-mat');

  const manCau = (i) => {
    const c = CAU[i];
    const da_dung = () => docTT('tinh-mat').dung?.includes(c.id);
    const nua = c.hinh.map(([hinh, chu], j) => h('figure', { class: `b3-nua ${j ? 'phai' : 'trai'}` }, hinhB3(hinh), h('figcaption', { text: chu })));
    const moi = h('b', { class: 'b3-canh-moi', text: TINH_MAT.canh_moi });
    const dai = h('div', { class: `b3-cap${c.hoi_sau ? ' giau-ten' : ''}` }, nua[0], moi, nua[1]); // hoi_sau: tên hai nơi đợi em chọn xong mới hiện
    const hoi = h('h2', { text: c.hoi });
    const nhac = loiNhac('mai_gai_dau', TINH_MAT.moi);
    const cl = clap('to');
    const nut_quay = h('button', { type: 'button', class: 'b3-lenh', on: { click: () => chon('quay') } }, hinhB3('tay_quay'), h('span', { text: TINH_MAT.lenh.quay }));
    const nut_cat = h('button', { type: 'button', class: 'b3-lenh cat', on: { click: () => chon('cat') } }, cl.el, nhipHo(TINH_MAT.lenh.cat));
    const hai_lenh = h('div', { class: 'b3-hai-lenh' }, nut_quay, nut_cat);
    const cuoi = i === CAU.length - 1;
    const tiep = nut(cuoi ? TINH_MAT.het_cau : TINH_MAT.tiep, { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to moi-bam', on: () => { luuTT('tinh-mat', { buoc: i + 2 }); ve(); } });
    const hang_nut = h('div', { class: 'hang-nut', hidden: true }, tiep);
    const ly_do = h('div', { class: 'b3-vi-sao' }, h('p', { class: 'n2-cau-hoi', text: TINH_MAT.vi_sao }), nhomChon({ nhan: TINH_MAT.vi_sao, ds: TINH_MAT.ly_do, chon: docTT('tinh-mat')[`v${i + 1}`], lop: 'n2-ba', khi_doi: (id) => {
      luuTT('tinh-mat', { [`v${i + 1}`]: id });
      if (id === c.ly_do) { keu('dung'); nhac.hien('mai_dap_dau', c.vi, 'dung'); } else nhac.hien('mai_gai_dau', TINH_MAT.ly_do_sai);
    } }).el);
    const hienDung = () => {
      if (c.hoi_sau) hoi.textContent = dich(c.hoi_sau);
      dai.classList.remove('giau-ten');
      dai.classList.add(c.dung === 'cat' ? 'tach' : 'lien');
      hai_lenh.replaceWith(ly_do); // bảng không dài thêm, nút đi tiếp vẫn ở chỗ cũ
      const da_noi = docTT('tinh-mat')[`v${i + 1}`] === c.ly_do;
      nhac.hien(c.dung === 'cat' ? 'pai_clap' : 'mai_dap_dau', da_noi ? c.vi : TINH_MAT.dung, 'dung');
      hang_nut.hidden = false;
    };
    const chon = async (lenh) => {
      if (da_dung()) return;
      const tt = docTT('tinh-mat');
      if (!tt[c.id]) luuTT('tinh-mat', { [c.id]: lenh }, { gui: true }); // lần hô đầu tiên, cho Màn hình lớp
      if (lenh === 'cat') { await cl.sap(); rungNhe(dai); }
      if (lenh !== c.dung) {
        keu('sai');
        lac(dai);
        nhac.hien('mai_gai_dau', TINH_MAT.thu_lai);
        return;
      }
      luuTT('tinh-mat', { dung: [...(docTT('tinh-mat').dung || []), c.id] });
      keu('dung');
      hienDung();
      cuonToi(tiep);
    };
    k.ve(h('div', { class: 'b3-hoi-cap' }, h('span', { class: 'n2-lan', text: TINH_MAT.cau_so(i + 1, CAU.length) }), hoi), dai, hai_lenh,
      h('div', { class: 'n2-duoi' }, nhac.el, hang_nut));
    if (da_dung()) hienDung();
  };

  const ket = () => k.xong({
    tieu_de: TINH_MAT.xong, hinh: 'pai_clap', xem_lai: () => { luuTT('tinh-mat', { buoc: 1, dung: [] }); ve(); },
    noi_dung: h('div', { class: 'b3-hai-luat' }, h('p', {}, hinhB3('clap_than'), h('span', { text: TINH_MAT.chot })), h('p', {}, hinhB3('tay_quay'), h('span', { text: TINH_MAT.chot_1 }))),
  });

  const ve = () => {
    const { buoc } = docTT('tinh-mat');
    const so = Number.isInteger(buoc) && buoc >= 1 ? buoc : 1;
    if (so > CAU.length) ket();
    else manCau(so - 1);
  };
  ve();
  return k;
}
