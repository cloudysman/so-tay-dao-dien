// Điểm vào của app: nạp bài làm, đăng ký service worker, chuyển màn hình theo địa chỉ sau dấu #.
//   #/chao            chọn hình đại diện, biệt danh
//   #/                trang chủ
//   #/b/1/ve_nha      một hoạt động (buổi, mã hoạt động)
//   #/b1/do-vui       một trò chơi buổi 1 (do-vui, tang-nao, ai-lam, sach-lat, tui-mu); mở được cả khi chưa có biệt danh
//   #/bo-me           mục dành cho bố mẹ, thầy
import { napTatCa, lay, ghiHet, suKien, xinLuuBen } from './db.js';
import { h, icon } from './ui.js';
import { manChao } from './screens/chao.js';
import { manTrangChu } from './screens/trang_chu.js';
import { manHoatDong } from './screens/hoat_dong.js';
import { manBoMe } from './screens/bo_me.js';
import { manDoVui } from './screens/b1/do_vui.js';
import { manTangNao } from './screens/b1/tang_nao.js';
import { manAiLam } from './screens/b1/ai_lam.js';
import { manSachLat } from './screens/b1/sach_lat.js';
import { manTuiMu } from './screens/b1/tui_mu.js';

const MAN_B1 = new Map([['do-vui', manDoVui], ['tang-nao', manTangNao], ['ai-lam', manAiLam], ['sach-lat', manSachLat], ['tui-mu', manTuiMu]]);

const goc = document.getElementById('app');
let don_dep = null;

function veMan() {
  const phan = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const co_ho_so = !!lay('ho_so');
  don_dep?.();
  don_dep = null;
  let man = null;
  if (phan[0] === 'b1' && MAN_B1.has(phan[1])) man = MAN_B1.get(phan[1])();
  else if (!co_ho_so || phan[0] === 'chao') man = manChao({ sua: co_ho_so });
  else if (phan[0] === 'b') man = manHoatDong(phan[1], phan[2]);
  else if (phan[0] === 'bo-me') man = manBoMe();
  if (!man) man = manTrangChu();
  goc.replaceChildren(man.el);
  don_dep = man.don_dep || null;
  window.scrollTo(0, 0);
  man.el.querySelector('h1')?.focus({ preventScroll: true });
}

// Dấu "Đã lưu" nhỏ ở góc trên mỗi lần ghi xong.
function dauDaLuu() {
  const el = h('div', { class: 'da-luu', role: 'status', 'aria-live': 'polite' });
  document.body.append(el);
  let hen = null;
  const hien = (chu, loi = false) => {
    el.replaceChildren(icon(loi ? 'alert_triangle' : 'check', { co: 20 }), h('span', { text: chu }));
    el.classList.toggle('loi', loi);
    el.classList.add('hien');
    clearTimeout(hen);
    hen = setTimeout(() => el.classList.remove('hien'), loi ? 4000 : 1400);
  };
  suKien.addEventListener('da-luu', () => hien('Đã lưu'));
  suKien.addEventListener('loi-luu', () => hien('Chưa lưu được, em báo thầy nhé', true));
}

async function khoiDong() {
  try {
    await napTatCa();
  } catch (e) {
    console.warn('Không mở được kho lưu trên máy', e);
    goc.replaceChildren(h('main', { class: 'man' }, h('div', { class: 'the' },
      h('h1', { class: 'tieu-de', text: 'Máy chưa cho lưu bài' }),
      h('p', { text: 'Em nhờ thầy hoặc bố mẹ mở mục Cài đặt của trình duyệt, bật lưu dữ liệu cho trang này.' }))));
    return;
  }
  dauDaLuu();
  window.addEventListener('hashchange', veMan);
  veMan();
  if (lay('ho_so')) xinLuuBen();

  // Ghi ngay phần đang chờ khi em chuyển app hoặc tắt màn hình
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') ghiHet(); });
  window.addEventListener('pagehide', () => ghiHet());

  // Service worker chỉ chạy được ở secure context (https hoặc localhost)
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch((e) => console.warn('Chưa đăng ký được service worker', e));
  }
}

khoiDong();
