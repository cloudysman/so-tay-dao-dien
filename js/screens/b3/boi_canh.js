// Hoạt động 7 (slide trang 23 đến 25), ba bước: phác nơi trong toa em vừa khoanh và chọn bốn ý; soi cặp tranh mẫu; mở bao lì xì có ảnh AI vẽ
// theo lời em. Nơi và lúc lấy từ toa đã khoanh, toa còn trống thì em chọn ngay ở đây. Em làm trọn hoạt động mà không cần ảnh AI; gia đình không dùng AI thì bản phác là bối cảnh.
import { BOI_CANH, CHUNG_B3, DO_VAT, HANH_KHACH, MAU_SAP } from '../../noi_dung_b3.js';
import { coAnh } from '../../db.js';
import { h, nut, thongBao } from '../../ui.js';
import { cuaEm, dich } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { cuonToi, lapLanh } from '../../hieu_ung.js';
import { suKienNop } from '../../nop_ket_qua.js';
import { theoDoiDen } from '../../mo_buoi.js';
import { KHOA_PHAC, coAnhAI, daKhoa, dangChoAnh, docTau, docTT, luuTau, luuTT, moTaBoiCanh, noiLuc, suaToa, tenDo, toaKhoanh, xetAnhAI } from '../../buoi3.js';
import { chupGiay, duongB3, hinhB3, khoAnh, khungB3, loiNhac, nhomChon, oViet } from './khung_b3.js';
import { cuaSo, toaCuaEm } from './tau.js';
import { thanhBuoc } from './buoc.js';
import { goiBanhChung } from './goi_banh.js';
import { manSoi } from './soi_tranh.js';
import { manBao } from './bao_li_xi.js';
import { moiLapTau } from './mo_tau.js';
import { phanTraLoi } from './sua_toa.js';

const IT_DO = 2;
const NHIEU_DO = 4;
const SAP = MAU_SAP.map((x) => [x.ma, x.ten]);
// Bước đang làm (tt.buoc) thuộc phần nào trên thanh ba bước.
const PHAN = { 1: 1, 2: 1, 3: 1, 4: 2, 5: 3 };
const DAU_PHAN = [1, 4, 5];

export function manBoiCanh() {
  const k = khungB3('boi-canh');
  const kho = khoAnh(k);
  const luu = (moi, gui = false) => luuTT('boi-canh', moi, { gui });
  const sang = (buoc, them = {}) => {
    luu({ buoc, toi: Math.max(PHAN[buoc] || 3, docTT('boi-canh').toi || 1), ...them }, true);
    ve();
  };
  k.buoc = () => { const { buoc = 1, toi = 1 } = docTT('boi-canh'); return thanhBuoc(BOI_CANH.buoc, PHAN[buoc] || 3, toi, (so) => sang(DAU_PHAN[so - 1])); };

  // Phác nơi trong toa đã khoanh: vẽ trên máy, chụp tờ giấy, hoặc báo là đã vẽ trên giấy.
  const manPhac = () => {
    const tau = docTau();
    const t = toaKhoanh(tau);
    const co = () => coAnh(KHOA_PHAC) || docTT('boi-canh').phac === 'giay';
    const tiep = nut(BOI_CANH.tiep_y, { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to', on: () => sang(2) });
    const cho = h('div', { class: 'b3-to-phac' });
    const xem_anh = h('p', { class: 'b3-xem-anh', role: 'status', text: CHUNG_B3.xem_anh });
    const doi = (phac) => {
      if (phac) luu({ phac }, true);
      xem_anh.hidden = !(coAnh(KHOA_PHAC) && docTT('boi-canh').phac === 'chup');
      const xong = co();
      tiep.disabled = !xong;
      tiep.classList.toggle('moi-bam', xong);
      [nut_ve, o.cac_nut[0]].forEach((x) => { x.classList.toggle('nut-chinh', !xong); x.classList.toggle('nut-phu', xong); });
      if (coAnh(KHOA_PHAC)) {
        const anh = h('img', { alt: BOI_CANH.ten_phac });
        kho.napAnhNho(anh, KHOA_PHAC);
        cho.replaceChildren(anh);
      } else cho.replaceChildren(docTT('boi-canh').phac === 'giay' ? h('p', {}, hinhB3('kd_phac'), h('b', { text: BOI_CANH.da_giay })) : h('p', {}, hinhB3('phong_phac', 'mo'), h('b', { text: BOI_CANH.phac_nhac })));
    };
    const o = chupGiay(kho, { khoa: KHOA_PHAC, ten: 'bản phác bối cảnh', chup: BOI_CANH.chup, chup_lai: BOI_CANH.chup_lai, khi_doi: (da) => { if (tiep.isConnected) { doi(da ? 'chup' : ''); if (da) { keu('mo'); cuonToi(tiep); } } } });
    const nut_ve = nut(BOI_CANH.ve_may, { bieu_tuong: 'brush', kieu: 'chinh', lop: 'nut-to', on: async () => {
      await kho.ve(KHOA_PHAC, BOI_CANH.ten_phac, { bang_mau: SAP });
      if (coAnh(KHOA_PHAC)) { doi('may'); keu('mo'); cuonToi(tiep); }
    } });
    const nut_giay = nut(BOI_CANH.ve_giay, { bieu_tuong: 'pencil', on: () => { doi('giay'); keu('mo'); cuonToi(tiep); } });
    k.ve(k.buoc(), h('div', { class: 'b3-phac' },
      h('section', { class: 'the b3-toa-ve' }, h('div', { class: 'b3-xem-tranh' }, cuaSo(kho, tau, t)), h('h2', { text: HANH_KHACH.sap_ve(tau.toa.indexOf(t) + 1) }), h('p', {}, cuaEm(noiLuc(t)))),
      h('section', { class: 'the b3-phac-cho' }, cho, xem_anh, h('div', { class: 'hang-nut' }, nut_ve, o.cac_nut[0], nut_giay))),
    h('div', { class: 'n2-duoi' }, loiNhac('pai_chi_duong', BOI_CANH.phac_cach).el, h('div', { class: 'hang-nut' }, tiep)));
    doi();
  };

  // Bốn ý: nơi và lúc đã có từ toa, ý nào toa còn trống (em lắp tàu trên giấy) thì hỏi trước; rồi em chọn đồ vật, chọn màu. Các phần dùng
  // chung một bảng, chạm ô ý nào thì mở phần ấy.
  const manBonY = () => {
    let tau = docTau();
    const { id: ma_toa } = toaKhoanh(tau);
    const toa = () => tau.toa.find((x) => x.id === ma_toa);
    const thieu = () => (daKhoa() ? [] : moTaBoiCanh(tau).filter((x) => !x.chu && (x.y === 'noi' || x.y === 'luc')).map((x) => x.y));
    const mo = ['do', 'mau', ...thieu()]; // những ô chạm được
    const tt = docTT('boi-canh');
    let cac_do = Array.isArray(tt.do) ? tt.do : [];
    const mau = { ...tt.mau };
    const soMau = () => cac_do.filter((id) => mau[id]).length;
    let phan = thieu()[0] || ((tt.phan || (soMau() ? 'mau' : 'do')) === 'mau' && cac_do.length >= IT_DO ? 'mau' : 'do'); // tải lại trang thì mở đúng phần đang làm
    let dang = cac_do.find((id) => !mau[id]) || cac_do[0] || null; // đồ vật sắp tô màu
    const nhac = loiNhac('robot', [BOI_CANH.dep_hoi, thieu().length ? BOI_CANH.dep_nhac : BOI_CANH.lay_toa(tau.toa.indexOf(toa()) + 1)]);
    const bang = h('section', { class: 'the b3-chon-y' });
    const phan_mau = h('div', { class: 'b3-to-mau' });
    const moPhan = (moi) => {
      if (moi === 'mau' && cac_do.length < IT_DO) {
        keu('sai');
        nhac.hien('robot', BOI_CANH.do_nhac);
        return;
      }
      phan = moi;
      luu({ phan });
      keu('lat');
      if (vePhan()) nhac.hien('robot', BOI_CANH.du_y, 'dung');
      cuonToi(cac_y);
    };
    const sangTiep = () => moPhan(thieu()[0] || (cac_do.length < IT_DO ? 'do' : 'mau'));
    const ghiToa = (moi) => { tau = suaToa(tau, ma_toa, moi); luuTau(tau); };
    const sang_mau = nut(BOI_CANH.chon_mau, { bieu_tuong: 'brush', kieu: 'chinh', lop: 'nut-to', on: () => moPhan('mau') });
    const goi = nut(BOI_CANH.goi, { bieu_tuong: 'star', kieu: 'chinh', lop: 'nut-to', on: async () => {
      goi.disabled = true;
      if (!docTT('boi-canh').da_goi) await goiBanhChung([...cac_y.children]);
      sang(3, { da_goi: true });
    } });

    const o_y = moTaBoiCanh(tau).map((x) => {
      const doi = mo.includes(x.y);
      const [anh, chu] = [hinhB3('kd_bon_y'), h('span', {})];
      return { y: x.y, anh, chu, el: h(doi ? 'button' : 'div', { class: `b3-y ${x.y}`, ...(doi && { type: 'button', on: { click: () => moPhan(x.y) } }) }, anh, h('b', { text: x.ten }), chu) };
    });
    const cac_y = h('div', { class: 'b3-bon-y' }, o_y.map((x) => x.el));
    const hinhNoiLuc = (dau, id, hoi) => (id && id !== 'khac' ? `${dau}_${id}` : hoi);
    const hinhY = {
      noi: () => hinhNoiLuc('o', toa().o, 'hoi_o'), luc: () => hinhNoiLuc('l', toa().khi, 'hoi_khi'),
      do: () => (cac_do[0] && cac_do[0] !== 'khac' ? `d_${cac_do[0]}` : 'kd_bon_y'), mau: () => `m_${mau[cac_do.find((id) => mau[id])] || 'vang'}`,
    };
    const hinhDo = () => cac_do.filter((id, i) => i || id === 'khac').map((id) => (id === 'khac' ? h('i', { class: 'b3-khong-tranh', text: '?' }) : hinhB3(`d_${id}`)));
    const chamMau = () => cac_do.filter((id) => mau[id]).map((id) => h('i', { class: 'b3-cham-mau', style: { '--mau': MAU_SAP.find((m) => m.id === mau[id]).ma } }));
    const luuDo = () => luu({ do: cac_do, mau: Object.fromEntries(Object.entries(mau).filter(([id]) => cac_do.includes(id))) });
    const veY = () => {
      const y = moTaBoiCanh(tau);
      o_y.forEach((x, i) => {
        x.anh.src = duongB3(hinhY[x.y]());
        const hinh = { do: hinhDo, mau: chamMau }[x.y];
        if (hinh && y[i].chu) x.chu.replaceChildren(...hinh(), h('span', { class: 'an' }, cuaEm(y[i].chu)));
        else x.chu.textContent = y[i].chu || (x.y === 'noi' || x.y === 'luc' ? dich(BOI_CANH.chua_dien) : '…');
        x.el.classList.toggle('co', !!y[i].chu);
        if (mo.includes(x.y)) x.el.setAttribute('aria-pressed', String(phan === x.y));
      });
      const du = cac_do.length >= IT_DO && soMau() >= IT_DO && !thieu().length;
      [[sang_mau, phan === 'do', cac_do.length >= IT_DO], [goi, phan === 'mau', du]].forEach(([el, hien, duoc]) => {
        el.hidden = !hien;
        el.disabled = !duoc;
        el.classList.toggle('moi-bam', duoc);
      });
      return du;
    };
    const vePhan = () => {
      if (phan === 'mau') veMau();
      bang.replaceChildren(...(phan === 'mau' ? [phan_mau] : phan === 'do' ? phan_do : [phanTraLoi({
        kho, tau, t: toa(), hoi: phan === 'noi' ? 'o' : 'khi', khiSua: (moi) => { ghiToa(moi); sangTiep(); }, khiGo: (moi) => { ghiToa(moi); veY(); }, khiTiep: sangTiep,
      })]));
      return veY();
    };
    const veMau = () => {
      phan_mau.replaceChildren(h('p', { class: 'n2-cau-hoi', text: BOI_CANH.mau_nhac }), h('div', { class: 'b3-do-mau', role: 'group', 'aria-label': BOI_CANH.y.do }, cac_do.map((id) => h('button', { type: 'button', class: 'b3-do', 'aria-pressed': String(id === dang), style: mau[id] ? { '--mau': MAU_SAP.find((m) => m.id === mau[id]).ma } : undefined, on: { click: () => { dang = id; keu('cham'); veMau(); } } },
        id === 'khac' ? h('span', { class: 'b3-khong-tranh', text: '?' }) : hinhB3(`d_${id}`), h('span', {}, cuaEm(tenDo(id, docTT('boi-canh').do_y || '') || dich(BOI_CANH.do_khac))), h('i', { class: 'b3-cham-mau' })))),
      h('div', { class: 'b3-sap', role: 'group', 'aria-label': BOI_CANH.y.mau }, MAU_SAP.map((m) => h('button', { type: 'button', class: 'b3-but-sap', 'aria-label': m.ten, title: m.ten, on: { click: () => {
        mau[dang] = m.id;
        keu('dung');
        dang = cac_do.find((id) => !mau[id]) || dang;
        luuDo();
        veMau();
        const du = veY();
        if (!du && soMau() >= IT_DO) { sangTiep(); return; } // nơi hoặc lúc còn trống
        nhac.hien('robot', du ? BOI_CANH.du_y : BOI_CANH.mau_thieu, du ? 'dung' : '');
        if (du) cuonToi(goi);
      } } }, hinhB3(`m_${m.id}`)))));
    };
    const o_khac = h('div', { class: 'b3-o-khac', hidden: !cac_do.includes('khac') }, oViet({ nhan: BOI_CANH.do_khac, goi_y: BOI_CANH.do_khac, ngan: true, dai: 40, gia_tri: tt.do_y || '', khi_go: (chu) => { luu({ do_y: chu }); veY(); } }));
    const chon = nhomChon({ nhan: BOI_CANH.do_nhac, ds: [...DO_VAT.map((x) => ({ ...x, hinh: `d_${x.id}` })), { id: 'khac', ten: BOI_CANH.do_khac }], chon: cac_do, nhieu: true, lop: 'b3-luoi do', khi_doi: (ids, the) => {
      if (ids.length > NHIEU_DO) { // đã đủ bốn đồ vật: bỏ lại món vừa chạm
        nhac.hien('robot', BOI_CANH.do_nhieu);
        the.click();
        return;
      }
      cac_do = ids;
      dang = cac_do.find((id) => !mau[id]) || cac_do[0] || null;
      o_khac.hidden = !cac_do.includes('khac');
      luuDo();
      veY();
    } });
    const phan_do = [h('p', { class: 'n2-cau-hoi', text: BOI_CANH.do_nhac }), chon.el, o_khac];
    vePhan();
    k.ve(k.buoc(), h('div', { class: 'b3-hoi-may' }, h('h2', { class: 'n2-cau-to', text: BOI_CANH.mo_ta }), h('p', { class: 'b3-noi-chung' }, h('q', { text: BOI_CANH.dep }))), cac_y, bang, h('div', { class: 'n2-duoi' }, nhac.el, h('div', { class: 'hang-nut' }, sang_mau, goi)));
  };

  // Lời mô tả bốn ý: gửi thầy tạo ảnh, hoặc gia đình không dùng AI. Chưa có ảnh AI thì bản phác treo trên toa.
  const treoPhac = () => ({ treo: coAnh(KHOA_PHAC) ? { toa: toaKhoanh(docTau()).id, nguon: 'phac' } : null });
  const khongAI = () => ({ khong_ai: true, gui: false, ...treoPhac() });
  const manLoi = () => {
    const tau = docTau();
    const { gui, khong_ai } = docTT('boi-canh');
    k.ve(k.buoc(), h('div', { class: 'b3-tam-lenh' }, hinhB3('tam_lenh', 'b3-lenh-nen'), h('div', { class: 'b3-lenh-chu' }, h('h2', { text: BOI_CANH.cau }),
      h('ul', {}, moTaBoiCanh(tau).filter((x) => x.chu).map((x) => h('li', {}, h('b', { text: x.ten }), h('span', {}, cuaEm(x.chu))))), h('p', { text: BOI_CANH.phong_cach })), hinhB3('robot', 'b3-robot')),
    h('div', { class: 'n2-duoi' }, loiNhac('mai_gio_dau', khong_ai ? BOI_CANH.khong_ai_loi : BOI_CANH.rieng).el, h('div', { class: 'hang-nut b3-ba-nut' },
      nut(BOI_CANH.sua_y, { bieu_tuong: 'pencil', on: () => sang(2) }),
      nut(BOI_CANH.khong_ai, { bieu_tuong: 'user', on: () => sang(4, khongAI()) }),
      nut(khong_ai ? BOI_CANH.co_ai : gui ? BOI_CANH.gui_lai : coAnh(KHOA_PHAC) ? BOI_CANH.gui : BOI_CANH.gui_loi, { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to moi-bam', on: () => { lapLanh(k.than, 8); sang(4, { khong_ai: false, gui: true, nhan: false, ...(docTT('boi-canh').treo ? {} : treoPhac()) }); } }))));
  };

  // Màn kết nói rõ toa đang mang tranh nào. Ảnh mới vừa tới thì nút chính là mở bao, còn lại thì đi tiếp.
  const ket = () => {
    const tau = docTau();
    const { treo, khong_ai } = docTT('boi-canh');
    const [toi, ai] = [xetAnhAI() === 'anh', treo?.nguon === 'ai'];
    const loi = toi ? BOI_CANH.toi_loi : dangChoAnh() ? BOI_CANH.cho_moi : khong_ai ? BOI_CANH.tu_ve : coAnhAI() ? BOI_CANH.quyet : BOI_CANH.cho_gui;
    k.xong({
      tieu_de: toi ? BOI_CANH.toi : ai ? BOI_CANH.xong : treo ? BOI_CANH.dung_phac : BOI_CANH.phac_giay, hinh: toi ? 'bao_1' : 'hai_ban_mung', xem_lai: () => sang(ai ? 5 : 1),
      nut_chinh: toi ? nut(BOI_CANH.nhan_bao, { bieu_tuong: 'star', kieu: 'chinh', lop: 'nut-to moi-bam', on: () => sang(5) }) : null,
      noi_dung: h('div', { class: 'b3-ket-canh' }, toaCuaEm(kho, tau, tau.toa.find((t) => t.id === treo?.toa) || toaKhoanh(tau)), h('p', { class: 'n2-cau-noi', text: loi })),
    });
  };

  const di = { ket: () => sang(6), moTa: () => sang(3), thoiAI: () => sang(6, khongAI()) };
  const ve = () => {
    const tau = docTau();
    if (!tau) { k.ve(moiLapTau()); return; }
    const { buoc = 1, khong_ai } = docTT('boi-canh');
    if (buoc === 6) ket();
    else if (buoc === 5) manBao(k, kho, di);
    else if (buoc === 4) manSoi(k, () => (khong_ai ? di.ket() : sang(5)));
    else if (buoc === 3) manLoi();
    else if (buoc === 2) manBonY();
    else manPhac();
  };
  ve();

  // Ảnh AI vừa về tới máy: đang ở bước chờ hoặc màn kết thì bao lì xì hiện ra ngay, đang ở bước khác thì chỉ báo.
  const anhToi = () => { if (docTT('boi-canh').buoc >= 5) ve(); else if (coAnhAI()) thongBao(BOI_CANH.anh_moi, { ms: 5000 }); };
  suKienNop.addEventListener('anh_ai', anhToi);
  k.don.add(() => suKienNop.removeEventListener('anh_ai', anhToi));
  k.don.add(theoDoiDen());
  return k;
}
