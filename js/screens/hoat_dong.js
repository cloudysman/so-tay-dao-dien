// Màn một hoạt động: dựng các khối theo content.js, lưu tự động khi gõ và khi vẽ xong.
import { TANG, PHAN, KHOA_PHIM, timHoatDong } from '../content.js';
import { lay, dat, datNgay, layAnh, datAnh, coAnh } from '../db.js';
import { h, icon, nut, hinhNhanVat, tuCao, thongBao, hopLuuTep } from '../ui.js';
import { moBangVe } from '../draw.js';
import { moPhim } from '../film.js';
import { khoaKhoi, tienDo } from '../tien_do.js';
import { xuatAnhBaiLam } from '../export.js';
import { oAnh } from './o_anh.js';
import { khoiBuoi3 } from './khoi_b3.js';

export function manHoatDong(so, id) {
  const tim = timHoatDong(so, id);
  if (!tim) return null;
  const { buoi, hd } = tim;
  const url_tam = new Set(); // URL ảnh nhỏ cần thu hồi khi rời màn
  const nghe = new Set(); // khối cần vẽ lại khi bài làm đổi (vd. số cảnh đổi thì đổi số nút Cao trào)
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

  const ve = async (khoa, tieu_de) => {
    const cu = await layAnh(khoa);
    await moBangVe({ tieu_de, anh_cu: cu?.blob, khi_luu: (blob) => datAnh(khoa, { blob, loai: 've' }).then(doi) });
  };

  const chipTang = (t) => h('span', { class: 'chip', style: { '--nen': TANG[t].nen, '--chu': TANG[t].chu } },
    icon(TANG[t].icon, { co: 22 }), h('span', { text: TANG[t].ten }));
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
    let dem = null;
    if (k.dem) {
      const so_dem = h('output', { class: 'dem-so', text: String(lay(`${khoa}.dem`, 0)) });
      const doiDem = (d) => {
        const n = Math.max(0, lay(`${khoa}.dem`, 0) + d);
        dat(`${khoa}.dem`, n || undefined);
        so_dem.textContent = String(n);
        doi();
      };
      dem = h('div', { class: 'dem', role: 'group', 'aria-label': 'Đếm cảnh' },
        h('span', { class: 'dem-nhan', text: 'Đếm cảnh' }),
        h('button', { type: 'button', class: 'nut nut-phu dem-nut', 'aria-label': 'Bớt 1 cảnh', on: { click: () => doiDem(-1) } }, '−1'),
        so_dem,
        h('button', { type: 'button', class: 'nut nut-chinh dem-nut', 'aria-label': 'Thêm 1 cảnh', on: { click: () => doiDem(1) } }, '+1'),
        h('p', { class: 'nhac', text: 'Mỗi lần hình trên phim đổi là 1 cảnh.' }));
    }
    const mau = k.tang ? TANG[k.tang].nen : '#FF7A21';
    return h('section', { class: 'the khoi-o', style: { '--mau': mau } },
      h('div', { class: 'khoi-dau' }, k.tang ? chipTang(k.tang) : null, h('h3', { text: k.hoi })),
      oChu(khoa, k.hoi),
      dem,
      h('div', { class: 'khoi-duoi' }, nut('Vẽ', { bieu_tuong: 'brush', kieu: 'phu', on: moVe }), nut_anh));
  };

  const khoiChon = (k) => {
    const khoa = khoaKhoi(buoi.so, hd, k);
    const cac_nut = k.lua_chon.map((c) => h('button', {
      type: 'button', role: 'radio', class: 'the-chon', 'aria-checked': String(lay(khoa) === c.id),
      on: { click: () => { dat(khoa, c.id); capNhat(); doi(); } },
    }, h('span', { class: 'the-chon-phu', text: c.phu }), h('span', { class: 'the-chon-nhan', text: c.nhan }), icon('check', { co: 26, lop: 'the-chon-dau' })));
    const capNhat = () => cac_nut.forEach((b, i) => b.setAttribute('aria-checked', String(lay(khoa) === k.lua_chon[i].id)));
    return h('section', { class: 'khoi-chon rong' }, h('h3', { text: k.hoi }),
      h('div', { class: 'luoi-chon', role: 'radiogroup', 'aria-label': k.hoi }, cac_nut));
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

  // Ô gõ ngắn kèm thẻ gợi ý (nhân vật buổi 2, từ tính cách buổi 3).
  const khoiGoiY = (k) => {
    const khoa = khoaKhoi(buoi.so, hd, k);
    const o = h('input', {
      class: 'o-nhap', type: 'text', maxlength: String(k.dai || 60), value: lay(khoa, ''), 'aria-label': k.hoi,
      placeholder: k.o_goi_y, autocomplete: 'off', enterkeyhint: 'done',
    });
    const chip = k.goi_y.map((g) => h('button', {
      type: 'button', class: 'chip-goi-y', 'aria-pressed': String(lay(khoa) === g),
      on: { click: () => { o.value = g; dat(khoa, g); capNhat(); doi(); } },
    }, g));
    const capNhat = () => chip.forEach((c, i) => c.setAttribute('aria-pressed', String(o.value.trim() === k.goi_y[i])));
    o.addEventListener('input', () => { dat(khoa, o.value); capNhat(); doi(); });
    const goi_y = [
      k.nhac ? h('p', { class: 'nhac' }, k.hinh_nhac ? hinhNhanVat(k.hinh_nhac, 'nv-pai') : null, h('span', { text: k.nhac })) : null,
      h('div', { class: 'hang-chip' }, chip),
    ];
    return h('section', { class: `the khoi-nv${k.o_sau ? '' : ' rong'}` },
      h('h3', { text: k.hoi }), k.o_sau ? [...goi_y, o] : [o, ...goi_y]);
  };

  const khoiPhan = (k) => {
    const p = PHAN[k.phan];
    const khoa = khoaKhoi(buoi.so, hd, k);
    return h('section', { class: 'the khoi-o', style: { '--mau': p.nen } },
      h('div', { class: 'khoi-dau' }, chipPhan(k.phan), h('h3', { text: p.hoi })),
      oChu(khoa, `${p.ten}: ${p.hoi}`),
      k.goi_y ? h('p', { class: 'nhac' }, icon('bulb', { co: 22 }), h('span', { text: k.goi_y })) : null);
  };

  const khoiKhung = (k) => {
    const p = PHAN[k.phan];
    const o = oAnh(ctx, {
      khoa: khoaKhoi(buoi.so, hd, k), ten: `tranh khung ${p.ten}`, ve_ngay: true, ten_ve: `Khung ${p.ten}`,
      trong: [icon(p.icon, { co: 40 }), h('strong', { text: p.ten }), h('span', { text: 'Chưa có tranh' })],
    });
    const cau = lay(`b${buoi.so}.kich_ban.${k.phan}`, '').trim();
    return h('section', { class: 'the khoi-khung', style: { '--mau': p.nen, '--nhat': p.nhat } },
      h('div', { class: 'khoi-dau' }, chipPhan(k.phan)),
      o.vung,
      h('p', { class: 'khung-cau' }, cau ? `Câu của em: ${cau}` : 'Em chưa viết phần này ở bài Kịch bản của em.'),
      h('div', { class: 'khoi-duoi' }, o.cac_nut));
  };

  const khoiPhim = (k) => {
    const khoa = khoaKhoi(buoi.so, hd, k);
    const ban_ghi = []; // nạp sẵn để bấm "Chiếu phim" là chạy ngay (tiếng cần chạy trong lúc bấm)
    const o_nho = KHOA_PHIM.khung.map((kk, i) => {
      const p = PHAN[`p${i + 1}`];
      const img = h('img', { alt: p.ten, hidden: true });
      const trong = h('span', { class: 'khung-trong nho' }, icon(p.icon, { co: 28 }), h('strong', { text: p.ten }));
      napAnhNho(img, kk).then((bg) => {
        ban_ghi[i] = bg;
        img.hidden = !bg;
        trong.hidden = !!bg;
      });
      return h('div', { class: 'phim-o', style: { '--nhat': p.nhat } }, img, trong);
    });
    const chieu = () => {
      const ho_so = lay('ho_so');
      moPhim({
        biet_danh: ho_so.biet_danh,
        khung: KHOA_PHIM.khung.map((_, i) => {
          const p = PHAN[`p${i + 1}`];
          return { ten: p.ten, nen: p.nen, nhat: p.nhat, chu: p.chu, icon: p.icon, anh: ban_ghi[i]?.blob, cau: lay(KHOA_PHIM.phan[i], '') };
        }),
        khi_xem_het: () => { datNgay(khoa, true); doi(); },
      });
    };
    return h('section', { class: 'the khoi-phim rong' },
      h('div', { class: 'phim-luoi' }, o_nho),
      h('p', { class: 'nhac', text: 'Phim dài khoảng nửa phút. Khung nào chưa có tranh thì phim hiện ô trống.' }),
      h('div', { class: 'hang-nut' }, nut('Chiếu phim', { bieu_tuong: 'player_play', kieu: 'chinh', lop: 'nut-to', on: chieu })));
  };

  const DUNG = {
    muc: khoiMuc, o: khoiO, chon: khoiChon, ve: khoiVe, link: khoiLink, goi_y: khoiGoiY, phan: khoiPhan, khung: khoiKhung, phim: khoiPhim,
    ...khoiBuoi3(ctx),
  };

  const luuAnhBaiLam = async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    try {
      const tep = await xuatAnhBaiLam(buoi, hd);
      hopLuuTep({ tieu_de: 'Ảnh bài làm của em', tep, xem_truoc: 'anh' });
    } catch (loi) {
      console.warn(loi);
      thongBao('Chưa tạo được ảnh, em thử lại nhé.');
    } finally {
      b.disabled = false;
    }
  };

  const el = h('main', { class: 'man man-hd' },
    h('header', { class: 'dau' },
      h('a', { class: 'nut nut-phu nut-tron', href: '#/', 'aria-label': 'Về trang chủ' }, icon('arrow_left')),
      h('div', { class: 'dau-chu' }, h('p', { class: 'dau-phu', text: `Buổi ${buoi.so}` }), h('h1', { class: 'tieu-de', tabindex: '-1', text: hd.ten }))),
    h('div', { class: 'hd-gioi-thieu' },
      hinhNhanVat(hd.hinh, 'hd-hinh'),
      h('div', { class: 'bong-thoai trai' }, h('p', { class: 'bt-loi', text: hd.loi }), hd.phu ? h('p', { class: 'bt-phu', text: hd.phu }) : null,
        hd.ghi ? h('p', { class: 'bt-phu', text: hd.ghi }) : null)),
    hd.khoi.some((k) => ['o', 'phan', 'cau_mau', 've_nv'].includes(k.loai))
      ? h('p', { class: 'nhac nhac-mic' }, icon('microphone', { co: 22 }), h('span', { text: 'Muốn nói thay vì gõ? Bấm nút micro trên bàn phím.' }))
      : null,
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
