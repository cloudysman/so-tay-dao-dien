// Màn "Vào lớp của thầy", mở từ link thầy gửi đầu giờ (trang /vao-lop của máy chủ lớp đưa tới #/vao-lop, hoặc
// #/vao-lop/<lớp> khi máy chủ có nhiều lớp). Bấm Vào lớp thì máy nối với lớp: buổi thầy đã mở hiện ra ngay, lựa chọn em chốt ở trò buổi 2 lên
// Màn hình lớp. Máy đã nối từ trước thì vào luôn, không hỏi lại. Vào rồi thì em tới thẳng ngọn núi nếu buổi mới nhất thầy mở có bản đồ,
// không thì về trang chủ.
import { BUOI } from '../content.js';
import { h, icon, nut, hinhNhanVat, thongBao } from '../ui.js';
import { dich } from '../dich.js';
import { daMo } from '../mo_buoi.js';
import { batNop, caiDatNop, CHU_CAC_THU } from '../nop_ket_qua.js';

const LOI = {
  can_link_lop: 'Link này không còn đúng. Em nhờ thầy gửi link mới nhé.',
  mang: 'Máy đang mất mạng. Có mạng rồi, em bấm Vào lớp lần nữa nhé.',
};

export function manVaoLop(lop) {
  let da_roi = false; // em sang màn khác trong lúc chờ máy chủ thì không kéo em về trang chủ
  const da_noi = !!caiDatNop();
  const bao = h('p', { class: 'vao-lop-bao', role: 'status' });
  const nut_vao = nut('Vào lớp', { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to', on: () => vao() });

  async function vao() {
    nut_vao.disabled = true;
    bao.classList.remove('loi');
    bao.textContent = dich('Đang vào lớp…');
    try {
      await batNop(lop);
    } catch (e) {
      bao.classList.add('loi');
      bao.textContent = dich(LOI[e.ma] || e.message);
      nut_vao.disabled = false;
      return;
    }
    if (da_roi) return;
    const ten = caiDatNop()?.ten_lop || 'của thầy';
    thongBao(/^lớp\s/i.test(ten) ? `Em đã vào ${ten.replace(/^l/, 'L')}.` : `Em đã vào lớp ${ten}.`, { hinh: 'pai_vui_chao' }); // "Lớp 5A" thì không lặp chữ lớp
    const moi_nhat = BUOI.filter((b) => b.hoat_dong && daMo(b.so)).pop();
    location.replace(moi_nhat?.ban_do ? `#/b/${moi_nhat.so}` : '#/');
  }

  const el = h('main', { class: 'man man-vao-lop' },
    h('header', { class: 'dau' },
      h('a', { class: 'nut nut-phu nut-tron', href: '#/', 'aria-label': 'Về trang chủ' }, icon('arrow_left')),
      h('div', { class: 'dau-chu' }, h('h1', { class: 'tieu-de', tabindex: '-1', text: 'Vào lớp của thầy' }))),
    h('section', { class: 'the chua-mo' },
      hinhNhanVat('pai_vui_chao', 'chua-mo-hinh'),
      h('div', { class: 'chua-mo-chu' },
        h('p', { text: 'Vào lớp thì cả lớp chơi cùng nhau: em chốt xong, hình của em hiện trên màn hình của thầy.' }),
        h('div', { class: 'hang-nut' }, nut_vao),
        bao)),
    da_noi ? null : h('div', { class: 'nop-dong-y' },
      h('p', { text: 'Bố mẹ hoặc thầy cô bấm giúp em. Bấm Vào lớp là đồng ý gửi bài làm trong sổ của em cho thầy xem. Em dùng biệt danh, không ghi tên thật; ảnh chỉ chụp bài làm, không chụp mặt em.' }),
      h('details', {}, h('summary', { text: 'Máy gửi những gì?' }), h('p', { text: `Máy gửi lên máy chủ của lớp: ${CHU_CAC_THU}. Thầy xoá dữ liệu này khi khoá học kết thúc.` }))));
  if (da_noi) vao();
  return { el, don_dep: () => { da_roi = true; } };
}
