// Hoạt động 5, Túi mù (thầy chiếu lên màn hình lớn). Bước 1-3: bốc túi chọn nhân vật (10 túi), làm gì (6 túi),
// ở đâu (6 túi); nút Xáo túi đổi món trong túi. Bước 4: câu của lớp và câu lệnh cho Flow (nút Chép câu lệnh).
// Bước 5: phim AI làm xong thì soi lỗi cùng Mai, thầy chạm Đúng hoặc Chưa đúng cho từng câu.
// Bước 6 (mở được khi soi lỗi xong): 24 tranh của 1 giây phim thử, em tìm tranh AI vẽ chưa đúng; câu nối sang bài về nhà.
// Lựa chọn lưu trên máy (khoá b1.tui-mu.trang_thai): tải lại trang hay quay lại từ Flow vẫn còn.
// Nút "Làm lại từ đầu" luôn có ở cuối màn khi đã có lựa chọn (thầy chạy thử trước giờ học, lớp trước dùng máy này).
import { TUI_MU } from '../../noi_dung_b1.js';
import { lay, dat } from '../../db.js';
import { h, icon, nut, hinhNhanVat, thongBao, xacNhan, moLopPhu, chanChamTrong, cho, tuCao } from '../../ui.js';
import { dich } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { xao, lapLanh, phaoGiay, itChuyenDong } from '../../hieu_ung.js';
import { khungB1, nutTiep } from './khung.js';
import { motGiay } from './mot_giay.js';

const KHOA = 'b1.tui-mu.trang_thai';
const LOAI = ['nhan_vat', 'lam_gi', 'o_dau'];
const MAU_TUI = ['#FF7A21', '#2EC4B6', '#EF476F', '#FFD166', '#3A86FF'];

// Hình vẽ sẵn (chuỗi SVG cố định, không có chữ của người dùng).
const SVG_TUI = '<svg viewBox="0 0 120 130" aria-hidden="true" focusable="false">'
  + '<path class="tm-bao" d="M36 44C20 58 14 76 14 92c0 24 20 32 46 32s46-8 46-32c0-16-6-34-22-48z"/>'
  + '<path class="tm-mieng" d="M30 32c3-16 16-22 30-12 14-10 27-4 30 12z"/>'
  + '<path class="tm-co" d="M34 30h52l3 16H31z"/>'
  + '<path class="tm-day" d="M33 40c18 7 36 7 54 0"/>'
  + '<circle class="tm-nut-day" cx="60" cy="43" r="5"/>'
  + '<circle class="tm-tron" cx="60" cy="88" r="22"/>'
  + '<text class="tm-hoi" x="60" y="99" text-anchor="middle">?</text></svg>';
const SVG_DAY_NHAY = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">'
  + '<path d="M22 72C8 10 92 10 78 72" fill="none" stroke="#EF476F" stroke-width="5" stroke-linecap="round"/>'
  + '<rect x="14" y="64" width="14" height="28" rx="6" fill="#FF7A21" stroke="#102A43" stroke-width="3" transform="rotate(-14 21 78)"/>'
  + '<rect x="72" y="64" width="14" height="28" rx="6" fill="#FF7A21" stroke="#102A43" stroke-width="3" transform="rotate(14 79 78)"/></svg>';

const tuSvg = (chuoi, lop) => {
  const el = h('span', { class: lop });
  el.innerHTML = chuoi;
  return el;
};

// Hình của một món trong túi: ảnh Pai, Mai; hình tự vẽ; hoặc emoji.
const hinhMon = (mon, lop) => (mon.anh ? hinhNhanVat(mon.anh, lop)
  : mon.ve ? tuSvg(SVG_DAY_NHAY, `${lop} tm-ve`)
    : h('span', { class: `${lop} emoji`, 'aria-hidden': 'true', text: mon.hinh }));

// Tên món đứng riêng (trên túi, thẻ mở túi, 3 thẻ của câu) viết hoa chữ đầu như nhãn ở các trò khác;
// trong câu của lớp và câu lệnh cho Flow, tên giữ chữ thường.
const nhanMon = (mon) => {
  const ten = dich(mon.ten);
  return ten.charAt(0).toUpperCase() + ten.slice(1);
};

const soiMoi = () => TUI_MU.soi_loi.map(() => null);

const trangThaiMoi = () => ({
  buoc: 0,
  xep: Object.fromEntries(LOAI.map((l) => [l, xao(TUI_MU[l].map((_, i) => i))])), // túi j đựng món xep[l][j]
  mo: Object.fromEntries(LOAI.map((l) => [l, []])), // các túi đã mở
  chon: Object.fromEntries(LOAI.map((l) => [l, null])), // món lớp đã chọn
  soi: soiMoi(), // true: Đúng, false: Chưa đúng
});

const hopLe = (t) => !!t && Number.isInteger(t.buoc) && t.buoc >= 0 && t.buoc < TUI_MU.buoc.length
  && Array.isArray(t.soi) && t.soi.length === TUI_MU.soi_loi.length
  && LOAI.every((l) => Array.isArray(t.xep?.[l]) && t.xep[l].length === TUI_MU[l].length && Array.isArray(t.mo?.[l])
    && (t.chon?.[l] === null || (Number.isInteger(t.chon?.[l]) && t.chon[l] < TUI_MU[l].length)));

export function manTuiMu() {
  const k = khungB1('tui-mu');
  let tt = lay(KHOA);
  if (!hopLe(tt)) tt = trangThaiMoi();
  const luu = () => dat(KHOA, tt);

  // Lớp phủ khoe món vừa bốc, phim 24 tranh đang phát: dừng khi rời bước hoặc rời màn.
  let lo = null;
  const dongLo = () => {
    lo?.dong();
    lo = null;
  };
  let dungPhim = null;
  k.don.add(dongLo);
  k.don.add(() => dungPhim?.());

  const soiXong = () => tt.soi.every((v) => v !== null);
  const denDuoc = (b) => LOAI.slice(0, Math.min(b, LOAI.length)).every((l) => tt.chon[l] !== null) && (b < 5 || soiXong());
  while (!denDuoc(tt.buoc)) tt.buoc -= 1;

  const vung = h('div', { class: 'tm-vung' });
  const nut_lam_lai = nut('Làm lại từ đầu', { bieu_tuong: 'repeat', kieu: 'phu', on: () => lamLai() });
  const chan = h('div', { class: 'tm-chan' }, nut_lam_lai);
  const laMoi = () => tt.buoc === 0 && LOAI.every((l) => !tt.mo[l].length && tt.chon[l] === null) && tt.soi.every((v) => v === null);
  const nut_buoc = TUI_MU.buoc.map((ten, b) => h('button', { type: 'button', class: 'tm-buoc', on: { click: () => denBuoc(b) } },
    h('b', { text: String(b + 1) }), h('span', { text: ten })));
  // Bước đã xong (có dấu tích): đã bốc túi; câu của lớp khi đã sang bước sau; soi lỗi khi đã chấm đủ 4 câu.
  const daXong = (b) => {
    if (b < LOAI.length) return tt.chon[LOAI[b]] !== null;
    if (b === 3) return tt.buoc > 3 || soiXong();
    return b === 4 && soiXong();
  };
  const thanh = h('ol', { class: 'tm-thanh', 'aria-label': 'Các bước' }, nut_buoc.map((b) => h('li', {}, b)));

  const capNhatBuoc = () => {
    nut_buoc.forEach((el, b) => {
      el.disabled = !denDuoc(b);
      if (b === tt.buoc) el.setAttribute('aria-current', 'step');
      else el.removeAttribute('aria-current');
      el.classList.toggle('xong', daXong(b));
    });
    chan.hidden = laMoi() || tt.buoc === TUI_MU.buoc.length - 1;
    const dang = nut_buoc[tt.buoc].getBoundingClientRect(); // điện thoại: cuộn thanh ngang cho thấy bước đang làm
    const khung = thanh.getBoundingClientRect();
    thanh.scrollLeft += dang.left - khung.left - (khung.width - dang.width) / 2;
  };

  function denBuoc(b) {
    if (!denDuoc(b)) return;
    tt.buoc = b;
    luu();
    ve();
  }

  function ve() {
    dungPhim?.();
    dungPhim = null;
    chanChamTrong(vung); // chạm đúp nút Tiếp: cú chạm thứ hai không rơi vào thứ vừa hiện ở bước mới
    vung.replaceChildren(tt.buoc < LOAI.length ? buocTui(tt.buoc) : [buocCau, buocSoi, buocMotGiay][tt.buoc - LOAI.length]());
    capNhatBuoc();
  }

  const nutSangBuoc = (b, kieu, bieu_tuong = 'chevron_right') => nut(`Tiếp: ${TUI_MU.buoc[b]}`, {
    bieu_tuong, kieu, lop: 'nut-to', on: () => { dongLo(); denBuoc(b); },
  });

  // Bước 1-3: các túi của một loại (nhân vật, làm gì, ở đâu).
  function buocTui(b) {
    const l = LOAI[b];
    const ds = TUI_MU[l];
    const luoi = h('div', { class: `tm-luoi tm-${ds.length}` });
    const nut_tiep = nutSangBuoc(b + 1, 'chinh');
    let dang_mo = false;

    const veTui = () => {
      nut_tiep.hidden = tt.chon[l] === null;
      luoi.replaceChildren(...tt.xep[l].map((m, j) => {
        const da_mo = tt.mo[l].includes(j);
        const mon = ds[m];
        const el = h('button', {
          type: 'button', class: `tm-tui${da_mo ? ' da-mo' : ''}${da_mo && tt.chon[l] === m ? ' dang-chon' : ''}`,
          style: { '--mau': MAU_TUI[j % MAU_TUI.length] }, 'aria-label': da_mo ? `Túi số ${j + 1}: ${nhanMon(mon)}` : `Túi số ${j + 1}`,
        },
        // Số túi đứng trước tên món, cách một dấu cách, đúng thứ tự trong tên nút ("Túi số 1: Pai")
        // để lệnh giọng nói gọi được bằng chữ đang hiện.
        h('span', { class: 'tm-so', text: String(j + 1) }), ' ',
        da_mo ? h('span', { class: 'tm-tui-mo' }, hinhMon(mon, 'tm-tui-hinh'), h('span', { class: 'tm-tui-ten', text: nhanMon(mon) }))
          : tuSvg(SVG_TUI, 'tm-tui-ve'));
        el.addEventListener('click', () => moTui(j, el));
        return el;
      }));
    };

    const hienMon = (m) => {
      const mon = ds[m];
      const hinh = h('div', { class: 'tm-lo-hinh' }, hinhMon(mon, 'tm-lo-anh'));
      const nut_sang = nutSangBuoc(b + 1, 'chinh');
      dongLo();
      lo = moLopPhu('tm-lo', { nhan: nhanMon(mon), cho_cham: 600 });
      const lop = lo.el;
      lop.append(h('div', { class: 'tm-lo-the' },
        hinh,
        h('p', { class: 'tm-lo-ten', text: nhanMon(mon) }),
        h('div', { class: 'hang-nut' }, nut('Bốc túi khác', { kieu: 'phu', lop: 'nut-to', on: dongLo }), nut_sang)));
      lop.addEventListener('click', (e) => { if (e.target === lop) dongLo(); });
      lop.addEventListener('keydown', (e) => { if (e.key === 'Escape') dongLo(); });
      keu('mo');
      nut_sang.focus({ preventScroll: true });
      requestAnimationFrame(() => lapLanh(hinh, 14));
    };

    async function moTui(j, el) {
      if (dang_mo) return;
      const m = tt.xep[l][j];
      if (!tt.mo[l].includes(j)) {
        dang_mo = true;
        keu('lac');
        el.classList.add('dang-lac');
        await cho(itChuyenDong() ? 0 : 650);
        dang_mo = false;
        if (!luoi.isConnected) return; // thầy đã sang bước khác (hoặc rời Túi mù) khi túi còn đang lắc
        tt.mo[l].push(j);
      }
      if (tt.chon[l] !== m) tt.soi = soiMoi(); // đổi món thì câu của lớp đổi, phải soi lỗi lại
      tt.chon[l] = m;
      luu();
      veTui();
      capNhatBuoc();
      luoi.children[j]?.focus({ preventScroll: true }); // đóng lớp phủ thì về lại túi này
      hienMon(m);
    }

    const xaoTui = () => {
      if (dang_mo) return;
      tt.xep[l] = xao(tt.xep[l]);
      tt.mo[l] = [];
      tt.chon[l] = null;
      tt.soi = soiMoi();
      luu();
      keu('lac');
      veTui();
      capNhatBuoc();
      luoi.classList.remove('vua-xao');
      void luoi.offsetWidth; // chạy lại hiệu ứng xáo
      luoi.classList.add('vua-xao');
    };

    veTui();
    return h('div', { class: 'tm-buoc-tui' },
      h('div', { class: 'tm-dau-buoc' },
        h('p', { class: 'tm-loi', text: TUI_MU.loi_buoc[b] }),
        h('div', { class: 'tm-dau-nut' }, nut('Xáo túi', { bieu_tuong: 'arrows_shuffle', kieu: 'phu', on: xaoTui }), nut_tiep)),
      luoi);
  }

  // Bước 4: câu của lớp và câu lệnh cho Flow.
  function buocCau() {
    const [nv, lam, noi] = LOAI.map((l) => TUI_MU[l][tt.chon[l]]);
    const lenh = dich(TUI_MU.cau_lenh(dich(nv.mo_ta || nv.ten), dich(lam.ten), dich(noi.ten)));
    const o_lenh = h('textarea', { class: 'tm-lenh', readonly: true, rows: 4, 'aria-label': 'Câu lệnh cho Flow', value: lenh });
    tuCao(o_lenh);
    const chep = async () => {
      keu('cham');
      try {
        await navigator.clipboard.writeText(lenh);
        thongBao('Đã chép câu lệnh.', { hinh: 'pai_cuoi_lon' });
      } catch {
        // Trình duyệt không cho chép tự động: chọn sẵn chữ để thầy bấm giữ và chép.
        o_lenh.focus({ preventScroll: true });
        o_lenh.select();
        let ok = false;
        try {
          ok = document.execCommand('copy');
        } catch {
          ok = false;
        }
        thongBao(ok ? 'Đã chép câu lệnh.' : 'Chưa chép được. Bấm giữ vào câu lệnh rồi chọn Sao chép.', { ms: 4500 });
      }
    };
    const phan = TUI_MU.cau_lop(dich(nv.ten), dich(lam.ten), dich(noi.ten));
    return h('div', { class: 'tm-cau' },
      h('div', { class: 'tm-cau-trai' },
        h('div', { class: 'tm-ba' }, [nv, lam, noi].map((m, j) => h('div', { class: `tm-mon tm-mon-${j}` },
          hinhMon(m, 'tm-mon-hinh'), h('span', { text: nhanMon(m) })))),
        h('p', { class: 'tm-cau-lop' }, phan.map((p, j) => (j % 2 === 0 ? h('mark', { class: `tm-p${j / 2}`, text: p }) : p)))),
      h('div', { class: 'tm-cau-phai' },
        h('h2', { class: 'tm-tieu', text: 'Câu lệnh cho Flow' }),
        o_lenh,
        h('div', { class: 'hang-nut' }, nut('Chép câu lệnh', { bieu_tuong: 'copy', kieu: 'chinh', lop: 'nut-to', on: chep })),
        nv.ghi ? h('p', { class: 'tm-ghi' }, hinhNhanVat(nv.anh, 'tm-ghi-hinh'), h('span', { text: nv.ghi })) : null,
        h('p', { class: 'tm-loi-nho', text: TUI_MU.loi_buoc[3] }),
        h('div', { class: 'hang-nut' }, nutSangBuoc(4, 'phu', 'search'))));
  }

  // Bước 5: soi lỗi cùng Mai. Đủ 4 câu thì Mai chốt, mừng một lần, mở bước 24 tranh.
  function buocSoi() {
    const ten = Object.fromEntries(LOAI.map((l) => [l, TUI_MU[l][tt.chon[l]].ten]));
    let da_mung = soiXong();
    const ket = h('div', { class: 'tm-ket' },
      h('div', { class: 'tm-ket-mai' }, hinhNhanVat('mai_cuoi_tit', 'tm-ket-hinh'), h('p', { class: 'tm-ket-loi', text: TUI_MU.ket_mai })),
      h('div', { class: 'hang-nut' }, nutSangBuoc(5, 'chinh')));
    const cap_nut = TUI_MU.soi_loi.map(() => [true, false].map((v) => h('button', { type: 'button', class: `tm-dg ${v ? 'dung' : 'sai'}` },
      icon(v ? 'check' : 'x'), h('span', { text: v ? 'Đúng' : 'Chưa đúng' }))));
    const capNhat = () => {
      cap_nut.forEach((cap, j) => cap.forEach((b, x) => b.setAttribute('aria-pressed', String(tt.soi[j] === (x === 0)))));
      const du = soiXong();
      ket.hidden = !du;
      capNhatBuoc();
      if (du && !da_mung) {
        da_mung = true;
        k.xong();
        phaoGiay();
        keu('xong');
        requestAnimationFrame(() => ket.scrollIntoView({ block: 'nearest', behavior: itChuyenDong() ? 'auto' : 'smooth' }));
      }
    };
    cap_nut.forEach((cap, j) => cap.forEach((b, x) => b.addEventListener('click', () => {
      tt.soi[j] = x === 0;
      luu();
      keu(x === 0 ? 'dung' : 'cham');
      capNhat();
    })));
    capNhat();
    return h('div', { class: 'tm-soi' },
      hinhNhanVat('mai_kinh_lup_lon', 'tm-soi-mai'),
      h('div', { class: 'tm-soi-phai' },
        h('p', { class: 'tm-loi', text: TUI_MU.loi_buoc[4] }),
        h('ol', { class: 'tm-soi-ds' }, TUI_MU.soi_loi.map((cau, j) => h('li', {},
          h('p', { text: cau(ten) }),
          h('div', { class: 'tm-dg-nhom', role: 'group', 'aria-label': cau(ten) }, cap_nut[j])))),
        ket));
  }

  // Bước 6: 24 tranh của 1 giây phim thử, rồi câu nối sang bài về nhà.
  function buocMotGiay() {
    const phim = motGiay(TUI_MU.mot_giay);
    dungPhim = phim.dung;
    return h('div', { class: 'tm-mg' },
      h('p', { class: 'tm-loi', text: TUI_MU.loi_buoc[5] }),
      phim.el,
      h('div', { class: 'tm-mg-ket' },
        h('p', { class: 'b1-cau-noi', text: TUI_MU.ket.cau_noi }),
        h('div', { class: 'hang-nut' },
          nut('Làm lại từ đầu', { bieu_tuong: 'repeat', kieu: 'phu', lop: 'nut-to', on: lamLai }),
          nutTiep(TUI_MU.ket.tiep, '#/b/1/ve_nha'))));
  }

  async function lamLai() {
    const dong_y = await xacNhan({ tieu_de: 'Làm lại từ đầu?', loi: 'Túi được xáo lại, lựa chọn của lớp sẽ mất.', dong_y: 'Làm lại' });
    if (!dong_y) return;
    tt = trangThaiMoi();
    luu();
    ve();
  }

  k.than.replaceChildren(thanh, vung, chan);
  requestAnimationFrame(capNhatBuoc); // lúc này màn đã nằm trong trang nên đo được chỗ của từng bước
  ve();
  return { el: k.el, don_dep: k.don_dep };
}
