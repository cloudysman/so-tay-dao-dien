// Màn một hoạt động: dựng các khối theo content.js, lưu tự động khi gõ và khi vẽ xong.
import { TANG, PHAN, tenTang, timHoatDong } from '../content.js';
import { lay, dat, layAnh, datAnh, coAnh } from '../db.js';
import { h, icon, nut, hinhNhanVat, tuCao, thongBao, hopLuuTep, laMayTinh } from '../ui.js';
import { moBangVe } from '../draw.js';
import { khoaKhoi, tienDo } from '../tien_do.js';
import { xuatAnhBaiLam } from '../export.js';
import { khoiBuoi2 } from './khoi_b2.js';
import { khoiBuoi3 } from './khoi_b3.js';
import { khoiBaiVeNha } from './bai_ve_nha.js';
import { caiDatNop } from '../nop_ket_qua.js';

const KHOI_CO_ANH = ['tau', 've_nv', 'nv_moi']; // khối có nút chụp tranh giấy

export function manHoatDong(so, id) {
  const tim = timHoatDong(so, id);
  if (!tim || tim.hd.tro_choi) return null;
  const { buoi, hd } = tim;
  const url_tam = new Set(); // URL ảnh nhỏ cần thu hồi khi rời màn
  const nghe = new Set(); // khối cần vẽ lại khi bài làm đổi (nút nộp bài)
  const don = new Set(); // việc dọn khi rời màn (vd. dừng đồng hồ)
  let sao_truoc = tienDo(buoi.so, hd).sao;

  const tien_do = h('p', { class: 'hd-tien-do', 'aria-live': 'polite' });
  // Gọi mỗi khi bài làm đổi: cập nhật số đã làm, mừng khi vừa được sao.
  const doi = () => {
    const td = tienDo(buoi.so, hd);
    tien_do.replaceChildren(icon('star', { co: 28, to_mau: td.sao, lop: td.sao ? 'sao co-sao' : 'sao' }),
      h('span', { text: td.sao ? 'Em làm xong rồi, được một ngôi sao!' : `Em đã làm ${td.xong}/${td.tong}` }));
    if (td.sao && !sao_truoc) thongBao('Giỏi quá! Em được một ngôi sao.', { hinh: 'pai_cuoi_lon' });
    sao_truoc = td.sao;
    nghe.forEach((fn) => fn());
  };

  // Ảnh nhỏ từ IndexedDB vào thẻ <img>
  const napAnhNho = async (img, khoa) => {
    const ban_ghi = await layAnh(khoa);
    if (img.dataset.url) {
      URL.revokeObjectURL(img.dataset.url);
      url_tam.delete(img.dataset.url);
    }
    if (!ban_ghi?.blob) {
      img.removeAttribute('src');
      return null;
    }
    const url = URL.createObjectURL(ban_ghi.blob);
    url_tam.add(url);
    img.dataset.url = url;
    img.src = url;
    return ban_ghi;
  };

  // Mỗi lúc chỉ một bảng vẽ: chạm đúp vào Vẽ, vào ảnh nhỏ thì cú chạm sau bị bỏ qua (mở bảng phải chờ nạp tranh cũ).
  let dang_ve = false;
  const ve = async (khoa, tieu_de) => {
    if (dang_ve) return;
    dang_ve = true;
    try {
      const cu = await layAnh(khoa);
      await moBangVe({ tieu_de, anh_cu: cu?.blob, khi_luu: (blob) => datAnh(khoa, { blob, loai: 've' }).then((da_luu) => { doi(); return da_luu; }) });
    } finally {
      dang_ve = false;
    }
  };

  const chipTang = (t) => h('span', { class: 'chip', style: { '--nen': TANG[t].nen, '--chu': TANG[t].chu } },
    icon(TANG[t].icon, { co: 22 }), h('span', { text: tenTang(t) }));
  const chipPhan = (p) => h('span', { class: 'chip', style: { '--nen': PHAN[p].nen, '--chu': PHAN[p].chu } },
    icon(PHAN[p].icon, { co: 22 }), h('span', { text: PHAN[p].ten }));

  const oChu = (khoa, nhan, goi_y = 'Em viết vào đây…') => {
    const o = h('textarea', { class: 'o-chu', rows: 2, value: lay(khoa, ''), 'aria-label': nhan, placeholder: goi_y, enterkeyhint: 'enter' });
    o.addEventListener('input', () => { dat(khoa, o.value); doi(); });
    tuCao(o);
    return o;
  };

  // Những thứ các khối ở tệp khác cần dùng chung
  const ctx = { buoi, hd, doi, napAnhNho, ve, oChu, chipPhan, nghe, don };

  // --- Các loại khối ---
  const khoiMuc = (k) => h('div', { class: 'khoi-muc rong' }, h('h2', { text: k.ten }), k.ghi ? h('p', { text: k.ghi }) : null);

  const khoiO = (k) => {
    const khoa = khoaKhoi(buoi.so, hd, k);
    const anh_nho = h('img', { class: 'anh-nho', alt: `Tranh em vẽ: ${k.hoi}` });
    const nut_anh = h('button', { type: 'button', class: 'nut-anh-nho', hidden: true, 'aria-label': 'Xem và vẽ tiếp tranh' }, anh_nho);
    const capNhatAnh = async () => { nut_anh.hidden = !(await napAnhNho(anh_nho, `${khoa}.ve`)); };
    const moVe = async () => { await ve(`${khoa}.ve`, k.hoi); capNhatAnh(); };
    nut_anh.addEventListener('click', moVe);
    if (coAnh(`${khoa}.ve`)) capNhatAnh();
    const mau = k.tang ? TANG[k.tang].nen : '#FF7A21';
    return h('section', { class: `the khoi-o${k.kem ? ' rong' : ''}`, style: { '--mau': mau } },
      h('div', { class: 'khoi-dau' }, k.tang ? chipTang(k.tang) : null, h('h3', { text: k.hoi })),
      k.kem ? DUNG[k.kem](k) : null,
      oChu(khoa, k.hoi),
      h('div', { class: 'khoi-duoi' }, nut('Vẽ', { bieu_tuong: 'brush', kieu: 'phu', on: moVe }), nut_anh));
  };

  const khoiVe = (k) => {
    const khoa = khoaKhoi(buoi.so, hd, k);
    const anh = h('img', { class: 've-lon-anh', alt: k.nhan });
    const cho_trong = h('span', { class: 've-lon-trong' }, icon('brush', { co: 48 }), h('span', { text: k.nhan }));
    const capNhatAnh = async () => {
      const co = await napAnhNho(anh, khoa);
      anh.hidden = !co;
      cho_trong.hidden = !!co;
    };
    const vung = h('button', { type: 'button', class: 've-lon', 'aria-label': k.nhan, on: { click: async () => { await ve(khoa, k.nhan); capNhatAnh(); } } }, anh, cho_trong);
    anh.hidden = true;
    if (coAnh(khoa)) capNhatAnh();
    return h('section', { class: 'the khoi-ve rong' }, h('h3', { text: k.nhan }), vung);
  };

  const khoiLink = (k) => h('section', { class: 'the khoi-link rong' },
    h('a', { class: 'nut nut-chinh nut-to', href: k.href, target: '_blank', rel: 'noopener noreferrer' }, icon('external_link'), h('span', { text: k.nhan })),
    k.ghi ? h('p', { class: 'nhac', text: k.ghi }) : null);

  const DUNG = {
    muc: khoiMuc, o: khoiO, ve: khoiVe, link: khoiLink,
    ...khoiBuoi2(ctx), ...khoiBuoi3(ctx), ...khoiBaiVeNha(ctx),
  };

  const luuAnhBaiLam = async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    try {
      const tep = await xuatAnhBaiLam(buoi, hd);
      if (b.isConnected) hopLuuTep({ tieu_de: 'Ảnh bài làm của em', tep, xem_truoc: 'anh' }); // em đã rời màn thì thôi
    } catch (loi) {
      console.warn(loi);
      thongBao('Chưa tạo được ảnh, em thử lại nhé.');
    } finally {
      b.disabled = false;
    }
  };

  const el = h('main', { class: 'man man-hd' },
    h('header', { class: 'dau' },
      h('a', { class: 'nut nut-phu nut-tron', href: buoi.ban_do ? `#/b/${buoi.so}` : '#/', 'aria-label': buoi.ban_do || 'Về trang chủ' }, icon('arrow_left')),
      h('div', { class: 'dau-chu' }, h('p', { class: 'dau-phu', text: `Buổi ${buoi.so}` }), h('h1', { class: 'tieu-de', tabindex: '-1', text: hd.ten }))),
    h('div', { class: 'hd-gioi-thieu' },
      hinhNhanVat(hd.hinh, 'hd-hinh'),
      h('div', { class: 'bong-thoai trai' }, h('p', { class: 'bt-loi', text: hd.loi }), hd.phu ? h('p', { class: 'bt-phu', text: hd.phu }) : null,
        hd.ghi ? h('p', { class: 'bt-phu', text: hd.ghi }) : null)),
    !laMayTinh() && hd.khoi.some((k) => k.loai === 'o')
      ? h('p', { class: 'nhac nhac-mic' }, icon('microphone', { co: 22 }), h('span', { text: 'Muốn nói thay vì gõ? Bấm nút micro trên bàn phím.' }))
      : null,
    // Máy đang nộp kết quả cho thầy: nhắc em bài làm ở đây thầy sẽ xem.
    caiDatNop()
      ? h('p', { class: 'nhac nhac-gui' }, icon('users', { co: 22 }), h('span', {
        text: `Thầy sẽ xem bài em làm ở đây. Em không ghi họ tên thật, địa chỉ hay số điện thoại nhé.${hd.khoi.some((k) => KHOI_CO_ANH.includes(k.loai)) ? ' Khi chụp ảnh, em chỉ chụp bài làm, không chụp mặt em.' : ''}`,
      }))
      : null,
    // Tiêu đề các khối là h3. Hoạt động không mở đầu bằng một mục (h2) thì có một h2 ẩn, để trình đọc màn hình
    // thấy dàn ý đúng bậc: tên hoạt động (h1), bài làm (h2), từng khối (h3).
    hd.khoi[0]?.loai === 'muc' ? null : h('h2', { class: 'an', text: 'Bài làm của em' }),
    h('div', { class: 'luoi-khoi' }, hd.khoi.map((k) => DUNG[k.loai](k))),
    h('footer', { class: 'hd-cuoi' }, tien_do,
      nut('Lưu ảnh bài làm về máy', { bieu_tuong: 'download', kieu: 'phu', on: luuAnhBaiLam })));
  doi();
  return {
    el,
    don_dep: () => {
      don.forEach((fn) => fn());
      url_tam.forEach((u) => URL.revokeObjectURL(u));
    },
  };
}
