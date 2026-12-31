// Không bỏ lỡ cú chạm nào của em. Em ấn nút hơi lâu, hay máy đang bận, thì có lúc trình duyệt chỉ báo nhấc tay
// (pointerup) mà không gửi click: nút nằm im như hỏng. Nhấc tay ngay trên nút vừa chạm mà CHO_CLICK sau vẫn chưa thấy
// click thì bấm thay, đúng một lần. Không bấm thay khi ngón tay đã trượt đi, khi có thêm ngón thứ hai, khi cú chạm chỉ
// để dừng trang đang cuộn. Cú bấm thay có detail = 1 như chạm thật, nên các chỗ chặn chạm đúp (ui.js) vẫn chặn được.
const NUT = 'button, a[href], summary';
const CHO_CLICK = 200; // ms; click thật thường tới sau vài ms
const LECH = 12; // px: trượt xa hơn chừng này là kéo, không phải chạm
const SAU_CUON = 200; // ms

let cham = null; // ngón tay đang đặt trên một nút: { id, el, x, y }
let cho = null; // cú chạm đã nhấc tay, chưa thấy click: { el, hen }
let vua_bam_thay = false; // click thật tới muộn sau cú bấm thay thì bỏ
let luc_cuon = -Infinity;

const boCho = () => {
  clearTimeout(cho?.hen);
  cho = null;
};

const bamThay = () => {
  const { el } = cho;
  boCho();
  if (!el.isConnected || el.disabled) return;
  vua_bam_thay = true;
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, detail: 1 }));
};

window.addEventListener('scroll', () => { luc_cuon = performance.now(); }, { capture: true, passive: true });

window.addEventListener('pointerdown', (e) => {
  if (cho) bamThay(); // em bấm tiếp nút khác rất nhanh: cú trước vẫn được tính
  vua_bam_thay = false;
  const el = e.isPrimary && e.pointerType !== 'mouse' && performance.now() - luc_cuon > SAU_CUON ? e.target.closest?.(NUT) : null;
  cham = el ? { id: e.pointerId, el, x: e.clientX, y: e.clientY } : null;
}, true);

window.addEventListener('pointerup', (e) => {
  const c = cham;
  cham = null;
  if (c?.id !== e.pointerId || Math.hypot(e.clientX - c.x, e.clientY - c.y) > LECH) return;
  cho = { el: c.el, hen: setTimeout(bamThay, CHO_CLICK) };
}, true);

window.addEventListener('pointercancel', () => { cham = null; }, true);

window.addEventListener('click', (e) => {
  if (!e.isTrusted) return;
  // Màn vừa cuộn hay đổi chỗ các nút ngay lúc em nhấc tay: click rơi vào nút khác nằm dưới ngón tay thì bỏ, nút em đã chạm được bấm thay.
  const lac = cho && e.detail > 0 && cho.el.isConnected && !cho.el.contains(e.target);
  if (lac || (vua_bam_thay && e.detail > 0)) {
    e.stopImmediatePropagation();
    e.preventDefault();
  }
  if (!lac) boCho();
}, true);
