// Hoạt động 1, Đố vui Not Today: 4 câu, mỗi câu một màn, chạm vào thẻ hình để trả lời (không phải gõ chữ).
// Câu một đáp án: chấm ngay khi chạm. Câu nhiều đáp án: chạm hết rồi bấm Kiểm tra.
// Nút Nghe đọc đọc to câu hỏi và các đáp án nếu máy có giọng tiếng Việt.
// Màn kết: câu nối sang phần thầy giảng trên màn chiếu (chưa nhắc Ngôi nhà phim, slide sau mới mở).
import { CHUNG, DO_VUI } from '../../noi_dung_b1.js';
import { h, icon, nut } from '../../ui.js';
import { keu, timGiongViet, docTo, dungDoc } from '../../am_thanh.js';
import { xao, lapLanh } from '../../hieu_ung.js';
import { khungB1, oLoiNhac, manKet, nutTiep, nutChoiLai } from './khung.js';
import { luotMoi } from '../../ket_qua.js';

// Bé hay chạm đúp: lần chạm thứ hai không được lọt sang nút vừa hiện ở cùng chỗ (Kiểm tra thành Câu tiếp,
// Câu tiếp thành thẻ của câu sau), nên trong nửa giây sau khi màn đổi, app chưa nhận chạm (bàn phím vẫn nhận:
// lần bấm từ bàn phím có e.detail bằng 0).
const CHO_CHAM_MS = 500;

export function manDoVui() {
  const k = khungB1('do-vui');
  const so_cau = DO_VUI.cau.length;
  let i = 0;
  let giong = null;
  let doc = () => '';
  let doi_luc = 0;
  let luot = luotMoi('do-vui'); // đáp án em chọn, để thầy xem trong PDF tổng kết
  const vuaDoi = (e) => e.detail > 0 && performance.now() - doi_luc < CHO_CHAM_MS;

  const nut_doc = nut('Nghe đọc', { bieu_tuong: 'speakerphone', kieu: 'phu', on: () => docTo(doc(), giong) });
  nut_doc.hidden = true;
  timGiongViet().then((v) => {
    giong = v;
    nut_doc.hidden = !v;
  });

  const veCau = () => {
    dungDoc();
    const c = DO_VUI.cau[i];
    const ds = xao(c.dap_an);
    const chon = new Set();
    let da_cham = false;
    doc = () => `${c.hoi} ${ds.map((d) => d.chu).join('. ')}.`;

    const o = ds.map((d) => h('button', { type: 'button', class: 'dv-o', 'aria-pressed': 'false' },
      h('span', { class: 'dv-hinh', 'aria-hidden': 'true', text: d.hinh }),
      h('span', { class: 'dv-chu', text: d.chu }),
      h('span', { class: 'dv-dau' })));
    const nhac = oLoiNhac('mai_giai_thich', '');
    nhac.el.hidden = true;
    const nut_kiem = c.nhieu ? nut('Kiểm tra', { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: () => cham() }) : null;
    if (nut_kiem) nut_kiem.disabled = true;
    const cuoi = i === so_cau - 1;
    const nut_tiep = nut(cuoi ? 'Xong' : 'Câu tiếp', {
      bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to',
      on: (e) => {
        if (vuaDoi(e)) return;
        i += 1;
        if (i < so_cau) veCau();
        else ket();
      },
    });
    nut_tiep.hidden = true;

    // Chấm: thẻ đúng có dấu tích, thẻ em chọn sai có dấu x, thẻ sai em không chọn mờ đi.
    const cham = () => {
      da_cham = true;
      doi_luc = performance.now();
      const dung_het = ds.every((d, j) => !!d.dung === chon.has(j));
      luot.them({
        hoi: c.hoi,
        chon: ds.filter((_, j) => chon.has(j)).map((d) => d.chu),
        dap_an: c.dap_an.filter((d) => d.dung).map((d) => d.chu),
        dung: dung_het,
      });
      ds.forEach((d, j) => {
        const b = o[j];
        b.setAttribute('aria-disabled', 'true');
        const ket_qua = d.dung ? 'dung' : chon.has(j) ? 'sai' : 'mo';
        b.classList.add(ket_qua);
        if (ket_qua !== 'mo') {
          b.querySelector('.dv-dau').replaceChildren(icon(d.dung ? 'check' : 'x', { co: 22 }),
            h('span', { class: 'an', text: d.dung ? 'Đáp án đúng' : 'Chưa đúng' }));
        }
      });
      const ket_luan = dung_het ? CHUNG.dung : CHUNG.sai;
      nhac.el.hidden = false;
      nhac.hien(dung_het ? 'pai_cuoi_lon' : 'mai_soi_kinh_lup', `${ket_luan} ${c.giai_thich}`, dung_het ? 'dung' : 'sai');
      doc = () => `${ket_luan} ${c.giai_thich}`;
      keu(dung_het ? 'dung' : 'sai');
      if (dung_het) lapLanh(o[ds.findIndex((d) => d.dung)]);
      nut_kiem?.remove();
      nut_tiep.hidden = false;
      nut_tiep.focus({ preventScroll: true });
    };

    o.forEach((b, j) => b.addEventListener('click', (e) => {
      if (da_cham || vuaDoi(e)) return;
      keu('cham');
      if (!c.nhieu) {
        chon.add(j);
        b.setAttribute('aria-pressed', 'true');
        cham();
        return;
      }
      if (chon.has(j)) chon.delete(j);
      else chon.add(j);
      b.setAttribute('aria-pressed', String(chon.has(j)));
      nut_kiem.disabled = chon.size === 0;
    }));

    // Các chấm tiến độ chỉ để nhìn: chip "Câu 1/4" bên cạnh đã ghi số câu cho trình đọc màn hình.
    const cac_cham = h('div', { class: 'dv-tien-do', 'aria-hidden': 'true' },
      DO_VUI.cau.map((_, j) => h('span', { class: j < i ? 'xong' : j === i ? 'dang' : '' })));
    k.than.replaceChildren(h('section', { class: `dv-cau${c.nhieu ? ' nhieu' : ''}` },
      h('div', { class: 'dv-dau-cau' },
        h('span', { class: 'chip-buoi mo', text: `Câu ${i + 1}/${so_cau}` }), cac_cham, nut_doc),
      h('h2', { class: 'dv-hoi', text: c.hoi }),
      h('p', { class: 'dv-cach-chon' }, icon(c.nhieu ? 'check' : 'chevron_right', { co: 22 }), h('span', { text: c.nhieu ? DO_VUI.chon_nhieu : DO_VUI.chon_mot })),
      h('div', { class: `dv-luoi dv-${ds.length}`, role: 'group', 'aria-label': c.hoi }, o),
      h('div', { class: 'dv-cuoi' }, nhac.el, h('div', { class: 'dv-nut' }, nut_kiem, nut_tiep))));
    o[0].focus({ preventScroll: true });
    window.scrollTo(0, 0); // điện thoại: em đã cuộn xuống bấm Câu tiếp, câu hỏi mới phải hiện ở đầu màn
    doi_luc = performance.now();
  };

  const ket = () => {
    dungDoc();
    k.than.replaceChildren(manKet({
      tieu_de: DO_VUI.ket.tieu_de,
      cau_noi: DO_VUI.ket.cau_noi,
      cac_nut: [
        nutChoiLai(() => { i = 0; luot = luotMoi('do-vui'); veCau(); }),
        nutTiep(DO_VUI.ket.tiep, '#/b1/tang-nao'),
      ],
    }));
    luot.xong();
    k.xong();
  };

  veCau();
  return { el: k.el, don_dep: k.don_dep };
}
