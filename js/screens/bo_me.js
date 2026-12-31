// Mục dành cho bố mẹ, thầy: nộp kết quả cho thầy, các buổi em được làm, xuất PDF, cách thêm app vào màn hình chính,
// chỗ lưu bài, xoá toàn bộ bài làm.
import { lay, xoaHet, thongTinLuu, xinLuuBen } from '../db.js';
import { h, icon, nut, hinhNhanVat, xacNhan, thongBao, hopLuuTep, gioPhut, ngayThang } from '../ui.js';
import { dich, ngonNgu } from '../dich.js';
import { xuatPdfTongKet, xuatPdfCaLop } from '../tong_ket.js';
import { PHIEN_BAN, NGAY_PHIEN_BAN } from '../content.js';
import { BO_ME_B3 } from '../noi_dung_b3.js';
import { caiDatNop, trangThaiNop, suKienNop, batNop, tatNop, guiLaiNgay, lucThayXoa, DIA_CHI_APP, CHU_CAC_THU } from '../nop_ket_qua.js';
import { CAC_BUOI_CO_HD } from '../chi_tiet.js';
import { buoiMo, buoiThay, buoiTam, daMo, theoThay, datBuoi, hoiNgay, suKienBuoi } from '../mo_buoi.js';
import { daMoHetB2, moHetB2 } from '../buoi2.js';
import { daMoHetB3, moHetB3 } from '../buoi3.js';
import { boBe, nhieuBe } from '../cac_be.js';
import { daiDiaChiMoi, nutNgonNgu } from './chao.js';

const buoc = (...con) => h('li', {}, ...con);
const TOI_DA_ANH_MAY = 60; // bằng TOI_DA_ANH_MAY ở máy chủ (may_chu_lop/lib/bao_ve.js)
const TEN_MIEN = new URL(DIA_CHI_APP).host;

function loiRiengTu() {
  const giu = 'Đổi máy hay xoá dữ liệu trình duyệt thì bài làm mất; muốn giữ, bấm "Xuất PDF tổng kết" ở trên hoặc "Lưu ảnh bài làm về máy" ở mỗi hoạt động.';
  if (!caiDatNop()) {
    return `Bài làm chỉ lưu trong máy này (IndexedDB của trình duyệt). App không có tài khoản, không hỏi họ tên thật, và đang không gửi gì đi vì mục Nộp kết quả cho thầy đang tắt. ${giu}`;
  }
  return 'Chữ, tranh, ảnh của em lưu trong máy này (IndexedDB của trình duyệt). Mục Nộp kết quả cho thầy đang bật: '
    + `máy gửi lên máy chủ của lớp (Vercel và Upstash, đặt ở Singapore) ${CHU_CAC_THU}. `
    + 'Khi em ở trang chủ, máy còn hỏi máy chủ thầy đã mở buổi nào (chỉ gửi mã của máy). '
    + 'Thầy xoá dữ liệu này khi khoá học kết thúc; dữ liệu cũng tự xoá sau 30 ngày không có bài mới. '
    + `App không có tài khoản và không hỏi họ tên thật. ${giu}`;
}

// Thẻ "Nộp kết quả cho thầy": tắt thì có nút Bật (thầy đã xoá kết quả của máy thì báo thêm); bật thì hiện lớp, lần gửi gần nhất, nút Gửi lại, nút Tắt.
function theNop() {
  const el = h('section', { class: 'the bm-the bm-nop', 'aria-labelledby': 'tieu-de-nop' });
  const tieuDe = () => h('h2', { id: 'tieu-de-nop' }, icon('star'), ' Nộp kết quả cho thầy');

  const veTat = () => {
    const loi = h('p', { class: 'bm-nop-loi', role: 'alert' });
    const nut_bat = nut('Bật nộp kết quả', {
      bieu_tuong: 'check', kieu: 'chinh',
      on: async () => {
        nut_bat.disabled = true;
        loi.textContent = '';
        try {
          const da_gui = await batNop();
          thongBao(da_gui ? 'Đã bật. Kết quả đã gửi cho thầy.' : 'Đã bật. App sẽ gửi khi có mạng.', { ms: 3500 });
        } catch (e) {
          loi.textContent = dich(e.message);
          nut_bat.disabled = false;
        }
      },
    });
    const luc_xoa = lucThayXoa();
    const bao_xoa = luc_xoa ? [h('p', { class: 'nhac bm-nop-loi', role: 'status' }, icon('alert_triangle', { co: 22 }),
      h('span', { text: `Thầy đã xoá kết quả của máy này khỏi lớp (ngày ${ngayThang(luc_xoa)}) nên máy đã thôi nộp. Muốn nộp lại thì bấm Bật nộp kết quả.` }))] : [];
    el.replaceChildren(tieuDe(), ...bao_xoa,
      h('p', { text: `Khi bật, máy này tự gửi lên máy chủ của lớp để thầy xem ngay trên Sổ lớp và chiếu Bảng vinh danh: ${CHU_CAC_THU}. `
        + 'Máy cũng mở, khoá các buổi theo thầy chọn ở Sổ lớp. '
        + 'App không hỏi họ tên thật: em dùng biệt danh, không ghi họ tên thật vào bài; ảnh chỉ chụp bài làm, không chụp mặt em.' }),
      h('div', { class: 'hang-nut' }, nut_bat), loi);
  };

  const veBat = (c) => {
    const tt = trangThaiNop();
    const dong = tt.dang_gui ? 'Đang gửi…'
      : tt.loi ? tt.loi
        : tt.luc ? `Đã gửi lúc ${gioPhut(tt.luc)}. Bài mới tự gửi sau vài giây.`
          : 'Chưa gửi trong lần mở app này. App sẽ tự gửi sau vài giây.';
    const dong_anh = tt.anh_du ? ` Máy đã gửi đủ ${TOI_DA_ANH_MAY} tranh, ảnh; tranh, ảnh mới chỉ lưu trên máy này.`
      : tt.anh_cho ? ` Còn ${tt.anh_cho} tranh, ảnh chờ gửi.` : '';
    const nut_gui = nut('Gửi lại ngay', {
      bieu_tuong: 'repeat', kieu: 'phu',
      on: async () => {
        const da_gui = await guiLaiNgay();
        thongBao(da_gui ? 'Đã gửi kết quả cho thầy.' : trangThaiNop().loi || 'Chưa gửi được, app sẽ tự thử lại.', { ms: 4000 });
      },
    });
    const nut_tat = nut('Tắt và rút kết quả', {
      bieu_tuong: 'x', kieu: 'phu',
      on: async () => {
        const dong_y = await xacNhan({
          tieu_de: 'Tắt nộp kết quả?',
          loi: 'Máy này ngừng gửi; kết quả và bài làm đã gửi (cả tranh, ảnh) được rút khỏi Sổ lớp và Bảng vinh danh. Bài làm trên máy vẫn giữ nguyên.',
          dong_y: 'Tắt', thoi: 'Không tắt',
        });
        if (!dong_y) return;
        const da_rut = await tatNop();
        thongBao(da_rut ? 'Đã tắt và rút kết quả của máy này.' : 'Đã tắt trên máy này. Chưa rút được kết quả vì mất mạng, thầy xoá ở Sổ lớp nhé.', { ms: 5000 });
      },
    });
    el.replaceChildren(tieuDe(),
      h('p', {}, 'Đang bật cho lớp ', h('strong', { text: c.ten_lop || c.ma }), '. Máy tự gửi kết quả và bài làm (chữ, đáp án, ảnh thu nhỏ của tranh, ảnh) mỗi khi em làm thêm bài.'),
      h('p', { class: `nhac${tt.loi ? ' bm-nop-loi' : ''}`, role: 'status' }, icon(tt.loi ? 'alert_triangle' : 'check', { co: 22 }), h('span', { text: dich(dong) + dich(dong_anh) })),
      h('div', { class: 'hang-nut' }, nut_gui, nut_tat));
  };

  const ve = () => {
    const c = caiDatNop();
    if (c) veBat(c);
    else veTat();
  };
  ve();
  return { el, ve };
}

// Thẻ "Buổi em được làm" (mo_buoi.js). Máy đang bật nộp: các buổi theo thầy mở ở Sổ lớp, có nút hỏi lại thầy ngay; buổi
// thầy chưa mở thì người lớn mở tạm được (lúc mất mạng), máy hỏi lại được thầy thì bỏ phần mở tạm. Máy chưa bật: người
// lớn mở, khoá từng buổi trên máy.
function theBuoiHoc() {
  const el = h('section', { class: 'the bm-the bm-buoi', 'aria-labelledby': 'tieu-de-buoi' });
  let da_ve = '';
  const ve = () => {
    const thay = theoThay();
    const mo = buoiMo();
    const cua_thay = buoiThay();
    const chu_ky = JSON.stringify([thay, [...mo], [...cua_thay], [...buoiTam()]]);
    if (chu_ky === da_ve) return;
    da_ve = chu_ky;
    const dang_chon = el.contains(document.activeElement) ? document.activeElement.dataset.buoi : null;
    const cac_nut = CAC_BUOI_CO_HD.map((so) => {
      if (thay && cua_thay.has(so)) {
        return h('button', { type: 'button', class: 'nut nut-phu bm-buoi-nut mo', 'aria-pressed': 'true', disabled: true, dataset: { buoi: so } },
          icon('check'), h('span', { text: `Buổi ${so}: thầy đã mở` }));
      }
      const dang_mo = mo.has(so);
      const chu = !dang_mo ? 'đang khoá' : thay ? 'mở tạm' : 'đang mở';
      return h('button', {
        type: 'button', class: `nut nut-phu bm-buoi-nut${dang_mo ? ' mo' : ''}`, 'aria-pressed': String(dang_mo), dataset: { buoi: so },
        on: { click: () => datBuoi(so, !dang_mo) },
      }, icon(dang_mo ? 'check' : 'lock'), h('span', { text: `Buổi ${so}: ${chu}` }));
    });
    const loi = thay
      ? 'Máy đang nộp kết quả nên các buổi mở, khoá theo thầy chọn ở Sổ lớp; khi em ở trang chủ, máy hỏi lại thầy 20 giây một lần. '
        + 'Mất mạng mà cần mở ngay thì bấm mở tạm buổi đó ở đây; hỏi lại được thầy thì máy theo thầy.'
      : 'Buổi đang khoá thì em không vào được, để em tập trung vào buổi đang học. Bấm để mở hoặc khoá từng buổi trên máy này. '
        + 'Bật Nộp kết quả cho thầy thì máy theo các buổi thầy mở ở Sổ lớp.';
    const nut_hoi = thay ? nut('Hỏi lại thầy ngay', {
      bieu_tuong: 'repeat', kieu: 'phu',
      on: async (e) => {
        const b = e.currentTarget;
        b.disabled = true;
        const duoc = await hoiNgay();
        if (b.isConnected) b.disabled = false;
        const ds = [...buoiThay()];
        thongBao(!duoc ? 'Chưa hỏi được thầy (máy đang mất mạng?). Thử lại sau ít phút nhé.'
          : ds.length ? `Thầy đang mở buổi ${ds.join(', ')}.` : 'Thầy đang khoá mọi buổi.', { ms: 4000 });
      },
    }) : null;
    // replaceChildren đổi null thành chữ "null", nên chỉ đưa vào các phần có thật.
    el.replaceChildren(h('h2', { id: 'tieu-de-buoi' }, icon('key'), ' Buổi em được làm'),
      h('p', { text: loi }),
      h('div', { class: 'hang-nut bm-buoi-ds' }, cac_nut),
      ...(nut_hoi ? [h('div', { class: 'hang-nut' }, nut_hoi)] : []));
    if (dang_chon) el.querySelector(`[data-buoi="${dang_chon}"]`)?.focus();
  };
  ve();
  return { el, ve };
}

// Buổi có bản đồ: nút mở sẵn cả chín hoạt động cho người lớn (bé nghỉ học, học bù). Buổi đang khoá thì thẻ của buổi ấy ẩn.
const MO_HET = [
  { so: 2, hinh: 'mountain', ten: 'Buổi 2: các hoạt động trên núi', daMoHet: daMoHetB2, moHet: moHetB2 },
  { so: 3, hinh: 'train', ten: 'Buổi 3: các hoạt động của đoàn tàu', daMoHet: daMoHetB3, moHet: moHetB3 },
];
function theMoHet({ so, hinh, ten, daMoHet, moHet }) {
  const el = h('section', { class: 'the bm-the', 'aria-labelledby': `tieu-de-mo-het-${so}` });
  let da_ve = '';
  const ve = () => {
    const het = daMoHet();
    const chu_ky = `${daMo(so)} ${het}`;
    if (chu_ky === da_ve) return;
    da_ve = chu_ky;
    el.hidden = !daMo(so);
    el.replaceChildren(h('h2', { id: `tieu-de-mo-het-${so}` }, icon(hinh), ' ', ten),
      h('p', { text: het
        ? 'Cả chín hoạt động đang mở sẵn trên máy này. Em chọn hoạt động nào cũng được.'
        : 'Bình thường các hoạt động mở lần lượt theo thầy. Bé nghỉ học hoặc học bù thì bố mẹ mở sẵn cả chín hoạt động ở đây.' }),
      h('div', { class: 'hang-nut' }, nut(het ? 'Mở lần lượt như trên lớp' : 'Mở sẵn cả chín hoạt động', {
        bieu_tuong: het ? 'lock' : hinh, kieu: 'phu', on: () => { moHet(!het); ve(); },
      })));
  };
  ve();
  return { el, ve };
}

// Buổi 3 con làm gì, AI làm gì, bố mẹ giúp gì.
function theBuoi3() {
  const el = h('section', { class: 'the bm-the bm-b3' }, h('h2', {}, icon('train'), ' ', BO_ME_B3.ten),
    h('dl', {}, BO_ME_B3.muc.flatMap((x) => [h('dt', { text: x.ten }), h('dd', { text: x.loi })])));
  const ve = () => { el.hidden = !daMo(3); };
  ve();
  return { el, ve };
}

export function manBoMe() {
  const thong_tin = h('p', { class: 'nhac', text: 'Đang xem dung lượng…' });
  thongTinLuu().then(({ ben, dung }) => {
    const mb = dung === null ? 'chưa rõ' : `${(dung / 1048576).toLocaleString(ngonNgu(), { maximumFractionDigits: 1 })} MB`;
    const ben_chu = ben === true ? 'trình duyệt đã đồng ý giữ lâu dài' : ben === false ? 'trình duyệt chưa hứa giữ lâu dài' : 'chưa rõ trình duyệt có giữ lâu dài không';
    thong_tin.textContent = dich(`Bài làm trên máy này đang dùng khoảng ${mb}; ${ben_chu}.`);
  });

  const the_nop = theNop();
  const the_buoi = theBuoiHoc();
  const the_theo_buoi = [theBuoi3(), ...MO_HET.map(theMoHet)];
  const rieng_tu = h('p', { text: loiRiengTu() });
  const khiBuoiDoi = () => {
    the_buoi.ve();
    the_theo_buoi.forEach((x) => x.ve());
  };
  const khiNopDoi = () => {
    the_nop.ve();
    khiBuoiDoi();
    rieng_tu.textContent = dich(loiRiengTu());
  };
  suKienNop.addEventListener('doi', khiNopDoi);
  suKienBuoi.addEventListener('doi', khiBuoiDoi);

  const ten_be = nhieuBe() ? lay('ho_so')?.biet_danh || '' : ''; // máy nhiều bé: chỉ xoá bài của bé đang mở
  const nut_xoa = nut(ten_be ? `Xoá bài làm của ${ten_be}` : 'Xoá toàn bộ bài làm trên máy', {
    bieu_tuong: 'trash', kieu: 'nguy',
    on: async () => {
      const dang_nop = !!caiDatNop();
      const rut = dang_nop ? ' Kết quả và bài làm máy này đã nộp cho thầy cũng được rút khỏi máy chủ của lớp.' : '';
      const dong_y = await xacNhan({
        tieu_de: 'Xoá toàn bộ bài làm?',
        loi: ten_be ? `Mọi chữ, tranh, ảnh chụp của ${ten_be} sẽ mất hẳn, không lấy lại được. Bài của bạn khác trên máy vẫn còn.${rut}`
          : `Mọi chữ, tranh, ảnh chụp và biệt danh trên máy này sẽ mất hẳn, không lấy lại được.${rut}`,
        dong_y: 'Xoá hết', thoi: 'Không xoá', nguy_hiem: true,
      });
      if (!dong_y) return;
      if (dang_nop) await tatNop();
      await xoaHet();
      thongBao('Đã xoá toàn bộ bài làm trên máy.');
      if (boBe()) {
        history.replaceState(null, '', '#/');
        location.reload();
      } else location.hash = '#/chao';
    },
  });

  const nut_pdf = nut('Xuất PDF tổng kết', {
    bieu_tuong: 'download', kieu: 'chinh',
    on: async (e) => {
      const b = e.currentTarget;
      b.disabled = true;
      thongBao('Đang tạo PDF, chờ một chút nhé.');
      try {
        const { tep, bia, so_trang } = await xuatPdfTongKet();
        if (b.isConnected) hopLuuTep({ tieu_de: `PDF tổng kết (${so_trang} trang)`, tep, xem_truoc: 'pdf', anh_xem: bia });
      } catch (loi) {
        console.warn('Không tạo được PDF tổng kết', loi);
        thongBao('Chưa tạo được PDF, bấm thử lại nhé.', { ms: 4000 });
      } finally {
        b.disabled = false;
      }
    },
  });

  // Gộp PDF cả lớp: thầy chọn các tệp PDF tổng kết của từng bé đã nhận được.
  const chon_tep = h('input', { type: 'file', accept: 'application/pdf,.pdf', multiple: true, hidden: true, 'aria-hidden': 'true', tabindex: '-1' });
  const nut_gop = nut('Chọn các tệp PDF để gộp', { bieu_tuong: 'users', kieu: 'phu', on: () => chon_tep.click() });
  chon_tep.addEventListener('change', async () => {
    const ds = [...chon_tep.files];
    chon_tep.value = '';
    if (!ds.length) return;
    nut_gop.disabled = true;
    thongBao('Đang gộp PDF, chờ một chút nhé.');
    try {
      const { tep, bia, so_be, bo_qua } = await xuatPdfCaLop(ds);
      if (bo_qua.length) thongBao(`Bỏ qua ${bo_qua.length} tệp không phải PDF tổng kết của một bé: ${bo_qua.join(', ')}`, { ms: 6000 });
      if (tep && nut_gop.isConnected) hopLuuTep({ tieu_de: `PDF cả lớp (${so_be} bé)`, tep, xem_truoc: 'pdf', anh_xem: bia });
    } catch (loi) {
      console.warn('Không gộp được PDF', loi);
      thongBao('Chưa gộp được PDF, thử lại nhé.', { ms: 4000 });
    } finally {
      nut_gop.disabled = false;
    }
  });

  const el = h('main', { class: 'man man-bo-me' },
    h('header', { class: 'dau' },
      h('a', { class: 'nut nut-phu nut-tron', href: '#/', 'aria-label': 'Về trang chủ' }, icon('arrow_left')),
      h('div', { class: 'dau-chu' }, h('h1', { class: 'tieu-de', tabindex: '-1', text: 'Dành cho bố mẹ và thầy' })),
      nutNgonNgu()),
    daiDiaChiMoi(),

    the_nop.el,
    the_buoi.el,
    ...the_theo_buoi.map((x) => x.el),

    h('section', { class: 'the bm-the bm-pdf' },
      h('h2', {}, icon('download'), ' Xuất PDF tổng kết'),
      h('p', { text: 'Gom kết quả trò chơi và bài làm trên máy này thành một tệp PDF khổ A4: trang đầu tóm tắt từng hoạt động, các trang sau ghi từng câu, từng thẻ và ảnh bài làm. '
        + 'Dùng để in ra hoặc giữ bài khi đổi máy. Máy đang nộp kết quả cho thầy thì không cần gửi tệp này cho thầy.' }),
      h('div', { class: 'hang-nut' }, nut_pdf)),

    h('section', { class: 'the bm-the bm-gop' },
      h('h2', {}, icon('users'), ' Gộp PDF cả lớp (dành cho thầy)'),
      h('p', { text: 'Thầy nhận PDF tổng kết của từng bé (qua Zalo), lưu về máy, rồi chọn tất cả các tệp ở đây. App gộp thành một tệp: trang đầu có bảng so kết quả các buổi đã học của cả lớp, sau đó là các trang của từng bé.' }),
      chon_tep,
      h('div', { class: 'hang-nut' }, nut_gop)),

    h('section', { class: 'the bm-the' },
      h('h2', {}, icon('device_ipad'), ' Thêm app vào màn hình chính (iPad)'),
      h('ol', { class: 'ds-buoc' },
        buoc('Mở Safari, gõ địa chỉ ', h('strong', { text: TEN_MIEN }), '.'),
        buoc('Bấm nút Chia sẻ ', icon('share_ios', { co: 22 }), ' ở thanh trên cùng.'),
        buoc('Chọn ', h('strong', { text: 'Thêm vào MH chính' }), ' (Add to Home Screen), rồi bấm ', h('strong', { text: 'Thêm' }), '.'),
        buoc('Từ nay mở app bằng biểu tượng Pai trên màn hình chính.')),
      h('p', { class: 'nhac' }, icon('alert_triangle', { co: 22 }),
        h('span', { text: 'Nếu chỉ mở bằng Safari, Safari có thể tự xoá bài làm sau 7 ngày dùng Safari mà không mở trang này. App đã thêm vào màn hình chính không bị xoá kiểu này.' })),
      h('p', { class: 'nhac' }, icon('alert_triangle', { co: 22 }),
        h('span', { text: 'App ở màn hình chính có chỗ lưu riêng: bài đã làm trong Safari không chuyển sang app. Nên thêm app trước khi em bắt đầu làm bài.' }))),

    h('section', { class: 'the bm-the' },
      h('h2', {}, icon('device_mobile'), ' Điện thoại Android (Chrome)'),
      h('ol', { class: 'ds-buoc' },
        buoc('Mở Chrome, gõ địa chỉ ', h('strong', { text: TEN_MIEN }), '.'),
        buoc('Bấm nút ', icon('dots_vertical', { co: 22 }), ' ở góc trên bên phải.'),
        buoc('Chọn ', h('strong', { text: 'Thêm vào màn hình chính' }), ' hoặc ', h('strong', { text: 'Cài đặt ứng dụng' }), '.'))),

    h('section', { class: 'the bm-the' },
      h('h2', {}, icon('lock'), ' Bài làm lưu ở đâu?'),
      rieng_tu,
      thong_tin,
      h('div', { class: 'hang-nut' }, nut('Xin giữ dữ liệu lâu dài', {
        bieu_tuong: 'check', kieu: 'phu',
        on: async () => thongBao((await xinLuuBen()) ? 'Trình duyệt đã đồng ý giữ dữ liệu lâu dài.' : 'Trình duyệt chưa đồng ý. Hãy thêm app vào màn hình chính.'),
      }))),

    h('section', { class: 'the bm-the bm-nguy' },
      h('h2', {}, icon('trash'), ' Xoá bài làm'),
      h('p', { text: 'Dùng khi cho bạn khác mượn máy. Nên xuất PDF tổng kết trước khi xoá.' }),
      h('div', { class: 'hang-nut' }, nut_xoa)),

    h('footer', { class: 'bm-cuoi' }, hinhNhanVat('mai_mim_cuoi', 'bm-mai'), h('p', { class: 'nhac', text: `Sổ tay đạo diễn · Bản thử ${PHIEN_BAN} (${NGAY_PHIEN_BAN})` })));
  return {
    el,
    don_dep: () => {
      suKienNop.removeEventListener('doi', khiNopDoi);
      suKienBuoi.removeEventListener('doi', khiBuoiDoi);
    },
  };
}
