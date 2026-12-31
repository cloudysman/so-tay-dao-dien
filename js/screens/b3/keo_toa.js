// Kéo một toa sang chỗ khác trên tàu: cách thứ hai để đổi chỗ, sau hai nút mũi tên. Chỉ kéo được khi cả tàu nằm gọn trên màn hình; tàu dài
// hơn màn hình thì ngón tay dùng để cuộn. khiTha(x): em thả tay, x là tâm của toa trên màn hình.
const NGUONG = 10; // px: kéo xa hơn chừng này mới tính là kéo

export function keoToa(el, { duocKeo, khiTha }) {
  el.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || !duocKeo()) return;
    let keo = false;
    const di = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      const dx = ev.clientX - e.clientX;
      if (!keo && Math.abs(dx) < NGUONG) return;
      keo = true;
      el.classList.add('dang-keo');
      el.style.transform = `translate(${dx}px, -12px) rotate(${Math.max(-5, Math.min(5, dx / 40))}deg)`;
    };
    const thoi = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      window.removeEventListener('pointermove', di);
      ['pointerup', 'pointercancel'].forEach((x) => window.removeEventListener(x, thoi));
      if (!keo) return;
      const r = el.getBoundingClientRect();
      el.classList.remove('dang-keo');
      el.style.transform = '';
      const boBam = (c) => c.stopImmediatePropagation(); // cú bấm đi liền sau khi thả không tính là chọn toa
      el.addEventListener('click', boBam, { capture: true, once: true });
      setTimeout(() => el.removeEventListener('click', boBam, { capture: true }), 350);
      if (ev.type === 'pointerup') khiTha(r.left + r.width / 2);
    };
    window.addEventListener('pointermove', di);
    ['pointerup', 'pointercancel'].forEach((x) => window.addEventListener(x, thoi));
  });
}
