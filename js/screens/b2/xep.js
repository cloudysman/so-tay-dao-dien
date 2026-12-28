// Hoạt động 2 (slide trang 5 đến 8), từng bước lưu ở b2.xep.tt.buoc:
//   xep    xếp bốn thẻ, bấm Chiếu thử thì rạp chiếu đúng thứ tự em xếp
//   duong  xem đường vui buồn của cậu bé theo thứ tự đó; xếp lại hoặc chốt. App không nói đúng hay sai trước khi thầy chữa
//   cho    chờ thầy chữa trên màn hình lớn
//   thu    thử phá câu chuyện: cất thẻ A, đổi chỗ hai thẻ, rồi chiếu lại
//   nui    bốn thẻ bay lên bốn chặng của ngọn núi
import { XEP, THU_TU_PHIM, CHANG } from '../../noi_dung_b2.js';
import { h, icon, nut } from '../../ui.js';
import { dich } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { cuonToi, itChuyenDong } from '../../hieu_ung.js';
import { chieuBonThe, napHinhB2 } from '../../rap_chieu.js';
import { docTT, luuTT, docO, duThe, theChuyen, CHANG_4 } from '../../buoi2.js';
import { khungB2, loiNhac, nhomChon, hinhB2 } from './khung_b2.js';
import { banXep, matThe } from './ban_xep.js';

const SVG = 'http://www.w3.org/2000/svg';
const svg = (ten, thuoc_tinh, ...con) => {
  const el = document.createElementNS(SVG, ten);
  for (const [k, v] of Object.entries(thuoc_tinh)) el.setAttribute(k, v);
  el.append(...con);
  return el;
};

// Khuôn mặt vui buồn cỡ nhỏ trên đường vui buồn.
function matNho(x, y, vui) {
  const cong = -7 + vui * 4.2;
  return svg('g', { transform: `translate(${x} ${y})`, class: 'n2-mat' },
    svg('circle', { r: 21, fill: vui < 1 ? '#A9C1DE' : vui < 3 ? '#FFE7A8' : '#FFD166', stroke: '#102A43', 'stroke-width': 3.5 }),
    svg('circle', { cx: -7, cy: -4, r: 2.8, fill: '#102A43' }), svg('circle', { cx: 7, cy: -4, r: 2.8, fill: '#102A43' }),
    svg('path', { d: `M-9 ${8 - cong * 0.35} Q0 ${8 + cong} 9 ${8 - cong * 0.35}`, fill: 'none', stroke: '#102A43', 'stroke-width': 3.2, 'stroke-linecap': 'round' }));
}

// Đường vui buồn: một điểm cho mỗi thẻ, nối bằng nét cong; thẻ thiếu (null) để đứt quãng.
export function duongVui(thu_tu) {
  const [W, H] = [640, 220];
  const diem = thu_tu.map((id, i) => (id ? { x: 92 + i * 152, y: 178 - theChuyen(id).vui * 34, vui: theChuyen(id).vui } : null));
  const co = diem.filter(Boolean);
  const net = co.map((d, i) => {
    if (!i) return `M${d.x} ${d.y}`;
    const t = co[i - 1];
    return `C${t.x + 62} ${t.y} ${d.x - 62} ${d.y} ${d.x} ${d.y}`;
  }).join(' ');
  const duong = svg('path', { d: net, fill: 'none', stroke: '#FF7A21', 'stroke-width': 8, 'stroke-linecap': 'round', pathLength: 1, class: 'n2-duong-net' });
  return h('div', { class: 'n2-duong', role: 'img', 'aria-label': `Đường vui buồn theo thứ tự ${thu_tu.map((x) => x || dich('trống')).join(', ')}` },
    h('span', { class: 'n2-duong-chu tren', text: XEP.vui }), h('span', { class: 'n2-duong-chu duoi', text: XEP.buon }),
    svg('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' },
      ...[0, 1, 2].map((i) => svg('line', { x1: 40, x2: W - 20, y1: 40 + i * 70, y2: 40 + i * 70, stroke: '#EBDCC3', 'stroke-width': 3, 'stroke-dasharray': '2 12', 'stroke-linecap': 'round' })),
      duong, ...co.map((d) => matNho(d.x, d.y, d.vui))));
}

export const hangThe = (thu_tu) => h('div', { class: 'n2-hang-the' }, thu_tu.map((id, i) => h('div', { class: `n2-the-nho${id ? '' : ' trong'}`, style: { '--mau': CHANG[CHANG_4[i]].nen } },
  h('i', { class: 'n2-so', text: String(i + 1) }), id ? matThe(theChuyen(id)).slice(0, 2) : h('span', { class: 'n2-hoi-cham', text: '?' }))));

export function manXep() {
  const k = khungB2('xep');
  const luu = (moi, gui) => luuTT('xep', moi, { gui });
  napHinhB2(['nen_rap', ...THU_TU_PHIM.map((id) => theChuyen(id).hinh)]); // nạp sẵn để bấm Chiếu thử là chạy ngay
  const chieu = (thu_tu, khi_thoat) => chieuBonThe({ the: thu_tu.map((id) => (id ? theChuyen(id) : null)), khi_thoat });

  const BUOC = {
    xep() {
      const tt = docTT('xep');
      const o = docO(tt.dang);
      const nhac = loiNhac('pai_noi', XEP.dau);
      const nut_chieu = nut(XEP.chieu_thu, { bieu_tuong: 'player_play', kieu: 'chinh', lop: 'nut-to', on: () => {
        luu({ dang: [...o], lan_1: tt.lan_1 || [...o] });
        chieu(o, () => {
          luu({ buoc: 'duong' });
          ve();
        });
      } });
      const xet = () => {
        const du = !o.includes(null);
        if (du && nut_chieu.disabled) nhac.hien('pai_nhay', XEP.du, 'dung');
        nut_chieu.disabled = !du;
        nut_chieu.classList.toggle('moi-bam', du);
        if (du) cuonToi(nut_chieu);
      };
      const ban = banXep({ o, khi_doi: () => { luu({ dang: [...o] }); xet(); }, khi_cham_trong: () => nhac.hien('mai_chi', XEP.cham_truoc) });
      nut_chieu.disabled = true;
      xet();
      return [ban.el, h('div', { class: 'n2-duoi' }, nhac.el, nut_chieu)];
    },

    duong() {
      const { dang } = docTT('xep');
      const nhac = loiNhac('mai_dua', XEP.da_chieu);
      return [h('section', { class: 'the n2-the-duong' }, duongVui(dang), hangThe(dang)),
        h('div', { class: 'n2-duoi' }, nhac.el, h('div', { class: 'hang-nut' },
          nut(XEP.xep_lai, { bieu_tuong: 'arrows_shuffle', kieu: 'phu', lop: 'nut-to', on: () => { luu({ buoc: 'xep' }); ve(); } }),
          nut(XEP.chot, { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: () => { luu({ chot: [...dang], buoc: 'cho' }, true); keu('dung'); ve(); } })))];
    },

    cho() {
      const { chot, dang } = docTT('xep');
      return [h('section', { class: 'the n2-the-duong n2-da-chot' }, h('p', { class: 'n2-tem' }, icon('check', { co: 22 }), h('span', { text: XEP.em_chot })), hangThe(duThe(chot) ? chot : dang)),
        h('div', { class: 'n2-duoi' }, loiNhac('mai_noi', XEP.cho_thay).el, h('div', { class: 'hang-nut' },
          nut(XEP.xep_lai, { bieu_tuong: 'arrows_shuffle', kieu: 'phu', on: () => { luu({ buoc: 'xep' }); ve(); } }),
          nut(XEP.thay_chua, { bieu_tuong: 'check', kieu: 'phu', lop: 'nut-to', on: () => { luu({ buoc: 'thu' }); ve(); } })))];
    },

    thu() {
      const tt = docTT('xep');
      const o = [...THU_TU_PHIM];
      let da_doi = false;
      const nhac = loiNhac('pai_chi', XEP.bo_hoi);
      const traLoi = nhomChon({ nhan: XEP.bo_hoi, ds: [{ id: 'co', ten: XEP.bo_co }, { id: 'khong', ten: XEP.bo_khong }], chon: tt.bo, lop: 'n2-doi', khi_doi: (id) => {
        luu({ bo: id }, true);
        nhac.hien(id === 'co' ? 'mai_ngo' : 'pai_nhay', id === 'co' ? XEP.bo_co_loi : XEP.bo_khong_loi, 'dung');
        moNui();
      } });
      const phan_hoi = h('div', { class: 'n2-phan-hoi', hidden: !tt.bo }, h('p', { class: 'n2-cau-hoi', text: XEP.bo_hoi }), traLoi.el);
      const nut_bo = nut(XEP.thu_bo, { bieu_tuong: 'player_play', kieu: 'chinh', lop: 'nut-to moi-bam', on: () => {
        chieu(THU_TU_PHIM.map((id) => (id === 'A' ? null : id)), () => {
          if (!k.el.isConnected) return;
          nut_bo.classList.remove('moi-bam');
          phan_hoi.hidden = false;
          cuonToi(phan_hoi);
        });
      } });
      const ban = banXep({ o, co_khay: false, khi_doi: () => {
        da_doi = o.join('') !== THU_TU_PHIM.join('');
        nut_doi.disabled = !da_doi;
        nhac.hien('mai_lup', XEP.doi_hoi);
      } });
      const nut_doi = nut(XEP.doi_nut, { bieu_tuong: 'arrows_shuffle', kieu: 'phu', on: () => chieu(o, () => {
        if (k.el.isConnected) nhac.hien('pai_nghi', XEP.doi_hoi);
      }) });
      nut_doi.disabled = true;
      const nut_nui = nut(XEP.len_nui, { bieu_tuong: 'mountain', kieu: 'chinh', lop: 'nut-to', on: () => { luu({ buoc: 'nui' }); ve(); } });
      const moNui = () => {
        nut_nui.hidden = !docTT('xep').bo;
        if (!nut_nui.hidden) cuonToi(nut_nui);
      };
      nut_nui.hidden = !tt.bo;
      return [h('section', { class: 'the n2-thu' }, h('h2', { text: XEP.thu }), h('p', { class: 'n2-trong-phim', text: XEP.trong_phim(THU_TU_PHIM.join(', ')) }), ban.el,
        h('div', { class: 'hang-nut' }, nut_bo, nut_doi), phan_hoi),
      h('div', { class: 'n2-duoi' }, nhac.el, nut_nui)];
    },

    nui() {
      const moi = !docTT('xep').len_nui;
      const nui = canhNui(moi && !itChuyenDong());
      const xong = () => {
        if (!k.el.isConnected) return;
        luu({ len_nui: true });
        k.xong({ tieu_de: XEP.nui_xong, noi_dung: [canhNui(false), h('p', { class: 'n2-loi-giua', text: XEP.nui })], xem_lai: () => { luu({ buoc: 'xep' }); ve(); } });
      };
      const hen = setTimeout(xong, moi && !itChuyenDong() ? 4200 : 0);
      k.don.add(() => clearTimeout(hen));
      return [nui];
    },
  };

  const ve = () => {
    if (!k.el.isConnected && k.than.hasChildNodes()) return; // rạp đóng sau khi em đã rời màn
    const { buoc = 'xep', dang } = docTT('xep');
    k.ve((duThe(dang) && BUOC[buoc] ? BUOC[buoc] : BUOC.xep)());
  };
  ve();
  return k;
}

// Ngọn núi bốn chặng: mỗi thẻ đứng cạnh lá cờ của chặng. bay: thẻ bay lên lần lượt.
function canhNui(bay) {
  return h('div', { class: `n2-canh-nui${bay ? ' bay' : ''}` }, hinhB2('nen_nui', 'n2-canh-nui-nen'),
    THU_TU_PHIM.map((id, i) => {
      const p = CHANG[CHANG_4[i]];
      const el = h('div', { class: `n2-moc n2-moc-${i + 1}`, style: { '--mau': p.nen, '--tre': `${0.3 + i * 0.85}s` } },
        h('div', { class: 'n2-moc-the' }, matThe(theChuyen(id)).slice(0, 2)), h('p', {}, h('b', { text: String(i + 1) }), h('span', { text: p.ten })));
      if (bay) setTimeout(() => { if (el.isConnected) keuCanh('vut'); }, 300 + i * 850);
      return el;
    }));
}
