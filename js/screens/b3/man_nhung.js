// Màn nhung và đếm ngược 3, 2, 1 như phim nhựa: đếm xong thì hai cánh màn kéo sang hai bên. Nằm trên lớp phủ của phim, phim chờ
// lời hứa mo rồi mới chạy. Chạm vào màn hoặc nút "Xem ngay" thì mở luôn.
import { CHUNG_B3 } from '../../noi_dung_b3.js';
import { h, nut, chanChamTrong } from '../../ui.js';
import { itChuyenDong } from '../../hieu_ung.js';
import { keuCanh } from '../../tieng_canh.js';

const NHIP = 850; // ms cho mỗi số
const KEO = 1300; // ms hai cánh màn kéo ra

export function moManNhung() {
  let bao;
  const mo = new Promise((ok) => { bao = ok; });
  if (itChuyenDong() || !document.body.animate) {
    bao();
    return mo;
  }
  const so = h('b', { class: 'b3-dem-so', text: '3' });
  const [trai, phai] = [h('i', { class: 'b3-nhung trai' }), h('i', { class: 'b3-nhung phai' })];
  const dem = h('div', { class: 'b3-dem', 'aria-hidden': 'true' }, h('i'), so);
  const boQua = nut(CHUNG_B3.xem_ngay, { bieu_tuong: 'chevron_right', kieu: 'phu', lop: 'b3-bo-qua' });
  const el = h('div', { class: 'b3-man-nhung' }, trai, phai, dem, boQua);
  const hen = [];
  let da_keo = false;
  const dong = () => {
    hen.forEach(clearTimeout);
    window.removeEventListener('hashchange', dong);
    el.remove();
    bao();
  };
  const keo = () => {
    if (da_keo) return;
    da_keo = true;
    hen.forEach(clearTimeout);
    dem.remove();
    boQua.remove();
    keuCanh('keo');
    const kieu = { duration: KEO, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' };
    trai.animate([{ transform: 'none' }, { transform: 'translateX(-102%) skewX(4deg)' }], kieu);
    phai.animate([{ transform: 'none' }, { transform: 'translateX(102%) skewX(-4deg)' }], kieu);
    hen.push(setTimeout(bao, KEO * 0.45), setTimeout(dong, KEO));
  };
  document.body.append(el);
  chanChamTrong(el, 500);
  [3, 2, 1].forEach((x, i) => hen.push(setTimeout(() => {
    so.textContent = String(x);
    so.animate([{ transform: 'scale(1.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' });
    keuCanh('dem');
  }, i * NHIP)));
  hen.push(setTimeout(keo, 3 * NHIP));
  el.addEventListener('click', keo);
  window.addEventListener('hashchange', dong);
  return mo;
}
