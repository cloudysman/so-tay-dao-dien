// Điểm vào của app: nạp bài làm, đăng ký service worker, chuyển màn hình theo địa chỉ sau dấu #.
//   #/chao            chọn hình đại diện, biệt danh
//   #/                trang chủ
//   #/b/1/ve_nha      một hoạt động (buổi, mã hoạt động); link thầy gửi bố mẹ nộp bài có thêm /nop (máy chủ nhiều lớp:
//                     /nop-<lớp>; link gửi trước bản 1.9.2: mã lớp 6 số)
//   #/b1/do-vui       một trò chơi buổi 1 (do-vui, tang-nao, ai-lam, sach-lat, tui-mu); mở được cả khi chưa có biệt danh
//   #/b/2, #/b/3      bản đồ của buổi 2 (ngọn núi), buổi 3 (đường tàu); #/b2/du-doan, #/b3/rap... là từng hoạt động trên bản đồ
//   #/b2-nha          phim ở nhà (thử thách thêm của bài về nhà buổi 2): ngôi nhà; #/b2-nha/viet là một bước, #/b2-nha/khung/2 là một khung
//   #/bo-me           mục dành cho bố mẹ, thầy
//   #/vao-lop         link vào lớp thầy gửi đầu giờ (máy chủ nhiều lớp: #/vao-lop/<lớp>)
// Hoạt động, trò chơi của buổi chưa mở (mo_buoi.js) thì hiện màn "Buổi N chưa mở"; các buổi mở đổi thì vẽ lại trang chủ
// và màn "chưa mở" (màn có theo_buoi), không đổi màn em đang làm bài.
// Bài làm lưu trên máy (db.js). Người lớn bật Nộp kết quả cho thầy thì gửi thêm bảng tóm tắt (nop_ket_qua.js).
import { napTatCa, lay, ghiHet, suKien, xinLuuBen } from './db.js';
import { h, icon, dongLopPhuKhiRoiMan, chanChamTrong } from './ui.js';
import { dich, ngonNgu, ngonNguDaChon, napTiengAnh } from './dich.js';
import { timHoatDong } from './content.js';
import { manChao } from './screens/chao.js';
import { manTrangChu } from './screens/trang_chu.js';
import { manHoatDong } from './screens/hoat_dong.js';
import { manBoMe } from './screens/bo_me.js';
import { manChuaMo } from './screens/chua_mo.js';
import { manVaoLop } from './screens/vao_lop.js';
import { manDoVui } from './screens/b1/do_vui.js';
import { manTangNao } from './screens/b1/tang_nao.js';
import { manAiLam } from './screens/b1/ai_lam.js';
import { manSachLat } from './screens/b1/sach_lat.js';
import { manTuiMu } from './screens/b1/tui_mu.js';
import { manBanDo } from './screens/b2/ban_do.js';
import { manDuDoan } from './screens/b2/du_doan.js';
import { manXep } from './screens/b2/xep.js';
import { manHatGiong } from './screens/b2/hat_giong.js';
import { manViet } from './screens/b2/viet.js';
import { manTroLy } from './screens/b2/tro_ly.js';
import { manKhungTranh } from './screens/b2/khung_tranh.js';
import { manPhimThu } from './screens/b2/phim_thu.js';
import { manGiuDoiDung } from './screens/b2/giu_doi_dung.js';
import { manVeRaCua } from './screens/b2/ve_ra_cua.js';
import { manPhimNha } from './screens/b2/ngoi_nha.js';
import { manBanDo3 } from './screens/b3/ban_do.js';
import { manRap } from './screens/b3/rap.js';
import { manHoChieu } from './screens/b3/ho_chieu.js';
import { manTinhMat } from './screens/b3/tinh_mat.js';
import { manTauMau } from './screens/b3/tau_mau.js';
import { manDoanTau } from './screens/b3/doan_tau.js';
import { manHanhKhach } from './screens/b3/hanh_khach.js';
import { manBoiCanh } from './screens/b3/boi_canh.js';
import { manKiemDinh } from './screens/b3/kiem_dinh.js';
import { manVeRaCua as manVeVeLang } from './screens/b3/ve_ra_cua.js';
import { tramMoTheoId } from './buoi2.js';
import { tramMoTheoId as tramMoTheoIdB3 } from './buoi3.js';
import { khoiDongNop, luuLopLink, coBaiCho } from './nop_ket_qua.js';
import { daMo, datBuoi, suKienBuoi, khoiDongBuoi } from './mo_buoi.js';

// Màn của các trò chơi, theo phần đầu địa chỉ.
const MAN_TRO = {
  b1: new Map([['do-vui', manDoVui], ['tang-nao', manTangNao], ['ai-lam', manAiLam], ['sach-lat', manSachLat], ['tui-mu', manTuiMu]]),
  b2: new Map([['du-doan', manDuDoan], ['xep', manXep], ['hat-giong', manHatGiong], ['viet', manViet], ['tro-ly', manTroLy],
    ['khung', manKhungTranh], ['phim-thu', manPhimThu], ['giu-doi-dung', manGiuDoiDung], ['ve-ra-cua', manVeRaCua]]),
  b3: new Map([['rap', manRap], ['ho-chieu', manHoChieu], ['tinh-mat', manTinhMat], ['tau-mau', manTauMau], ['doan-tau', manDoanTau],
    ['hanh-khach', manHanhKhach], ['boi-canh', manBoiCanh], ['kiem-dinh', manKiemDinh], ['ve-ra-cua', manVeVeLang]]),
};
// Buổi có bản đồ: man (màn bản đồ), daMoTram(mã): hoạt động đó đã mở chưa, chưa mở thì em về bản đồ.
const BAN_DO = { 2: { man: manBanDo, daMoTram: tramMoTheoId }, 3: { man: manBanDo3, daMoTram: tramMoTheoIdB3 } };

const goc = document.getElementById('app');
let don_dep = null;
let man_hien = null;
let co_ban_moi = false; // bản mới đã cài xong, trang vẫn đang chạy bản cũ
let da_dung = false; // từ lúc mở trang, em đã bấm, kéo hay gõ gì chưa (cuộn trang để xem thì chưa tính)
let can_ve_lai = false; // tab khác vừa đổi bài trong lúc tab này nằm nền
let hen_ve_lai = null;

// Có bản mới thì tải lại trang để đổi bản; trả về true nếu trang sắp tải lại. Bài vừa bấm nộp mà chưa gửi xong thì để lần
// sau, không cắt ngang lượt gửi. cuon: chỗ em đang xem, để mở lại đúng chỗ đó.
function doiBanMoi(cuon = 0) {
  if (!co_ban_moi || coBaiCho()) return false;
  co_ban_moi = false;
  history.replaceState({ cuon }, '');
  ghiHet().finally(() => location.reload());
  return true;
}

function veMan() {
  if (doiBanMoi()) return; // đổi bản lúc em sang màn khác, không cắt ngang lúc em đang chơi, đang làm bài
  const phan = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  can_ve_lai = false;
  clearTimeout(hen_ve_lai);
  const link = phan[0] === 'b' && phan[3]?.match(/^(?:nop(?:-([A-Z0-9]{2,12}))?|(\d{6}))$/);
  if (link) khiMoLink(Number(phan[1]), link[1] || link[2] || '');
  const co_ho_so = !!lay('ho_so');
  dongLopPhuKhiRoiMan(); // hộp hỏi, bảng vẽ... của màn cũ không được nằm lại trên màn mới
  don_dep?.();
  don_dep = null;
  let man = null;
  const tro = MAN_TRO[phan[0]]?.get(phan[1]);
  const so_tro = Number(phan[0]?.slice(1));
  const ban_do = BAN_DO[so_tro];
  if (tro && !daMo(so_tro)) man = manChuaMo(so_tro);
  else if (tro && ban_do) man = !co_ho_so ? manChao({ sua: false }) : ban_do.daMoTram(phan[1]) ? tro() : ban_do.man();
  else if (tro) man = tro();
  else if (!co_ho_so || phan[0] === 'chao') man = manChao({ sua: co_ho_so });
  else if (phan[0] === 'b') man = manBai(phan[1], phan[2]);
  else if (phan[0] === 'b2-nha') man = daMo(2) ? manPhimNha(phan[1], Number(phan[2])) : manChuaMo(2);
  else if (phan[0] === 'bo-me') man = manBoMe();
  else if (phan[0] === 'vao-lop') man = manVaoLop(phan[1]);
  if (!man) man = manTrangChu();
  goc.replaceChildren(man.el);
  don_dep = man.don_dep || null;
  man_hien = man;
  window.scrollTo(0, 0);
  man.el.querySelector('h1')?.focus({ preventScroll: true });
}

// Màn của một hoạt động (trò chơi có địa chỉ riêng, ở đây trả về null như địa chỉ lạ).
function manBai(so, id) {
  const ban_do = BAN_DO[so];
  if (ban_do) {
    if (!daMo(so)) return manChuaMo(Number(so));
    if (!id) return ban_do.man();
    return manHoatDong(so, id === 'khung' || id === 'phim' ? 've_nha' : id); // hai mã của bài về nhà buổi 2 bản cũ, link thầy đã gửi
  }
  const tim = timHoatDong(so, id);
  if (!tim || tim.hd.tro_choi) return null;
  return daMo(so) ? manHoatDong(so, id) : manChuaMo(Number(so));
}

// Bố mẹ mở link bài về nhà thầy gửi: nhớ lớp ghi trong link (nếu có) để nộp bài; thầy đã gửi link của buổi nào thì máy mở
// buổi đó, không phải chờ thầy bấm mở nữa.
function khiMoLink(so, lop) {
  luuLopLink(lop);
  if (!daMo(so)) datBuoi(so, true);
}

// Thầy (hoặc người lớn) vừa mở, khoá buổi: vẽ lại trang chủ, màn "chưa mở"; màn khác giữ nguyên tới khi em rời màn.
function khiBuoiDoi() {
  if (!man_hien?.theo_buoi) return;
  if (document.documentElement.classList.contains('dang-phu')) {
    can_ve_lai = true; // đang mở hộp hỏi: vẽ lại khi em quay lại tab hoặc sang màn khác
    return;
  }
  veMan();
}

// Tab khác (cùng app, cùng máy) vừa ghi bài: vẽ lại màn hình để em thấy bài mới nhất, không sửa tiếp trên bài cũ.
// Em đang gõ chữ hoặc đang mở bảng vẽ, hộp hỏi thì để đến lúc em quay lại tab này hoặc sang màn khác.
function khiTabKhacDoi() {
  const dang_go = document.activeElement?.matches?.('input, textarea, [contenteditable="true"]');
  const dang_phu = document.documentElement.classList.contains('dang-phu');
  if (document.visibilityState !== 'visible' || dang_go || dang_phu) {
    can_ve_lai = true;
    return;
  }
  clearTimeout(hen_ve_lai);
  hen_ve_lai = setTimeout(veMan, 150); // tab kia ghi nhiều mục liền nhau thì chỉ vẽ lại một lần
}

// Dấu "Đã lưu" nhỏ ở góc trên mỗi lần ghi xong.
function dauDaLuu() {
  const el = h('div', { class: 'da-luu', role: 'status', 'aria-live': 'polite' });
  document.body.append(el);
  let hen = null;
  let dang_hien = '';
  const hien = (chu, loi = false) => {
    // Đang hiện đúng lời này (em gõ liền tay, chữ nào cũng được ghi) thì chỉ kéo dài thời gian hiện: không vẽ lại,
    // để trình đọc màn hình không đọc lại "Đã lưu" sau mỗi chữ.
    const moi = `${loi}:${chu}`;
    if (moi !== dang_hien) {
      el.replaceChildren(icon(loi ? 'alert_triangle' : 'check', { co: 20 }), h('span', { text: chu }));
      el.classList.toggle('loi', loi);
      dang_hien = moi;
    }
    el.classList.add('hien');
    clearTimeout(hen);
    hen = setTimeout(() => {
      el.classList.remove('hien');
      dang_hien = '';
    }, loi ? 4000 : 1400);
  };
  suKien.addEventListener('da-luu', () => hien('Đã lưu'));
  suKien.addEventListener('loi-luu', () => hien('Chưa lưu được, em báo thầy nhé', true));
}

// Safari có thêm sự kiện cử chỉ riêng (gesturestart, gesturechange): chặn cả hai để chụm hai ngón không phóng to
// cả trang. Chữ vẫn phóng to được bằng nút "Aa" của Safari hoặc tính năng Thu phóng trong cài đặt Trợ năng của máy.
for (const loai of ['gesturestart', 'gesturechange']) document.addEventListener(loai, (e) => e.preventDefault(), { passive: false });

// Vuốt để cuộn trang thì trình duyệt báo pointercancel, không báo pointerup. Bấm nút bằng bàn phím thì chỉ có click.
for (const loai of ['pointerup', 'click', 'input']) document.addEventListener(loai, () => { da_dung = true; }, { capture: true, once: true });

// Bản tiếng Anh (link /join, /homework hoặc nút đổi ngôn ngữ): nạp bảng câu rồi mới vẽ màn đầu tiên. Thêm app vào màn hình
// chính thì tên app và địa chỉ mở đầu cũng theo tiếng Anh.
async function moTiengAnh() {
  await napTiengAnh();
  if (ngonNgu() !== 'en') return;
  document.documentElement.lang = 'en';
  document.title = dich('Sổ tay đạo diễn');
  document.querySelector('meta[name="apple-mobile-web-app-title"]').content = dich('Sổ tay');
  document.querySelector('link[rel="manifest"]').href = 'manifest_en.webmanifest';
}

async function khoiDong() {
  if (ngonNguDaChon() === 'en') await moTiengAnh();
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
  khoiDongBuoi();
  suKienBuoi.addEventListener('doi', khiBuoiDoi);
  window.addEventListener('hashchange', () => {
    veMan();
    chanChamTrong(goc); // chạm đúp thẻ trò chơi, chạm đúp Về trang chủ: cú thứ hai không rơi vào nút của màn vừa hiện
  });
  veMan();
  if (history.state?.cuon !== undefined) { // app vừa tải lại để đổi sang bản mới (doiBanMoi)
    window.scrollTo(0, history.state.cuon);
    history.replaceState(null, '');
    da_dung = true; // tự tải lại một lần là đủ: máy chủ lúc trả bản này lúc trả bản kia thì trang không tải lại mãi
  }
  if (lay('ho_so')) xinLuuBen();
  khoiDongNop(); // chỉ gửi khi người lớn đã bật Nộp kết quả cho thầy

  suKien.addEventListener('tab-khac-doi', khiTabKhacDoi);

  // Service worker chỉ chạy được ở secure context (https hoặc localhost)
  let dang_ky = null;
  let luc_hoi_ban_moi = Date.now();
  if ('serviceWorker' in navigator && window.isSecureContext) {
    // Trang đã do một service worker quản lý mà nay đổi sang service worker khác: đó là bản mới. Lần đầu mở app,
    // service worker đầu tiên nhận quản lý trang thì không tính; bản mới cài sau đó trong cùng lần mở thì vẫn tính.
    let da_co = !!navigator.serviceWorker.controller;
    // Em chưa bấm gì thì đổi sang bản mới ngay ở màn đang xem; em đang dùng thì chờ em sang màn khác (veMan).
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      co_ban_moi = da_co;
      da_co = true;
      if (!da_dung) doiBanMoi(window.scrollY);
    });
    // Lần đầu mở app ở mạng chậm: tải xong hình của màn đang xem (chờ tối đa 8 giây) rồi mới để service worker tải cả bộ.
    const hinh_dang_xem = Promise.allSettled([...document.images].map((x) => x.decode()));
    Promise.race([hinh_dang_xem, new Promise((ok) => { setTimeout(ok, 8000); })])
      .then(() => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }))
      .then((r) => { dang_ky = r; })
      .catch((e) => console.warn('Chưa đăng ký được service worker', e));
  }

  document.addEventListener('visibilitychange', () => {
    // Ghi ngay phần đang chờ khi em chuyển app hoặc tắt màn hình
    if (document.visibilityState === 'hidden') {
      ghiHet();
      return;
    }
    if (can_ve_lai) veMan();
    // iPad để app mở nhiều ngày liền: mỗi lần em quay lại app thì hỏi xem có bản mới không (cách nhau ít nhất 5 phút).
    if (dang_ky && Date.now() - luc_hoi_ban_moi > 5 * 60 * 1000) {
      luc_hoi_ban_moi = Date.now();
      dang_ky.update().catch(() => {});
    }
  });
  window.addEventListener('pagehide', () => ghiHet());
  // Trình duyệt mở lại trang từ bộ nhớ đệm (bấm quay lại): tab khác có thể đã ghi bài trong lúc đó, nạp lại cho chắc.
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    napTatCa().then(veMan, (loi) => console.warn('Không nạp lại được bài làm', loi));
  });
}

khoiDong();
