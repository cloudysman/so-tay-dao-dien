// Hiệu ứng riêng của buổi 3: hoa mai, hoa đào, đồng xu rơi như pháo giấy; pháo hoa hình bông hoa; cọ phát sáng đi theo chuột và vệt
// sáng theo ngón tay; toa nảy khi rơi xuống ray; màn hình rung nhẹ. Máy bật "giảm chuyển động" thì không cái nào chạy.
import { h, laMayTinh } from './ui.js';
import { itChuyenDong } from './hieu_ung.js';
import { keuCanh } from './tieng_canh.js';

const ngau = (a, b) => a + Math.random() * (b - a);
const HINH_ROI = ['g_mai_1', 'g_dao_1', 'g_xu_1', 'g_mai_2', 'g_dao_2', 'g_xu_2'].map((x) => `img/b3n/${x}.webp`);
const tatChuyenDong = () => itChuyenDong() || !document.body.animate;

// Hoa và đồng xu bung lên từ hai góc dưới màn hình rồi lật nghiêng rơi xuống.
export function phaoTet(so = 54) {
  if (tatChuyenDong()) return;
  const lop = h('div', { class: 'phao-giay b3-phao', 'aria-hidden': 'true' });
  document.body.append(lop);
  const [rong, cao] = [window.innerWidth, window.innerHeight];
  const co = rong < 600 ? 0.7 : 1;
  for (let i = 0; i < so * co; i += 1) {
    const trai = i % 2 === 0;
    const to = ngau(20, 42) * (rong < 600 ? 0.8 : 1);
    const manh = h('img', { src: HINH_ROI[i % HINH_ROI.length], alt: '', style: { width: `${to}px`, left: trai ? '4%' : '96%', top: '92%' } });
    lop.append(manh);
    const x = (trai ? 1 : -1) * ngau(0.02, 0.8) * rong;
    const len = -ngau(0.45, 1) * cao;
    const quay = ngau(-540, 540);
    const lat = ngau(360, 1080);
    manh.animate([
      { transform: 'translate(-50%, 0) scale(0.3)', opacity: 1 },
      { transform: `translate(calc(-50% + ${x * 0.7}px), ${len}px) rotate(${quay * 0.4}deg) rotateY(${lat * 0.4}deg)`, opacity: 1, offset: 0.36, easing: 'cubic-bezier(.4,0,.7,.6)' },
      { transform: `translate(calc(-50% + ${x}px), ${cao * 0.16}px) rotate(${quay}deg) rotateY(${lat}deg)`, opacity: 1 },
    ], { duration: ngau(2400, 3900), delay: ngau(0, 260), easing: 'cubic-bezier(.12,.7,.35,1)', fill: 'both' });
  }
  setTimeout(() => lop.remove(), 4400);
}

// Pháo hoa nở thành bông hoa: mỗi chùm là dải sáu hình, đặt trong o. cho: [[x%, y%, bề rộng %, giây bắt đầu]]; hai chùm liền nhau cách ít
// nhất 0,45 giây để màn hình không chớp quá ba lần mỗi giây. Trả về hàm dọn.
export function phaoHoa(o, cho = [[24, 26, 26, 0], [74, 22, 30, 0.5], [48, 16, 24, 1.05], [86, 36, 20, 1.6], [12, 40, 20, 2.1]]) {
  if (tatChuyenDong()) return () => {};
  const hen = [];
  const cac = cho.map(([x, y, rong, giay], i) => {
    const el = h('div', { class: 'b3-phao-hoa', 'aria-hidden': 'true', style: { left: `${x}%`, top: `${y}%`, width: `${rong}%` } },
      h('i', { style: { backgroundImage: `url("img/b3n/${i % 2 ? 'phao_hoa_mai' : 'phao_hoa_dao'}.webp")` } }));
    hen.push(setTimeout(() => {
      if (!o.isConnected) return;
      o.append(el);
      if (i < 3) keuCanh('phao_hoa');
      el.firstChild.animate([0, 1, 2, 3, 4, 5].map((k) => ({ transform: `translateX(${(-100 * k) / 6}%)`, easing: 'steps(1, end)' })), { duration: 1150, fill: 'forwards' });
      el.animate([{ opacity: 0, transform: 'translate(-50%, -50%) scale(.72)' }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.62 }, { opacity: 0, transform: 'translate(-50%, -46%) scale(1.12)' }], { duration: 1500, fill: 'forwards', easing: 'ease-out' })
        .onfinish = () => el.remove();
    }, giay * 1000));
    return el;
  });
  return () => { hen.forEach(clearTimeout); cac.forEach((x) => x.remove()); };
}

// Màn hình rung nhẹ một cái lúc đóng dấu, lúc clap sập.
export function rungNhe(el) {
  if (tatChuyenDong()) return;
  el.animate([{ transform: 'none' }, { transform: 'translate(3px, 2px)' }, { transform: 'translate(-3px, -1px)' }, { transform: 'translate(1px, 1px)' }, { transform: 'none' }], { duration: 230, easing: 'ease-out' });
}

// Toa rơi từ trên cao xuống ray, nảy hai lần rồi đứng yên. Trả về Promise xong khi toa đã đứng yên.
export function toaRoi(el, cho = 0) {
  if (tatChuyenDong()) return Promise.resolve();
  return el.animate([
    { transform: 'translateY(-150%) rotate(-5deg)', opacity: 0, easing: 'cubic-bezier(.5,0,.85,.5)' },
    { transform: 'translateY(0) scale(1.05, .92)', opacity: 1, offset: 0.48, easing: 'cubic-bezier(.2,.7,.5,1)' },
    { transform: 'translateY(-11%) rotate(1.5deg)', offset: 0.66, easing: 'cubic-bezier(.5,0,.8,.5)' },
    { transform: 'translateY(0) scale(1.02, .97)', offset: 0.82 },
    { transform: 'translateY(-2.5%)', offset: 0.91 },
    { transform: 'none', opacity: 1 },
  ], { duration: 680, delay: cho, fill: 'backwards' }).finished.catch(() => {});
}
export function nay(el) {
  if (tatChuyenDong()) return;
  el.animate([{ transform: 'none' }, { transform: 'translateY(-7%) scale(1.03)', offset: 0.3 }, { transform: 'translateY(0) scale(1.03, .96)', offset: 0.6 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
}

// Cọ phát sáng thay cho con trỏ (chỉ khi dùng chuột) và vệt sáng rơi lại phía sau; trên iPad, điện thoại thì vệt sáng đi theo ngón tay.
// Chỉ bật ở bản đồ và màn ăn mừng, tắt lúc em đọc, viết, vẽ. Trả về hàm dọn.
const LAN = ['lan_1', 'lan_2', 'lan_3'].map((x) => `img/b3n/${x}.webp`);
export function coPhatSang(vung) {
  if (tatChuyenDong()) return () => {};
  const lop = h('div', { class: 'b3-lop-lan', 'aria-hidden': 'true' });
  const cac = Array.from({ length: 16 }, (_, i) => h('img', { src: LAN[i % 3], alt: '', class: 'b3-lan' }));
  const co = laMayTinh() ? h('img', { src: 'img/b3n/co_phep.webp', alt: '', class: 'b3-co' }) : null;
  lop.append(...cac, ...(co ? [co] : []));
  document.body.append(lop);
  let so = 0;
  let cu = { x: -99, y: -99 };
  const di = (e) => {
    const chuot = e.pointerType === 'mouse';
    if (chuot && co) {
      co.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      lop.classList.add('hien');
      vung.classList.add('b3-dung-co');
    }
    if (Math.hypot(e.clientX - cu.x, e.clientY - cu.y) < (chuot ? 22 : 16)) return;
    cu = { x: e.clientX, y: e.clientY };
    const lan = cac[so % cac.length];
    so += 1;
    const to = ngau(0.5, 1.1);
    const [x, y] = [e.clientX + ngau(-7, 7), e.clientY + ngau(-7, 7)];
    lan.getAnimations?.().forEach((a) => a.cancel());
    lan.animate([
      { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${to})`, opacity: 0.95 },
      { transform: `translate(${x + ngau(-14, 14)}px, ${y + ngau(16, 44)}px) translate(-50%, -50%) scale(0) rotate(${ngau(-160, 160)}deg)`, opacity: 0 },
    ], { duration: ngau(520, 860), easing: 'ease-out', fill: 'forwards' });
  };
  const roi = () => { lop.classList.remove('hien'); vung.classList.remove('b3-dung-co'); };
  vung.addEventListener('pointermove', di, { passive: true });
  vung.addEventListener('pointerleave', roi);
  return () => {
    vung.removeEventListener('pointermove', di);
    vung.removeEventListener('pointerleave', roi);
    vung.classList.remove('b3-dung-co');
    lop.remove();
  };
}
