// Bước 2 của Bối cảnh (slide trang 25): soi cặp tranh mẫu của Pai và Mai. Em rê kính lúp tìm ba chỗ AI vẽ khác ý, rồi đặt ba thẻ vào Giữ, Đổi,
// Đừng; tranh đã sửa hiện ra. Làm được ngay ở lớp, không phải chờ ảnh AI của em.
import { BOI_CANH } from '../../noi_dung_b3.js';
import { h, icon, nut } from '../../ui.js';
import { dich } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { chuyenDong, cuonToi, lac, lapLanh, xao } from '../../hieu_ung.js';
import { docTT, luuTT } from '../../buoi3.js';
import { canhSoi } from '../kinh_lup.js';
import { hinhB3, loiNhac } from './khung_b3.js';
import { datThe } from './dat_the.js';

// Ba điều AI vẽ khác ý, mỗi điều là vài hình bầu dục [x, y, rx, ry] theo tỉ lệ của tranh phong_sai.
const CHO_SAI = [
  { id: 'thong', vung: [[0.21, 0.42, 0.115, 0.36], [0.495, 0.65, 0.19, 0.14]] },
  { id: 'ghe', vung: [[0.085, 0.75, 0.09, 0.26], [0.9, 0.75, 0.09, 0.26]] },
  { id: 'tuyet', vung: [[0.55, 0.24, 0.2, 0.22]] },
];
const trung = ([cx, cy, rx, ry], x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const HINH_THE = { giu: 'd_bao_li_xi', doi: 'd_ghe', dung: 'bao_1' };
const TAY = { giu: 'b2n/tay_giu', doi: 'b2n/tay_doi', dung: 'b2n/tay_dung' };

// Hai tranh cạnh nhau, dùng cả ở màn kết.
export const capTranh = (ds) => h('div', { class: 'b3-cap-tranh' }, ds.map(([hinh, chu]) => h('figure', {}, typeof hinh === 'string' ? hinhB3(hinh, '', chu) : hinh, h('figcaption', { text: chu }))));

export function manSoi(k, khi_xong) {
  const buocSoi = () => {
    let thay = CHO_SAI.map((x) => x.id).filter((id) => docTT('boi-canh').soi?.includes(id));
    const nhac = loiNhac('mai_gai_dau', BOI_CANH.soi_nhac);
    const tiep = nut(BOI_CANH.soi_tiep, { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to', on: () => { luuTT('boi-canh', { soi_xong: true }); buocBa(); } });
    const dem = h('b', { class: 'b3-dem-soi' });
    const nhan = CHO_SAI.map(() => h('li', {})); // ba nhãn, mỗi chỗ em tìm ra thì hiện một
    const hoi = h('h2', { class: 'n2-cau-to', text: BOI_CANH.soi });
    const danhDau = () => {
      canh.querySelectorAll('.b3-vong-sai').forEach((x) => x.remove());
      CHO_SAI.filter((x) => thay.includes(x.id)).forEach((x) => x.vung.forEach(([cx, cy, rx, ry]) => canh.append(h('i', { class: 'b3-vong-sai', style: { left: `${(cx - rx) * 100}%`, top: `${(cy - ry) * 100}%`, width: `${rx * 200}%`, height: `${ry * 200}%` } }))));
      dem.textContent = `${thay.length}/${CHO_SAI.length}`;
      nhan.forEach((el, i) => {
        const co = thay[i];
        el.classList.toggle('co', !!co);
        el.replaceChildren(co ? icon('check', { co: 20 }) : '', h('span', { text: co ? BOI_CANH.soi_ten[co] : '?' }));
      });
      tiep.disabled = thay.length < CHO_SAI.length;
      tiep.classList.toggle('moi-bam', !tiep.disabled);
      hoi.classList.toggle('da-tra-loi', !tiep.disabled);
    };
    const nhanRa = (id) => {
      thay = [...thay, id];
      luuTT('boi-canh', { soi: thay });
      danhDau();
      keu('dung');
      lapLanh(canh, 8);
      const cau = BOI_CANH.soi_dung[CHO_SAI.findIndex((x) => x.id === id)];
      nhac.hien('mai_dap_dau', thay.length === CHO_SAI.length ? [cau, BOI_CANH.soi_du] : cau, 'dung');
      if (thay.length === CHO_SAI.length) cuonToi(tiep);
    };
    const { el: canh, kinh } = canhSoi({
      hinh: hinhB3('phong_sai'), nhan: BOI_CANH.soi_nhac, khiBamPhim: () => { const x = CHO_SAI.find((y) => !thay.includes(y.id)); if (x) nhanRa(x.id); },
      khiChi: (x, y) => {
        const dung = CHO_SAI.find((c) => !thay.includes(c.id) && c.vung.some((v) => trung(v, x, y)));
        if (dung) { nhanRa(dung.id); return; }
        if (CHO_SAI.some((c) => c.vung.some((v) => trung(v, x, y)))) return; // chỗ em đã thấy
        lac(kinh);
        nhac.hien('mai_gai_dau', BOI_CANH.soi_sai);
      },
    });
    danhDau();
    k.ve(k.buoc(), hoi,
      h('div', { class: 'b3-soi' }, h('figure', { class: 'b3-soi-muon' }, h('figcaption', { text: BOI_CANH.soi_muon }), h('p', { text: BOI_CANH.muon_y }), hinhB3('phong_phac', '', BOI_CANH.soi_muon)),
        h('div', { class: 'n2-soi' }, h('div', { class: 'b3-soi-dau' }, h('span', { text: BOI_CANH.soi_nhan }), dem), canh, h('ul', { class: 'b3-soi-ten' }, nhan))),
      h('div', { class: 'n2-duoi' }, nhac.el, h('div', { class: 'hang-nut' }, nut(BOI_CANH.bo_qua_soi, { kieu: 'phu', on: khi_xong }), tiep)));
  };

  // Ba thẻ vào ba ô Giữ, Đổi, Đừng; đủ ba thì tranh đã sửa hiện ra.
  const buocBa = () => {
    const co = BOI_CANH.ba.map((x) => x.id).filter((id) => docTT('boi-canh').ba?.includes(id));
    const nhac = loiNhac('pai_gai_dau', BOI_CANH.ba_nhac);
    const o = BOI_CANH.ba.map((x) => ({ id: x.id, el: h('button', { type: 'button', class: `b3-o-ba ${x.id}${co.includes(x.id) ? ' xong' : ''}` }, hinhB3(TAY[x.id]), h('b', { text: x.hoi }), h('span', { class: 'b3-o-dap', text: co.includes(x.id) ? x.chon : '' })) }));
    const the = xao(BOI_CANH.ba).map((x) => h('button', { type: 'button', class: 'b3-the-dat ba', dataset: { id: x.id } }, hinhB3(HINH_THE[x.id]), h('span', { text: x.chon })));
    const tranh = hinhB3(co.length === 3 ? 'phong_dung' : 'phong_sai');
    const nhan = h('figcaption', { text: co.length === 3 ? BOI_CANH.da_sua : BOI_CANH.luc_dau });
    const tiep = nut(BOI_CANH.xem_cua_em, { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to', on: khi_xong });
    tiep.disabled = co.length < 3;
    const goc = h('div', { class: 'b3-ban-ba' }, h('figure', { class: 'b3-tranh-ba' }, tranh, nhan), h('div', {}, h('div', { class: 'b3-ba-o' }, o.map((x) => x.el)), h('div', { class: 'b3-khay ba' }, the)));
    datThe({
      goc, o, the, co,
      khiDung: (el, id, moi) => {
        luuTT('boi-canh', { ba: moi }, { gui: true });
        el.classList.add('xong');
        el.querySelector('.b3-o-dap').textContent = dich(BOI_CANH.ba.find((x) => x.id === id).chon);
        keuCanh('cop');
        nhac.hien('mai_dap_dau', BOI_CANH.ba_dung[moi.length - 1], 'dung');
      },
      khiSai: () => nhac.hien('mai_gai_dau', BOI_CANH.ba_sai),
      khiDu: () => {
        chuyenDong(tranh, [{ opacity: 1 }, { opacity: 0.1 }], 260).then(() => {
          tranh.src = 'img/b3n/phong_dung.webp';
          nhan.replaceChildren(h('span', { text: BOI_CANH.da_sua }));
          tranh.getAnimations?.().forEach((a) => a.cancel());
          chuyenDong(tranh, [{ opacity: 0.1, transform: 'scale(1.04)' }, { opacity: 1, transform: 'none' }], 420);
          keuCanh('bien_hinh');
          lapLanh(tranh, 14);
        });
        nhac.hien('hai_ban_mung', BOI_CANH.quyet, 'dung');
        tiep.disabled = false;
        tiep.classList.add('moi-bam');
        cuonToi(tiep);
      },
    });
    k.ve(k.buoc(), h('h2', { class: 'n2-cau-to', text: BOI_CANH.soi }), goc, h('div', { class: 'n2-duoi' }, nhac.el, h('div', { class: 'hang-nut' }, tiep)));
  };

  if (docTT('boi-canh').soi_xong) buocBa();
  else buocSoi();
}
