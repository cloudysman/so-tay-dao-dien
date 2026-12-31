// Bốn ý bay vào bánh chưng khổng lồ, bánh gói lại, rung và bung ra ánh sáng. Chạy một lần, dưới 1,5 giây, chạm vào thì qua ngay.
import { BOI_CANH } from '../../noi_dung_b3.js';
import { h, moLopPhu } from '../../ui.js';
import { itChuyenDong } from '../../hieu_ung.js';
import { keuCanh } from '../../tieng_canh.js';
import { hinhB3 } from './khung_b3.js';

// the: bốn phần tử đang có trên màn, bản sao của chúng bay vào bánh. Trả về Promise xong khi bánh đã bung.
export function goiBanhChung(the) {
  if (itChuyenDong() || !document.body.animate) return Promise.resolve();
  const cho = the.map((x) => x.getBoundingClientRect());
  const lp = moLopPhu('b3-goi-banh', { nhan: BOI_CANH.goi });
  const banh = hinhB3('banh_1', 'b3-banh-to');
  lp.el.append(h('i', { class: 'b3-toa-sang' }), banh);
  const [giua_x, giua_y] = [window.innerWidth / 2, window.innerHeight / 2];
  the.forEach((x, i) => {
    const sao = x.cloneNode(true);
    const r = cho[i];
    sao.removeAttribute('id');
    sao.classList.add('b3-the-bay');
    Object.assign(sao.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    lp.el.append(sao);
    const [dx, dy] = [giua_x - r.left - r.width / 2, giua_y - r.top - r.height / 2];
    sao.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 90}px) scale(.8) rotate(${i % 2 ? 16 : -16}deg)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(${i % 2 ? 40 : -40}deg)`, opacity: 0.2 }],
      { duration: 430, delay: i * 60, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'both' });
  });
  keuCanh('phup');
  return new Promise((ok) => {
    const hen = [];
    const xong = () => {
      hen.forEach(clearTimeout);
      lp.dong();
      ok();
    };
    const doi = (ten, ms, viec) => hen.push(setTimeout(() => {
      banh.src = `img/b3n/${ten}.webp`;
      viec?.();
    }, ms));
    doi('banh_2', 560);
    doi('banh_3', 720, () => {
      keuCanh('leng_keng');
      banh.animate([0, -7, 6, -5, 4, 0].map((g) => ({ transform: `rotate(${g}deg) scale(${1 + Math.abs(g) / 90})` })), { duration: 340 });
    });
    doi('banh_4', 1080, () => {
      lp.el.classList.add('bung');
      keuCanh('bien_hinh');
      banh.animate([{ transform: 'scale(.85)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1.1)' }], { duration: 300, easing: 'ease-out', fill: 'forwards' });
    });
    hen.push(setTimeout(xong, 1460));
    lp.el.addEventListener('click', xong);
  });
}
