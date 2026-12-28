// Bàn xếp bốn thẻ: bốn ô đánh số và khay thẻ. Kéo thẻ vào ô, hoặc chạm thẻ rồi chạm ô; chạm thẻ rồi chạm thẻ kia để đổi chỗ.
import { THE, CHANG } from '../../noi_dung_b2.js';
import { h } from '../../ui.js';
import { keu } from '../../am_thanh.js';
import { truotCho } from '../../hieu_ung.js';
import { taoKeoTha } from '../../keo_tha.js';
import { CHANG_4 } from '../../buoi2.js';
import { hinhB2 } from './khung_b2.js';

export const mauO = (i) => CHANG[CHANG_4[i]];

// Mặt thẻ: tranh, chữ cái và câu. Tranh cảnh chưa tải được thì dùng hình đồ vật (phu).
export function matThe(x) {
  const anh = hinhB2(x.hinh);
  anh.addEventListener('error', () => {
    if (anh.dataset.phu) return;
    anh.dataset.phu = '1';
    anh.classList.remove('hong');
    anh.classList.add('la-phu');
    anh.src = `img/b2n/${x.phu}.webp`;
  });
  return [anh, h('b', { class: 'n2-chu-cai', text: x.id }), h('span', { class: 'n2-the-chu', text: x.chu })];
}

// o: mã thẻ đang nằm ở từng ô (null: ô trống), bàn sửa thẳng vào mảng này rồi gọi khi_doi.
export function banXep({ o, co_khay = true, khi_doi, khi_chon = () => {}, khi_cham_trong = () => {} }) {
  const the = Object.fromEntries(THE.map((x) => [x.id, h('button', { type: 'button', class: 'n2-the', dataset: { id: x.id }, 'aria-label': `Thẻ ${x.id}: ${x.chu}` }, matThe(x))]));
  const cho = o.map((_, i) => {
    const nen = h('button', { type: 'button', class: 'n2-o-nen', 'aria-label': `Ô ${i + 1}` }, h('span', { text: String(i + 1) }));
    return { nen, el: h('div', { class: 'n2-o', style: { '--mau': mauO(i).nen } }, nen) };
  });
  const khay = h('div', { class: 'n2-khay' });
  const san = h('div', { class: `n2-san${co_khay ? '' : ' rong'}` }, h('div', { class: 'n2-hang-o' }, cho.map((x) => x.el)), co_khay ? khay : null);
  const dat = () => {
    cho.forEach((x, i) => {
      if (o[i]) x.el.append(the[o[i]]);
      x.nen.tabIndex = o[i] ? -1 : 0;
      x.el.classList.toggle('co-the', !!o[i]);
    });
    if (co_khay) for (const x of THE) if (!o.includes(x.id)) khay.append(the[x.id]);
    san.classList.toggle('het-khay', !co_khay || !khay.children.length);
  };
  // Đưa thẻ a vào ô i; ô đang có thẻ khác thì thẻ đó về chỗ cũ của a.
  const vaoO = (a, i) => {
    const cu = o.indexOf(a);
    const b = o[i];
    o[i] = a;
    if (cu >= 0) o[cu] = b;
  };
  const doiCho = (viec, the_keo) => {
    truotCho(Object.values(the), () => {
      the_keo?.classList.remove('dang-keo');
      if (the_keo) the_keo.style.transform = '';
      viec();
      dat();
    });
    keu('lat');
    khi_doi();
  };
  const kt = taoKeoTha({
    goc: san,
    cho_dat: [...cho.map((x, i) => ({ id: String(i), el: x.nen })), ...(co_khay ? [{ id: 'khay', el: khay }] : [])],
    khiDat: (el, dich) => {
      const { id } = el.dataset;
      const i = o.indexOf(id);
      if (dich === 'khay' ? i < 0 : i === Number(dich)) return false;
      doiCho(() => { if (dich === 'khay') o[i] = null; else vaoO(id, Number(dich)); }, el);
      return true;
    },
    khiChon: khi_chon,
    khiChamTrong: (dich) => { if (dich !== 'khay') khi_cham_trong(); },
    khiHaiThe: (a, b) => {
      const [ia, ib] = [o.indexOf(a.dataset.id), o.indexOf(b.dataset.id)];
      if (ia < 0 && ib < 0) return false;
      doiCho(() => { if (ib >= 0) vaoO(a.dataset.id, ib); else vaoO(b.dataset.id, ia); });
      return true;
    },
  });
  Object.values(the).forEach((x) => kt.them(x));
  dat();
  return { el: san, the, cho: cho.map((x) => x.el) };
}
