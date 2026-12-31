// Màn chào lần đầu (và màn đổi hình đại diện, biệt danh): Pai và Mai chào, em chọn hình và gõ biệt danh.
import { AVATAR } from '../content.js';
import { lay, datNgay, ghiHet, xinLuuBen } from '../db.js';
import { h, icon, nut, hinhNhanVat, thongBao } from '../ui.js';
import { cuonToi } from '../hieu_ung.js';
import { ngonNgu, doiNgonNgu, cuaEm } from '../dich.js';
import { DIA_CHI_APP, DIA_CHI_CU } from '../nop_ket_qua.js';
import { nhieuBe } from '../cac_be.js';
import { nutDoiBan } from './chon_be.js';

let da_an_nhac = false; // bấm "Để sau", "Đã hiểu" thì ẩn dải nhắc đến lần mở app sau
let da_an_dia_chi = false;

// Safari trên iPad, iPhone mà chưa mở từ màn hình chính.
function moBangSafariIOS() {
  const ua = navigator.userAgent;
  const la_ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const da_them = navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  return la_ios && !da_them;
}

// Dải nhắc cho thầy, bố mẹ. App ở màn hình chính có kho lưu riêng, tách khỏi Safari, nên:
// chưa có bài thì nhắc thêm app trước khi bắt đầu; đã có bài trong Safari thì không giục thêm (app mới sẽ trống), chỉ nhắc mở đều.
export function daiNhacLuuBai(da_co_bai) {
  if (da_an_nhac || !moBangSafariIOS()) return null;
  const el = h('aside', { class: 'dai-nhac', 'aria-label': 'Nhắc cách giữ bài làm' },
    icon(da_co_bai ? 'alert_triangle' : 'square_plus', { co: 30 }),
    da_co_bai
      ? h('p', {}, h('strong', { text: 'Bài làm đang lưu trong Safari.' }),
        ' Em mở sổ tay ít nhất mỗi tuần một lần để Safari không tự xoá bài nhé.')
      : h('p', {}, h('strong', { text: 'Thêm vào màn hình chính trước khi bắt đầu' }), ' để bài làm không bị mất. ',
        'Thầy hoặc bố mẹ bấm nút Chia sẻ ', icon('share_ios', { co: 20 }), ', chọn Thêm vào MH chính, rồi mở app bằng biểu tượng Pai.'),
    h('button', { type: 'button', class: 'nut nut-phu', on: { click: () => { da_an_nhac = true; el.remove(); } } }, da_co_bai ? 'Đã hiểu' : 'Để sau'));
  return el;
}

// Dải báo địa chỉ mới, chỉ hiện khi app mở ở địa chỉ cũ (GitHub Pages). Ở địa chỉ cũ app vẫn nộp được kết quả cho thầy,
// nhưng mỗi địa chỉ có chỗ lưu riêng: bài đã làm không tự chuyển sang địa chỉ mới.
export function daiDiaChiMoi() {
  if (!DIA_CHI_CU || da_an_dia_chi) return null;
  const ten_mien = new URL(DIA_CHI_APP).host;
  const chep = async () => {
    try {
      await navigator.clipboard.writeText(DIA_CHI_APP);
      thongBao('Đã chép địa chỉ mới.');
    } catch {
      thongBao(`Chưa chép được. Thầy gõ địa chỉ: ${ten_mien}`, { ms: 5000 });
    }
  };
  const el = h('aside', { class: 'dai-nhac dai-dia-chi', 'aria-label': 'Địa chỉ mới của sổ tay' },
    icon('alert_triangle', { co: 30 }),
    h('div', { class: 'dai-dia-chi-chu' },
      h('p', {}, h('strong', { text: 'Sổ tay đã chuyển sang địa chỉ mới:' })),
      h('p', { class: 'dia-chi-moi', text: ten_mien }),
      h('p', { text: 'Thầy hoặc bố mẹ mở Safari, gõ địa chỉ này, bấm Chia sẻ rồi chọn Thêm vào MH chính. '
        + 'Bài đã làm ở địa chỉ cũ không tự chuyển sang; muốn giữ thì xuất PDF tổng kết ở mục Dành cho bố mẹ và thầy.' })),
    h('div', { class: 'hang-nut' }, nut('Chép địa chỉ', { bieu_tuong: 'copy', kieu: 'phu', on: chep }),
      h('button', { type: 'button', class: 'nut nut-phu', on: { click: () => { da_an_dia_chi = true; el.remove(); } } }, 'Để sau')));
  return el;
}

// Nút đổi ngôn ngữ của máy này, viết bằng thứ tiếng sẽ đổi sang để người cần thứ tiếng đó đọc được.
export function nutNgonNgu() {
  const sang = ngonNgu() === 'en' ? 'vi' : 'en';
  return h('button', { type: 'button', class: 'nut nut-phu nut-ngon-ngu', lang: sang, on: { click: () => ghiHet().finally(() => doiNgonNgu(sang)) } },
    icon('world'), h('span', {}, cuaEm(sang === 'en' ? 'English' : 'Tiếng Việt')));
}

export function oAvatar(id, co = 56) {
  const a = AVATAR.find((x) => x.id === id) || AVATAR[0];
  return h('span', { class: 'avatar', style: { '--nen': a.nen, '--net': a.net, width: `${co}px`, height: `${co}px` } },
    icon(a.icon, { co: Math.round(co * 0.56) }));
}

export function manChao({ sua }) {
  const ho_so = lay('ho_so') || {};
  let chon = ho_so.avatar || null;
  const tu_link = !sua && /^#\/(b\/|vao-lop)/.test(location.hash); // mở từ link thầy gửi (bài về nhà, vào lớp): chọn hình xong thì vào thẳng đó

  const nut_avatar = AVATAR.map((a) => h('button', {
    type: 'button', role: 'radio', class: 'chon-avatar', 'aria-label': a.ten, 'aria-checked': String(a.id === chon),
    on: { click: () => { chon = a.id; capNhat(); cuonToi(nut_bat_dau); } }, // điện thoại: ô biệt danh, nút bắt đầu ở dưới mép màn hình
  }, oAvatar(a.id, 72), h('span', { class: 'chon-avatar-ten', text: a.ten })));

  const o_ten = h('input', {
    id: 'biet-danh', class: 'o-nhap', type: 'text', maxlength: '20', autocomplete: 'off', autocapitalize: 'words',
    spellcheck: 'false', enterkeyhint: 'done', value: ho_so.biet_danh || '', 'aria-describedby': 'nhac-biet-danh',
    on: { input: () => capNhat(), keydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); batDau(); } } },
  });

  const nut_bat_dau = nut(sua ? 'Lưu' : 'Bắt đầu thôi', { bieu_tuong: sua ? 'check' : 'chevron_right', kieu: 'chinh', lop: 'nut-to', on: () => batDau() });

  function capNhat() {
    nut_avatar.forEach((b, i) => b.setAttribute('aria-checked', String(AVATAR[i].id === chon)));
    nut_bat_dau.disabled = !chon || !o_ten.value.trim();
  }

  async function batDau() {
    const biet_danh = o_ten.value.trim().replace(/\s+/g, ' ');
    if (!chon || !biet_danh) return;
    nut_bat_dau.disabled = true;
    await datNgay('ho_so', { avatar: chon, biet_danh });
    xinLuuBen();
    // Em mở thẳng một hoạt động, một link thầy gửi khi chưa có biệt danh: chọn xong thì vào luôn chỗ đó.
    const vao_luon = !sua && !/^#?\/?(chao)?$/.test(location.hash);
    if (vao_luon || location.hash === '#/') window.dispatchEvent(new HashChangeEvent('hashchange'));
    else location.hash = '#/';
  }

  const el = h('main', { class: 'man man-chao' },
    sua ? null : h('div', { class: 'chao-ngon-ngu' }, nhieuBe() ? nutDoiBan() : null, nutNgonNgu()),
    sua ? h('div', { class: 'dau' }, h('a', { class: 'nut nut-phu nut-tron', href: '#/', 'aria-label': 'Về trang chủ' }, icon('arrow_left')))
      : daiDiaChiMoi() || (tu_link ? null : daiNhacLuuBai(false)), // mở từ link thì để bố mẹ, các em vào thẳng bài
    h('div', { class: 'chao-canh' },
      hinhNhanVat('pai_chao_lon', 'chao-pai'),
      h('p', { class: 'bong-thoai', text: 'Chào đạo diễn nhí!' }),
      hinhNhanVat('mai_kinh_lup_lon', 'chao-mai')),
    h('section', { class: 'the chao-the' },
      h('h1', { class: 'tieu-de', tabindex: '-1', text: sua ? 'Đổi hình đại diện và biệt danh' : 'Em chọn một hình đại diện nhé' }),
      h('div', { class: 'luoi-avatar', role: 'radiogroup', 'aria-label': 'Hình đại diện' }, nut_avatar),
      h('label', { class: 'nhan-o', for: 'biet-danh', text: 'Biệt danh của em' }),
      o_ten,
      h('p', { id: 'nhac-biet-danh', class: 'nhac' }, icon('lock', { co: 20 }), h('span', { text: 'Biệt danh, không ghi họ tên thật' })),
      tu_link ? h('p', { class: 'nhac' }, icon('user', { co: 20 }), h('span', { text: 'Em ghi biệt danh thầy vẫn gọi ở lớp để thầy nhận ra bài nhé.' })) : null,
      h('div', { class: 'hang-nut' }, nut_bat_dau)));

  capNhat();
  return { el };
}
