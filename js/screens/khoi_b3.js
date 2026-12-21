// Các khối của buổi 3 (Chia cảnh và nhân vật): ảnh bảng phân cảnh, số cảnh, cảnh Cao trào,
// bảng Nhân vật × Cảnh, phác thảo nhân vật chính, câu giới thiệu 20 giây, đồng hồ, bài về nhà.
import { PHAN, KHOA_PHIM } from '../content.js';
import { lay, dat, datNgay } from '../db.js';
import { h, icon, nut, thongBao, xacNhan } from '../ui.js';
import { khoaKhoi } from '../tien_do.js';
import { TOI_DA_NV, soCanh, caoTrao, bangNv, coTen, nvCoTen, canhCua, nvChinh, noiSo } from '../buoi3.js';
import { oAnh } from './o_anh.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const CAO_TRAO = PHAN.p2;

const taoId = () => `nv${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const moiNv = () => ({ id: taoId(), ten: '', canh: [] });

function svg(the, thuoc_tinh) {
  const el = document.createElementNS(SVG_NS, the);
  for (const [k, v] of Object.entries(thuoc_tinh)) el.setAttribute(k, v);
  return el;
}

// ctx: { buoi, hd, doi, napAnhNho, ve, oChu, chipPhan, nghe, don } của màn hoạt động.
export function khoiBuoi3(ctx) {
  const khoaCua = (k) => khoaKhoi(ctx.buoi.so, ctx.hd, k);
  // Nút sang hoạt động khác của buổi 3 khi bài đó chưa làm.
  const nutSang = (chu, id) => h('a', { class: 'nut nut-phu', href: `#/b/3/${id}` }, icon('chevron_right'), h('span', { text: chu }));
  const nhac = (ten_icon, chu) => h('p', { class: 'nhac' }, icon(ten_icon, { co: 22 }), h('span', { text: chu }));

  // a. Ảnh tờ Bảng phân cảnh: 1 hoặc 2 ảnh, giữ nguyên cả tờ.
  const anhPhieu = (k) => {
    const khoa = khoaCua(k);
    const o = [1, 2].map((i) => oAnh(ctx, {
      khoa: `${khoa}.${i}`, ten: `ảnh bảng phân cảnh ${i}`, cat: false, lop: 'phieu',
      nhan_chup: i === 1 ? 'Chụp bảng phân cảnh' : 'Chụp thêm 1 ảnh',
      trong: [icon('camera', { co: 40 }), h('span', { text: i === 1 ? 'Ảnh 1' : 'Ảnh 2, nếu cần' })],
    }));
    return h('section', { class: 'the khoi-anh-phieu rong' },
      h('h3', { text: k.nhan }),
      h('div', { class: 'luoi-phieu' }, o.map((x) => h('div', { class: 'o-phieu' }, x.vung, h('div', { class: 'khoi-duoi' }, x.cac_nut)))));
  };

  // a. Số cảnh: chọn 1 số.
  const soCanhKhoi = (k) => {
    const khoa = khoaCua(k);
    const cac_so = Array.from({ length: k.den - k.tu + 1 }, (_, i) => k.tu + i);
    const cac_nut = cac_so.map((n) => h('button', {
      type: 'button', role: 'radio', class: 'nut-so', 'aria-label': `${n} cảnh`,
      on: { click: () => { dat(khoa, n); ctx.doi(); } },
    }, String(n)));
    ctx.nghe.add(() => cac_nut.forEach((b, i) => b.setAttribute('aria-checked', String(lay(khoa) === cac_so[i]))));
    return h('section', { class: 'the khoi-so-canh' },
      h('h3', { text: k.hoi }),
      h('div', { class: 'hang-so', role: 'radiogroup', 'aria-label': k.hoi }, cac_nut),
      nhac('bulb', k.goi_y));
  };

  // a. Cảnh Cao trào: chọn được nhiều cảnh.
  const caoTraoKhoi = (k) => {
    const khoa = khoaCua(k);
    const luoi = h('div', { class: 'hang-canh', role: 'group', 'aria-label': k.hoi });
    const loi_nhac = h('p', { class: 'nhac' });
    const thieu = nhac('alert_triangle', 'Em chọn số cảnh ở trên trước nhé.');
    const bat = (so) => {
      const chon = caoTrao();
      dat(khoa, chon.includes(so) ? chon.filter((c) => c !== so) : [...chon, so].sort((a, b) => a - b));
      ctx.doi();
    };
    let n_cu = -1;
    ctx.nghe.add(() => {
      const n = soCanh();
      const chon = caoTrao();
      if (n !== n_cu) {
        n_cu = n;
        luoi.replaceChildren(...Array.from({ length: n }, (_, i) => h('button', {
          type: 'button', class: 'nut-canh', on: { click: () => bat(i + 1) },
        }, icon(CAO_TRAO.icon, { co: 22 }), h('span', { text: `Cảnh ${i + 1}` }))));
      }
      [...luoi.children].forEach((b, i) => b.setAttribute('aria-pressed', String(chon.includes(i + 1))));
      const du = chon.length >= 2;
      loi_nhac.replaceChildren(icon(du ? 'check' : 'bulb', { co: 22 }), h('span', { text: du ? 'Cao trào có ít nhất 2 cảnh rồi.' : k.goi_y }));
      thieu.hidden = n > 0;
      loi_nhac.hidden = n === 0;
    });
    return h('section', { class: 'the khoi-cao-trao co-vach', style: { '--mau': CAO_TRAO.nen, '--nhat': CAO_TRAO.nhat } },
      h('div', { class: 'khoi-dau' }, ctx.chipPhan('p2'), h('h3', { text: k.hoi })),
      thieu, luoi, loi_nhac);
  };

  // b. Bảng Nhân vật × Cảnh: tối đa 6 dòng, số cột bằng số cảnh; em tự chọn nhân vật chính.
  const bangNvKhoi = (k) => {
    const khoa = khoaCua(k);
    const n = soCanh();
    const ct = caoTrao();
    const goc = bangNv();
    let ds = goc.ds.map((nv) => ({ id: nv.id, ten: nv.ten || '', canh: [...(nv.canh || [])] }));
    let chinh = goc.chinh;
    if (!ds.length) ds = [moiNv()];
    const luu = () => {
      dat(khoa, { ds: ds.map((nv) => ({ ...nv, canh: [...nv.canh] })), chinh });
      ctx.doi();
    };

    const than = h('tbody');
    const hang = new Map(); // id -> phần tử của dòng
    let luc_xoa = -Infinity; // lúc vừa xoá một dòng
    const nut_them = nut('Thêm nhân vật', { bieu_tuong: 'plus', kieu: 'phu', on: () => them() });
    const nhac_du = h('p', { class: 'nhac', text: 'Bảng có tối đa 6 nhân vật.' });

    const capNhat = () => {
      const dem = ds.map((nv) => nv.canh.filter((c) => c >= 1 && c <= n).length);
      const nhieu_nhat = Math.max(0, ...dem);
      const co_chinh = ds.some((nv) => nv.id === chinh && coTen(nv));
      ds.forEach((nv, i) => {
        const r = hang.get(nv.id);
        const ten = nv.ten.trim() || `nhân vật ${i + 1}`;
        const la_nhat = nhieu_nhat > 0 && dem[i] === nhieu_nhat;
        r.tr.classList.toggle('nhieu-nhat', la_nhat);
        r.dem.replaceChildren(h('span', { text: String(dem[i]) }), la_nhat ? icon('star', { co: 20, to_mau: true }) : '');
        r.tich.forEach((b, c) => {
          b.setAttribute('aria-pressed', String(nv.canh.includes(c + 1)));
          b.setAttribute('aria-label', `${ten} có ở cảnh ${c + 1}`);
        });
        const la_chinh = co_chinh && nv.id === chinh;
        r.vai.textContent = la_chinh ? 'Chính' : co_chinh ? 'Phụ' : 'Chọn';
        r.vai.setAttribute('aria-pressed', String(la_chinh));
        r.vai.setAttribute('aria-label', la_chinh ? `${ten} là nhân vật chính` : `Chọn ${ten} là nhân vật chính`);
        r.vai.disabled = !coTen(nv);
      });
      nut_them.disabled = ds.length >= TOI_DA_NV;
      nhac_du.hidden = ds.length < TOI_DA_NV;
    };

    const dongNv = (nv, i) => {
      const o_ten = h('input', {
        class: 'o-ten-nv', type: 'text', maxlength: '24', value: nv.ten, placeholder: 'Tên nhân vật',
        autocomplete: 'off', enterkeyhint: 'done', 'aria-label': `Tên nhân vật ${i + 1}`,
      });
      o_ten.addEventListener('input', () => { nv.ten = o_ten.value; luu(); capNhat(); });
      const tich = Array.from({ length: n }, (_, c) => h('button', {
        type: 'button', class: 'o-tich',
        on: { click: () => { nv.canh = nv.canh.includes(c + 1) ? nv.canh.filter((x) => x !== c + 1) : [...nv.canh, c + 1]; luu(); capNhat(); } },
      }, icon('check', { co: 30 })));
      const dem = h('td', { class: 'cot-dem' });
      const vai = h('button', { type: 'button', class: 'nut-vai', on: { click: () => { chinh = nv.id; luu(); capNhat(); } } });
      const xoa = nut('', {
        bieu_tuong: 'trash', kieu: 'phu', lop: 'nut-tron', nhan: `Xoá dòng nhân vật ${i + 1}`,
        on: async () => {
          if (performance.now() - luc_xoa < 500) return; // chạm đúp: dòng dưới vừa dồn lên đúng chỗ này
          const ten = nv.ten.trim();
          if ((ten || nv.canh.length) && !(await xacNhan({ tieu_de: ten ? `Xoá ${ten} khỏi bảng?` : 'Xoá dòng này?', dong_y: 'Xoá', thoi: 'Không xoá', nguy_hiem: true }))) return;
          ds = ds.filter((x) => x.id !== nv.id);
          if (chinh === nv.id) chinh = null;
          if (!ds.length) ds = [moiNv()];
          luc_xoa = performance.now();
          luu();
          veLai();
        },
      });
      const tr = h('tr', {},
        h('th', { scope: 'row', class: 'cot-ten' }, o_ten),
        tich.map((b, c) => h('td', { class: ct.includes(c + 1) ? 'cot-cao-trao' : '' }, b)),
        dem, h('td', { class: 'cot-vai' }, vai), h('td', { class: 'cot-xoa' }, xoa));
      hang.set(nv.id, { tr, o_ten, tich, dem, vai });
      return tr;
    };
    const veLai = () => {
      hang.clear();
      than.replaceChildren(...ds.map(dongNv));
      capNhat();
    };
    const them = () => {
      if (ds.length >= TOI_DA_NV) return;
      const nv = moiNv();
      ds.push(nv);
      veLai();
      hang.get(nv.id).o_ten.focus();
    };

    const bang = h('table', { class: 'bang-nv' },
      h('thead', {}, h('tr', {},
        h('th', { scope: 'col', class: 'cot-ten', text: 'Nhân vật' }),
        Array.from({ length: n }, (_, c) => h('th', { scope: 'col', class: ct.includes(c + 1) ? 'cot-canh cot-cao-trao' : 'cot-canh' },
          h('span', { class: 'chu-nho', text: 'Cảnh' }), h('span', { class: 'so-cot', text: String(c + 1) }))),
        h('th', { scope: 'col', class: 'cot-dem', text: 'Số cảnh' }),
        h('th', { scope: 'col', class: 'cot-vai', text: 'Vai' }),
        h('th', { scope: 'col', class: 'cot-xoa' }, h('span', { class: 'an', text: 'Xoá' })))),
      than);
    if (n) veLai();

    const dau_hieu = [
      [CAO_TRAO.icon, 'Gặp chuyện ở phần Cao trào'],
      ['star', 'Có mặt ở nhiều cảnh'],
      [PHAN.p3.icon, 'Là nhân vật giải quyết vấn đề'],
    ];
    return h('section', { class: 'the khoi-bang-nv rong' },
      h('h3', { text: 'Nhân vật nào có ở cảnh nào?' }),
      nhac('lock', 'Tên nhân vật trong phim, không gõ tên thật của người.'),
      nhac('bulb', 'Nhân vật có thể là con vật, đồ vật hay sinh vật tưởng tượng.'),
      n ? [
        h('div', { class: 'bang-cuon' }, bang),
        h('div', { class: 'chu-giai' },
          ct.length ? h('span', {}, h('i', { class: 'o-mau ngoc' }), h('span', { text: 'Cột xanh ngọc: cảnh Cao trào' })) : null,
          h('span', {}, h('i', { class: 'o-mau vang' }), h('span', { text: 'Dòng tô vàng: có ở nhiều cảnh nhất' }))),
        h('div', { class: 'khoi-duoi' }, nut_them, nhac_du),
      ] : h('div', { class: 'thieu' }, nhac('alert_triangle', 'Em chọn số cảnh ở bài Bảng phân cảnh trước nhé.'), nutSang('Mở Bảng phân cảnh', 'phan_canh')),
      h('div', { class: 'hoi-chinh' },
        h('h3', { text: 'Ai là nhân vật chính?' }),
        h('ul', { class: 'dau-hieu' }, dau_hieu.map(([ic, chu]) => h('li', {}, icon(ic, { co: 26 }), h('span', { text: chu })))),
        h('p', { class: 'nhac', text: 'Em chạm nút Chọn ở dòng của bạn ấy.' })));
  };

  // c. Ảnh phác thảo nhân vật chính (khung dọc 3:4).
  const anhNvKhoi = (k) => {
    const khoa = khoaCua(k);
    const chinh = nvChinh();
    const o = oAnh(ctx, { khoa, ten: 'tranh phác thảo', ti_le: 3 / 4, lop: 'doc', trong: [icon('camera', { co: 40 }), h('span', { text: 'Chưa có tranh' })] });
    return h('section', { class: 'the khoi-anh-nv' },
      h('h3', { text: k.nhan }),
      chinh ? h('p', { class: 'ten-chinh' }, icon('star', { co: 24, to_mau: true }), h('span', { text: `Nhân vật chính: ${chinh.ten.trim()}` }))
        : h('div', { class: 'thieu' }, nhac('alert_triangle', 'Em chưa chọn nhân vật chính.'), nutSang('Mở bảng Nhân vật × Cảnh', 'nhan_vat')),
      o.vung,
      h('div', { class: 'khoi-duoi' }, o.cac_nut));
  };

  // d. Câu giới thiệu: điền sẵn từ bài đã làm; ô "bạn ấy muốn" lấy từ kịch bản buổi 2, sửa được.
  const cauMauKhoi = (k) => {
    const khoa = khoaCua(k);
    const p1 = lay(KHOA_PHIM.phan[0], '').trim();
    if (lay(khoa) === undefined && p1 && !lay(`${khoa}.da_dien_san`)) { // chỉ điền sẵn một lần
      dat(khoa, p1);
      dat(`${khoa}.da_dien_san`, true);
    }
    const n = soCanh();
    const ct = caoTrao();
    const chinh = nvChinh();
    const dien = (gt) => h('span', { class: gt ? 'cho-dien ngan' : 'cho-dien ngan trong', text: gt || '___' });
    const o_muon = h('span', { class: 'cho-dien' });
    const nhac_b2 = nhac('bulb', 'Câu này lấy từ bài Kịch bản của em. Em sửa cho gọn nhé.');
    const capNhatMuon = () => {
      const v = lay(khoa, '').trim().replace(/[.!?…\s]+$/, '');
      o_muon.textContent = v || '___';
      o_muon.classList.toggle('trong', !v);
      nhac_b2.hidden = !(p1 && lay(khoa) === p1);
    };
    const o = ctx.oChu(khoa, 'Bạn ấy muốn gì?', 'Bạn ấy muốn…');
    o.id = 'o-muon';
    o.addEventListener('input', capNhatMuon);
    capNhatMuon();
    const thieu = [];
    if (!n) thieu.push(nutSang('Chọn số cảnh', 'phan_canh'));
    else if (!ct.length) thieu.push(nutSang('Chọn cảnh Cao trào', 'phan_canh'));
    if (!chinh) thieu.push(nutSang('Chọn nhân vật chính', 'nhan_vat'));
    return h('section', { class: 'the khoi-cau-mau rong' },
      h('h3', { text: 'Câu mẫu của em' }),
      h('p', { class: 'cau-mau' },
        'Phim của tớ có ', dien(n ? String(n) : ''), ' cảnh. Cao trào là cảnh số ', dien(ct.length ? noiSo(ct) : ''),
        '. Nhân vật chính là ', dien(chinh ? chinh.ten.trim() : ''), ', bạn ấy muốn ', o_muon, '.'),
      thieu.length ? h('div', { class: 'thieu' }, nhac('alert_triangle', 'Còn chỗ trống. Em làm nốt bài này nhé:'), h('div', { class: 'hang-nut' }, thieu)) : null,
      h('label', { class: 'nhan-o', for: 'o-muon', text: 'Bạn ấy muốn gì?' }),
      o,
      nhac_b2);
  };

  // d. Đồng hồ đếm ngược.
  const dongHoKhoi = (k) => {
    const khoa = khoaCua(k);
    const TONG = k.giay * 1000;
    const CHU_VI = 2 * Math.PI * 52;
    let con = TONG;
    let chay = false;
    let moc = 0;
    let hen = 0;
    const vach = svg('circle', { cx: 60, cy: 60, r: 52, class: 'dh-vach', 'stroke-dasharray': CHU_VI.toFixed(2), transform: 'rotate(-90 60 60)' });
    const vong = svg('svg', { viewBox: '0 0 120 120', class: 'dh-vong', 'aria-hidden': 'true' });
    vong.append(svg('circle', { cx: 60, cy: 60, r: 52, class: 'dh-nen' }), vach);
    const so = h('span', { class: 'dh-so', role: 'timer', 'aria-label': 'Số giây còn lại' });
    const loi = h('p', { class: 'dh-loi', 'aria-live': 'polite' });
    const nut_chay = nut('Bắt đầu', { bieu_tuong: 'player_play', kieu: 'chinh', lop: 'nut-to', on: () => (chay ? dung() : batDau()) });
    const nut_lai = nut('Làm lại', { bieu_tuong: 'repeat', kieu: 'phu', lop: 'nut-to', on: () => lamLai() });
    const nhanNut = (chu, ic) => nut_chay.replaceChildren(...nut(chu, { bieu_tuong: ic }).childNodes);
    const ve = () => {
      so.textContent = String(Math.ceil(con / 1000));
      vach.setAttribute('stroke-dashoffset', (CHU_VI * (1 - con / TONG)).toFixed(2));
    };
    const buoc = (bay_gio) => {
      con = Math.max(0, con - Math.max(0, bay_gio - moc)); // khung hình đầu có thể mang mốc sớm hơn moc
      moc = bay_gio;
      ve();
      if (con > 0) hen = requestAnimationFrame(buoc);
      else xong();
    };
    const batDau = () => {
      if (con <= 0) con = TONG;
      chay = true;
      moc = performance.now();
      loi.textContent = '';
      nhanNut('Dừng', 'player_pause');
      hen = requestAnimationFrame(buoc);
    };
    const dung = () => {
      chay = false;
      cancelAnimationFrame(hen);
      nhanNut('Nói tiếp', 'player_play');
    };
    const lamLai = () => {
      dung();
      con = TONG;
      loi.textContent = '';
      nhanNut('Bắt đầu', 'player_play');
      ve();
    };
    const xong = () => {
      chay = false;
      nhanNut('Nói lại', 'repeat');
      loi.textContent = `Hết ${k.giay} giây. Giỏi lắm!`;
      if (lay(khoa) !== true) {
        datNgay(khoa, true);
        thongBao('Em đã nói xong phần giới thiệu.', { hinh: 'pai_cuoi_lon' });
      }
      ctx.doi();
    };
    ctx.don.add(() => cancelAnimationFrame(hen));
    ve();
    return h('section', { class: 'the khoi-dong-ho rong' },
      h('h3', { text: `Đồng hồ ${k.giay} giây` }),
      h('div', { class: 'dh' }, h('div', { class: 'dh-mat' }, vong, so),
        h('div', { class: 'dh-ben' }, h('p', { class: 'nhac', text: 'Bấm Bắt đầu rồi nói câu mẫu của em.' }), loi, h('div', { class: 'hang-nut' }, nut_chay, nut_lai))));
  };

  // e. Bài về nhà: mỗi nhân vật 1 tranh, kèm câu bố mẹ hỏi.
  const veNvKhoi = (k) => {
    const khoa = khoaCua(k);
    const ds = nvCoTen();
    const chinh = nvChinh();
    if (!ds.length) {
      return h('section', { class: 'the thieu rong' }, nhac('alert_triangle', 'Em chưa ghi nhân vật nào.'), nutSang('Mở bảng Nhân vật × Cảnh', 'nhan_vat'));
    }
    return h('div', { class: 'luoi-nv rong' }, ds.map((nv) => {
      const ten = nv.ten.trim();
      const canh = canhCua(nv);
      const o = oAnh(ctx, { khoa: `${khoa}.${nv.id}`, ten: `tranh ${ten}`, ti_le: 3 / 4, lop: 'doc', trong: [icon('camera', { co: 40 }), h('span', { text: 'Chưa có tranh' })] });
      const vai = chinh ? (chinh.id === nv.id ? 'Chính' : 'Phụ') : '';
      return h('section', { class: 'the the-nv' },
        h('div', { class: 'khoi-dau' }, h('h3', { text: ten }), vai ? h('span', { class: `nhan-vai${vai === 'Chính' ? ' chinh' : ''}`, text: vai }) : null),
        o.vung,
        h('div', { class: 'khoi-duoi' }, o.cac_nut),
        h('p', { class: 'bo-me-hoi', text: 'Bố mẹ hỏi em:' }),
        h('p', { class: 'cau-hoi', text: 'Bạn này xuất hiện ở cảnh nào?' }),
        h('p', { class: 'nhac', text: canh.length ? `Theo bảng của em: cảnh ${noiSo(canh)}.` : 'Bảng của em chưa đánh dấu cảnh nào.' }),
        h('p', { class: 'cau-hoi', text: 'Vì sao phim cần bạn ấy?' }),
        ctx.oChu(`${khoa}.${nv.id}.vi_sao`, `Vì sao phim cần ${ten}?`));
    }));
  };

  return {
    anh_phieu: anhPhieu, so_canh: soCanhKhoi, cao_trao: caoTraoKhoi, bang_nv: bangNvKhoi,
    anh_nv: anhNvKhoi, cau_mau: cauMauKhoi, dong_ho: dongHoKhoi, ve_nv: veNvKhoi,
  };
}
