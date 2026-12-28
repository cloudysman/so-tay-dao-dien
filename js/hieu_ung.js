// Hiệu ứng dùng chung của các trò chơi: pháo giấy, lấp lánh, lắc nhẹ, xáo thứ tự.
// Máy bật "giảm chuyển động" thì bỏ pháo giấy và lấp lánh; các chuyển động khác chạy tức thì.
import { h } from './ui.js';

const MAU = ['#FF7A21', '#FFD166', '#2EC4B6', '#EF476F', '#3A86FF', '#102A43'];

export const itChuyenDong = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const ngauNhien = (a, b) => a + Math.random() * (b - a);

// Xáo thứ tự (Fisher-Yates), trả về mảng mới.
export function xao(ds) {
  const a = [...ds];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Chạy một chuyển động Web Animations; trả về Promise xong khi chạy xong (giảm chuyển động thì xong ngay).
export function chuyenDong(el, khung, ms, easing = 'cubic-bezier(.2,.8,.2,1)') {
  if (itChuyenDong() || !el.animate) return Promise.resolve();
  return el.animate(khung, { duration: ms, easing, fill: 'forwards' }).finished.catch(() => {});
}

// Đổi bố cục có trượt: ghi chỗ đang đứng của các phần tử, chạy doi() (đổi chỗ trong trang), rồi cho từng phần tử trượt từ
// chỗ cũ tới chỗ mới. Thẻ vừa kéo tới đâu thì trượt tiếp từ đó.
export function truotCho(els, doi, ms = 260) {
  const cu = new Map(els.map((el) => [el, el.getBoundingClientRect()]));
  doi();
  if (itChuyenDong() || !document.body.animate) return;
  for (const [el, a] of cu) {
    if (!el.isConnected || !a.width) continue;
    const b = el.getBoundingClientRect();
    const [dx, dy] = [a.left + a.width / 2 - b.left - b.width / 2, a.top + a.height / 2 - b.top - b.height / 2];
    if (Math.hypot(dx, dy) < 1) continue;
    const truot = el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${a.width / b.width})`, zIndex: 5 }, { transform: 'none', zIndex: 5 }],
      { duration: ms, easing: 'cubic-bezier(.2,.8,.2,1)' });
    el.style.pointerEvents = 'none'; // đang trượt thì không nhận chạm: em chạm vào ô nằm dưới thẻ vẫn trúng ô
    truot.onfinish = truot.oncancel = () => { el.style.pointerEvents = ''; };
  }
}

// Màn nhỏ: phần vừa hiện nằm ngoài mép màn hình thì cuộn vừa đủ cho em thấy; đang thấy trọn thì đứng yên.
export const cuonToi = (el) => el.scrollIntoView({ block: 'nearest', behavior: itChuyenDong() ? 'auto' : 'smooth' });

export function lac(el) {
  el.classList.remove('lac');
  void el.offsetWidth; // chạy lại hiệu ứng nếu đang lắc
  el.classList.add('lac');
  setTimeout(() => el.classList.remove('lac'), 520);
}

// Pháo giấy bung từ giữa màn hình rồi rơi xuống.
export function phaoGiay(so = 90) {
  if (itChuyenDong() || !document.body.animate) return;
  const lop = h('div', { class: 'phao-giay', 'aria-hidden': 'true' });
  document.body.append(lop);
  const rong = window.innerWidth;
  const cao = window.innerHeight;
  for (let i = 0; i < so; i += 1) {
    const w = ngauNhien(8, 15);
    const hh = w * ngauNhien(0.4, 1);
    const manh = h('i', {
      style: {
        width: `${w}px`, height: `${hh}px`, marginLeft: `${-w / 2}px`, marginTop: `${-hh / 2}px`,
        background: MAU[i % MAU.length], borderRadius: i % 3 === 0 ? '50%' : '2px', left: `${rong / 2}px`, top: `${cao * 0.42}px`,
      },
    });
    lop.append(manh);
    const goc = ngauNhien(0, Math.PI * 2);
    const xa = ngauNhien(0.15, 0.55) * Math.max(rong, cao);
    const x = Math.cos(goc) * xa;
    const y = Math.sin(goc) * xa * 0.7 - cao * 0.12;
    const quay = ngauNhien(-720, 720);
    manh.animate([
      { transform: 'translate(0, 0) scale(0.2)', opacity: 1 },
      { transform: `translate(${x}px, ${y}px) rotate(${quay / 2}deg)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${x * 1.15}px, ${y + cao * 0.75}px) rotate(${quay}deg)`, opacity: 0 },
    ], { duration: ngauNhien(1800, 2800), easing: 'cubic-bezier(.15,.6,.35,1)', fill: 'forwards' });
  }
  setTimeout(() => lop.remove(), 3000);
}

// Vài ngôi sao nhỏ toả ra quanh một phần tử.
export function lapLanh(el, so = 10) {
  if (itChuyenDong() || !el?.animate) return;
  const r = el.getBoundingClientRect();
  const lop = h('div', { class: 'phao-giay', 'aria-hidden': 'true' });
  document.body.append(lop);
  for (let i = 0; i < so; i += 1) {
    const sao = h('i', { class: 'lap-lanh', style: { left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px`, background: MAU[i % 4] } });
    lop.append(sao);
    const goc = (i / so) * Math.PI * 2 + ngauNhien(-0.2, 0.2);
    const xa = Math.max(r.width, r.height) * ngauNhien(0.45, 0.75);
    sao.animate([
      { transform: 'translate(-50%, -50%) scale(0)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(goc) * xa}px), calc(-50% + ${Math.sin(goc) * xa}px)) scale(1) rotate(90deg)`, opacity: 1, offset: 0.6 },
      { transform: `translate(calc(-50% + ${Math.cos(goc) * xa * 1.15}px), calc(-50% + ${Math.sin(goc) * xa * 1.15}px)) scale(0) rotate(180deg)`, opacity: 0 },
    ], { duration: ngauNhien(650, 950), easing: 'ease-out', fill: 'forwards' });
  }
  setTimeout(() => lop.remove(), 1100);
}
