// Cảnh có kính lúp đi theo ngón tay hoặc chuột: em rê kính tìm chỗ AI vẽ sai, nhấc tay ở đâu là chỉ vào chỗ đó. Dùng ở Giữ, Đổi, Đừng
// (buổi 2) và Soi tranh AI (buổi 3).
import { h } from '../ui.js';

const TO = 2.1; // kính phóng to bao nhiêu lần

// hinh: thẻ img của cảnh; nhan: lời đọc cho trình đọc màn hình; khiChi(x, y): em chỉ vào chỗ (x, y), tính theo tỉ lệ 0 đến 1;
// khiBamPhim(): bấm bằng phím Enter. Trả về { el, kinh }.
export function canhSoi({ hinh, nhan, khiChi, khiBamPhim }) {
  const kinh = h('div', { class: 'n2-kinh', 'aria-hidden': 'true' }, h('i', { style: { backgroundImage: `url("${hinh.getAttribute('src')}")` } }));
  const el = h('button', { type: 'button', class: 'n2-canh-soi', 'aria-label': nhan }, hinh, kinh);
  const viTri = (e) => {
    const r = el.getBoundingClientRect();
    return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)), r];
  };
  const di = (e) => {
    const [x, y, r] = viTri(e);
    const rk = kinh.offsetWidth / 2;
    kinh.style.transform = `translate(${x * r.width - rk}px, ${y * r.height - rk - (e.pointerType === 'mouse' ? 0 : rk * 0.75)}px)`;
    Object.assign(kinh.firstChild.style, { backgroundSize: `${r.width * TO}px ${r.height * TO}px`, backgroundPosition: `${rk - x * r.width * TO}px ${rk - y * r.height * TO}px` });
    kinh.classList.add('hien');
  };
  let cham = false;
  el.addEventListener('pointermove', di);
  el.addEventListener('pointerdown', (e) => {
    cham = true;
    el.setPointerCapture?.(e.pointerId);
    di(e);
  });
  el.addEventListener('pointerup', (e) => {
    if (!cham) return;
    cham = false;
    const [x, y] = viTri(e); // kéo kính tới đâu, nhấc tay ở đó
    khiChi(x, y);
  });
  el.addEventListener('click', (e) => { if (!e.detail) khiBamPhim(); });
  return { el, kinh };
}
