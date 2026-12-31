// Hoạt động 2 (slide trang 5 đến 7): hộ chiếu mở ra bốn nơi trong phim Mr. Indifferent, em đóng dấu tên nơi lên đúng tranh. Tranh đang hỏi
// sáng viền: em chỉ cần chạm một con dấu; kéo dấu vào tranh khác cũng được. Đủ bốn dấu thì xong, ghép việc vào từng nơi là phần chơi thêm.
import { HO_CHIEU, CHUNG_B3 } from '../../noi_dung_b3.js';
import { h, nut } from '../../ui.js';
import { keuCanh } from '../../tieng_canh.js';
import { chuyenDong, xao } from '../../hieu_ung.js';
import { rungNhe } from '../../hieu_ung_b3.js';
import { docTT, luuTT } from '../../buoi3.js';
import { datThe } from './dat_the.js';
import { khungB3, loiNhac, hinhB3 } from './khung_b3.js';

const { noi: NOI, nhu: NHU } = HO_CHIEU;
const daCo = (khoa) => {
  const v = docTT('ho-chieu')[khoa];
  return Array.isArray(v) ? NOI.map((x) => x.id).filter((id) => v.includes(id)) : [];
};

// Hai trang hộ chiếu, mỗi trang hai tranh. o(x): phần nằm trên tranh của nơi x (dấu mực, thẻ việc).
function hoChieu({ o, the = 'button', mo = false }) {
  const cac = NOI.map((x) => h(the, { ...(the === 'button' && { type: 'button', 'aria-label': `Tranh ${NOI.indexOf(x) + 1}` }), class: 'b3-hc-o', dataset: { id: x.id } }, hinhB3(x.hinh, 'b3-hc-anh'), h('span', { class: 'b3-hc-tren' }, o(x))));
  const trang = (ben, ds) => h('div', { class: `b3-hc-trang ${ben}` }, hinhB3(`ho_chieu_${ben}`, 'b3-hc-nen'), ds);
  return { el: h('div', { class: `b3-ho-chieu${mo ? ' mo' : ''}` }, trang('trai', cac.slice(0, 2)), trang('phai', cac.slice(2))), cac };
}
const dauMuc = (id) => [hinhB3(`dau_${id}`, 'b3-dau-muc'), h('b', { class: 'b3-hc-ten', text: NOI.find((x) => x.id === id).ten })];

export function manHoChieu() {
  const k = khungB3('ho-chieu');
  let vua_vao = true;

  // Một lượt đặt thẻ lên bốn tranh. khoa: nơi ghi kết quả; lop: lớp CSS của thẻ và khay; ds: các thẻ; matThe: mặt thẻ; o: phần nằm trên tranh
  // đã xong; dat(o, id): hiệu ứng khi đúng; dung, sai: lời nhắc.
  const banDat = ({ khoa, lop, ds, matThe, o, dat, nhac_dau, dung, sai, nut_them = null }) => {
    const co = daCo(khoa);
    const hc = hoChieu({ o: (x) => (co.includes(x.id) ? o(x.id) : null), mo: vua_vao });
    vua_vao = false;
    const nhac = loiNhac('mai_gio_dau', nhac_dau);
    const the = xao(ds).map((x) => h('button', { type: 'button', class: `b3-the-dat ${lop}`, dataset: { id: x.id } }, matThe(x)));
    const goc = h('div', { class: 'b3-ban-dat' }, hc.el, h('div', { class: `b3-khay ${lop}` }, the));
    datThe({
      goc, the, co, o: hc.cac.map((el) => ({ id: el.dataset.id, el })),
      khiDung: (el, id, moi) => {
        luuTT('ho-chieu', { [khoa]: moi }, { gui: true });
        dat(el, id);
        nhac.hien('mai_dap_dau', dung[moi.length - 1], 'dung');
      },
      khiSai: () => nhac.hien('mai_gai_dau', sai),
      khiDu: () => setTimeout(() => { if (goc.isConnected) sang(3); }, 1500),
    });
    k.ve(goc, h('p', { class: 'n2-nguon b3-goi-y', text: HO_CHIEU.goi_y }), h('div', { class: 'n2-duoi' }, nhac.el, nut_them && h('div', { class: 'hang-nut' }, nut_them)));
  };
  const sang = (buoc) => {
    luuTT('ho-chieu', { buoc });
    ve();
  };

  // Con dấu gỗ bay tới, dập xuống tranh rồi để lại dấu mực.
  const dapDau = (o, id) => {
    const tren = o.querySelector('.b3-hc-tren');
    const go = hinhB3('con_dau', 'b3-dau-go');
    tren.append(go);
    chuyenDong(go, [{ transform: 'translateY(-130%) rotate(14deg)', opacity: 0 }, { transform: 'translateY(-60%) rotate(6deg)', opacity: 1, offset: 0.45 }, { transform: 'translateY(0)', opacity: 1, offset: 0.8 }, { transform: 'translateY(0) scale(1.04, .94)', opacity: 1 }], 380, 'ease-in').then(() => {
      keuCanh('cop');
      rungNhe(o.closest('.b3-ho-chieu'));
      tren.replaceChildren(...dauMuc(id));
      tren.firstChild.classList.add('vua-dap');
    });
  };

  const dongDau = () => banDat({
    khoa: 'dau', lop: 'con-dau', ds: [...NOI, ...NHU], matThe: (x) => [hinhB3('con_dau'), h('span', { text: x.ten })], o: dauMuc, dat: dapDau,
    nhac_dau: HO_CHIEU.nhac, dung: HO_CHIEU.dung, sai: HO_CHIEU.sai,
  });
  const viecCua = (id) => h('span', { class: 'b3-hc-viec', text: NOI.find((x) => x.id === id).viec });
  const ghepViec = () => banDat({
    khoa: 'viec', lop: 'viec', ds: NOI, matThe: (x) => h('span', { text: x.viec }), o: viecCua, dat: (o, id) => { o.querySelector('.b3-hc-tren').replaceChildren(viecCua(id)); keuCanh('cop'); },
    nhac_dau: HO_CHIEU.nhac_viec, dung: HO_CHIEU.dung, sai: HO_CHIEU.sai_viec,
    nut_them: nut(CHUNG_B3.bo_qua, { bieu_tuong: 'chevron_right', lop: 'nut-to', on: () => sang(3) }),
  });

  const ket = () => {
    const viec = daCo('viec').length === 4;
    k.xong({
      tieu_de: HO_CHIEU.xong, hinh: 'mai_dap_dau', xem_lai: () => { luuTT('ho-chieu', { dau: [], viec: [] }); vua_vao = true; sang(1); },
      noi_dung: [hoChieu({ the: 'div', o: (x) => (viec ? [...dauMuc(x.id), viecCua(x.id)] : dauMuc(x.id)) }).el,
        h('div', { class: 'b3-chot' }, h('p', { text: HO_CHIEU.chot }), viec ? null : nut(HO_CHIEU.them_viec, { bieu_tuong: 'plus', on: () => sang(2) }))],
    });
  };

  const ve = () => {
    const { buoc } = docTT('ho-chieu');
    if (buoc === 3 && daCo('dau').length === 4) ket();
    else if (buoc === 2) ghepViec();
    else dongDau();
  };
  ve();
  return k;
}
