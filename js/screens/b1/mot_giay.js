// 1 giây phim = 24 tranh: 24 tranh đầu của phim thử (www/img/mot_giay). Nút Phát chạy 24 tranh trong đúng 1 giây,
// sáng số tranh đang chạy; chạm một tranh nhỏ để xem to. Dùng ở bước cuối Túi mù, sau phần soi lỗi.
import { h, nut } from '../../ui.js';
import { dich } from '../../dich.js';

const anhHinh = (n) => `img/mot_giay/hinh_${String(n).padStart(2, '0')}.jpg`;

// so_hinh: số tranh trong 1 giây; nguon: dòng ghi nguồn hình. Trả về { el, dung }.
export function motGiay({ so_hinh: N, nguon }) {
  const hinh = Array.from({ length: N }, (_, j) => Object.assign(new Image(), { src: anhHinh(j + 1) }));
  const canvas = h('canvas', { class: 'mg-canvas', width: 480, height: 270, role: 'img', 'aria-label': 'Phim thử: Pai trượt ván' });
  const ctx = canvas.getContext('2d');
  const so = h('span', { class: 'mg-so' });
  const vach = h('span', { class: 'mg-vach' });
  let raf = null;
  let dang = 0;

  const nut_phat = nut('Phát 1 giây phim', { bieu_tuong: 'player_play', kieu: 'chinh', lop: 'nut-to', on: () => phat() });
  const o = hinh.map((_, j) => h('button', { type: 'button', class: 'mg-o', 'aria-label': `Tranh ${j + 1}` },
    h('img', { src: anhHinh(j + 1), alt: '', draggable: 'false' }), h('span', { text: String(j + 1) })));

  const ve = (n) => {
    dang = n;
    const img = hinh[n - 1];
    if (img.complete && img.naturalWidth) ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    so.textContent = dich(`Tranh ${n}/${N}`);
    o.forEach((b, j) => b.classList.toggle('dang', j === n - 1));
  };
  const dung = () => {
    cancelAnimationFrame(raf);
    raf = null;
    nut_phat.disabled = false;
  };
  o.forEach((b, j) => b.addEventListener('click', () => {
    dung();
    ve(j + 1);
  }));

  async function phat() {
    dung();
    nut_phat.disabled = true;
    await Promise.all(hinh.map((img) => img.decode?.().catch(() => {})));
    const t0 = performance.now();
    const buoc = (t) => {
      // Mốc thời gian requestAnimationFrame đưa vào có thể sớm hơn t0 (đo bằng performance.now() ngay trước đó)
      // một chút: không để ms âm, kẻo số tranh về 0, vòng phát dừng giữa chừng và nút Phát bị khoá
      const ms = Math.max(0, t - t0);
      const n = Math.min(N, Math.floor(ms / (1000 / N)) + 1);
      if (n !== dang) ve(n);
      vach.style.width = `${Math.min(100, ms / 10)}%`;
      if (ms < 1000) {
        raf = requestAnimationFrame(buoc);
        return;
      }
      vach.style.width = '100%';
      ve(N);
      dung();
    };
    ve(1);
    raf = requestAnimationFrame(buoc);
  }
  hinh[0].decode?.().then(() => { if (!dang) ve(1); }).catch(() => {});

  const el = h('div', { class: 'mg' },
    h('div', { class: 'mg-trai' },
      h('div', { class: 'mg-xem' }, canvas, so),
      h('div', { class: 'mg-thoi-gian' }, h('span', { text: '0 giây' }), h('span', { class: 'mg-thanh' }, vach), h('span', { text: '1 giây' })),
      h('div', { class: 'hang-nut' }, nut_phat)),
    h('div', { class: 'mg-phai' },
      h('ol', { class: 'mg-luoi', 'aria-label': `${N} tranh của 1 giây phim` }, o.map((b) => h('li', {}, b))),
      h('p', { class: 'mg-nguon', text: nguon })));
  return { el, dung };
}
