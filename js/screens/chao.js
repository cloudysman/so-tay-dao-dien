// Màn chào lần đầu (và màn đổi hình đại diện, biệt danh): Pai và Mai chào, em chọn hình và gõ biệt danh.
import { AVATAR } from '../content.js';
import { lay, datNgay, xinLuuBen } from '../db.js';
import { h, icon, nut, hinhNhanVat } from '../ui.js';

export function oAvatar(id, co = 56) {
  const a = AVATAR.find((x) => x.id === id) || AVATAR[0];
  return h('span', { class: 'avatar', style: { '--nen': a.nen, '--net': a.net, width: `${co}px`, height: `${co}px` } },
    icon(a.icon, { co: Math.round(co * 0.56) }));
}

export function manChao({ sua }) {
  const ho_so = lay('ho_so') || {};
  let chon = ho_so.avatar || null;

  const nut_avatar = AVATAR.map((a) => h('button', {
    type: 'button', role: 'radio', class: 'chon-avatar', 'aria-label': a.ten, 'aria-checked': String(a.id === chon),
    on: { click: () => { chon = a.id; capNhat(); } },
  }, oAvatar(a.id, 72), h('span', { class: 'chon-avatar-ten', text: a.ten })));

  const o_ten = h('input', {
    id: 'biet-danh', class: 'o-nhap', type: 'text', maxlength: '20', autocomplete: 'off', autocapitalize: 'words',
    spellcheck: 'false', enterkeyhint: 'done', value: ho_so.biet_danh || '', 'aria-describedby': 'nhac-biet-danh',
    on: { input: () => capNhat(), keydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); batDau(); } } },
  });

  const nut_bat_dau = nut(sua ? 'Lưu' : 'Bắt đầu', { bieu_tuong: sua ? 'check' : 'chevron_right', kieu: 'chinh', lop: 'nut-to', on: () => batDau() });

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
    if (location.hash === '#/') window.dispatchEvent(new HashChangeEvent('hashchange'));
    else location.hash = '#/';
  }

  const el = h('main', { class: 'man man-chao' },
    sua ? h('div', { class: 'dau' }, h('a', { class: 'nut nut-phu nut-tron', href: '#/', 'aria-label': 'Về trang chủ' }, icon('arrow_left'))) : null,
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
      h('div', { class: 'hang-nut' }, nut_bat_dau)));

  capNhat();
  return { el };
}
