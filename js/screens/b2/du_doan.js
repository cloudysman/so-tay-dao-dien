// Hoạt động 1 (slide trang 4): phim dừng hai lần, em đoán chuyện sắp xảy ra. Không chấm đúng sai, đổi ý lúc nào cũng được.
import { DU_DOAN } from '../../noi_dung_b2.js';
import { h, nut } from '../../ui.js';
import { cuaEm } from '../../dich.js';
import { cuonToi, lapLanh } from '../../hieu_ung.js';
import { docTT, luuTT } from '../../buoi2.js';
import { khungB2, loiNhac, nhomChon, oViet, hinhB2 } from './khung_b2.js';

const Y = { id: 'y', ten: DU_DOAN.y_khac, hinh: 'dd_y' };

export function manDuDoan() {
  const k = khungB2('du-doan');

  const cauHoi = (c, so) => {
    const { hoi, nhac, chon } = DU_DOAN[c];
    const tt = docTT('du-doan');
    const nhac_el = loiNhac(so === 1 ? 'pai_nghi' : 'mai_ngo', nhac);
    const tiep = nut(so === 1 ? DU_DOAN.dung_2 : DU_DOAN.xem_het, { bieu_tuong: so === 1 ? 'player_pause' : 'check', kieu: 'chinh', lop: 'nut-to', on: () => {
      luuTT('du-doan', { buoc: so + 1 });
      ve();
    } });
    const o_y = h('div', { class: 'n2-o-y', hidden: tt[c] !== 'y' }, oViet({
      nhan: hoi, goi_y: DU_DOAN.o_y_khac, ngan: true, dai: 80, gia_tri: tt[`${c}_y`] || '', khi_go: (chu) => luuTT('du-doan', { [`${c}_y`]: chu }),
    }));
    const datTiep = (co) => {
      tiep.disabled = !co;
      tiep.classList.toggle('moi-bam', co);
    };
    datTiep(!!tt[c]);
    const nhom = nhomChon({ nhan: hoi, ds: [...chon, Y], chon: tt[c], lop: `n2-doan n2-doan-${chon.length + 1}`, khi_doi: (id, the) => {
      luuTT('du-doan', { [c]: id }, { gui: true });
      o_y.hidden = id !== 'y';
      if (id === 'y') o_y.firstChild.focus();
      nhac_el.hien('pai_nhay', DU_DOAN.da_doan, 'dung');
      lapLanh(the, 7);
      datTiep(true);
      if (id !== 'y') cuonToi(tiep);
    } });
    return [
      h('div', { class: 'n2-hoi' }, hinhB2(so === 1 ? 'dd_hop' : 'cho_buon', `n2-hoi-hinh${so === 1 ? ' rung' : ''}`),
        h('div', {}, h('p', { class: 'n2-lan', text: DU_DOAN.lan(so) }), h('h2', { text: hoi }))),
      nhom.el, o_y,
      h('div', { class: 'n2-duoi' }, nhac_el.el, h('div', { class: 'hang-nut' }, so === 2 ? nut('Câu trước', { bieu_tuong: 'arrow_left', kieu: 'phu', on: () => { luuTT('du-doan', { buoc: 1 }); ve(); } }) : null, tiep)),
    ];
  };

  const ket = () => {
    const tt = docTT('du-doan');
    const o = (c, so) => {
      const x = [...DU_DOAN[c].chon, Y].find((y) => y.id === tt[c]);
      return x ? h('div', { class: 'n2-da-doan' }, hinhB2(x.hinh), h('p', {}, h('small', { text: DU_DOAN.lan_doan(so) }), h('b', {}, x.id === 'y' && tt[`${c}_y`]?.trim() ? cuaEm(tt[`${c}_y`].trim()) : x.ten))) : null;
    };
    k.xong({ tieu_de: DU_DOAN.xong, noi_dung: h('div', { class: 'n2-hang-doan' }, o('c1', 1), o('c2', 2)), xem_lai: () => { luuTT('du-doan', { buoc: 1 }); ve(); } });
  };

  const ve = () => {
    const { buoc } = docTT('du-doan');
    const so = [1, 2, 3].includes(buoc) ? buoc : 1;
    if (so === 3) ket();
    else k.ve(cauHoi(`c${so}`, so));
  };
  ve();
  return k;
}
