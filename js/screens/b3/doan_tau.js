// Hoạt động 5 (slide trang 19, 20): bốn khung của buổi 2 thành bốn toa. Em chọn một toa, trả lời bốn câu cho đủ bốn đèn; cắt đôi, ghép, đổi
// chỗ các toa cho tới khi tàu dài 4 đến 6 toa, rồi cho tàu chạy thử. Lần nào sửa cũng quay lại được. Kéo toa để đổi chỗ là cách thứ hai.
import { BON_HOI, CHUNG_B3, DOAN_TAU, KIEM_DINH, RAP } from '../../noi_dung_b3.js';
import { phienAnh } from '../../db.js';
import { h, icon, nut, xacNhan } from '../../ui.js';
import { cuaEm, dich } from '../../dich.js';
import { keu, dungDoc } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { cuonToi, lapLanh, truotCho } from '../../hieu_ung.js';
import { nay, toaRoi } from '../../hieu_ung_b3.js';
import { IT_NHAT, KHOA_GIAY, NHIEU_NHAT, bienGiua, boToa, catDoi, cauToa, chuyenToa, coBaiB2, daKhoa, docTau, docTT, donTranhThua, duTau, ghimCua, gopToa, khoaToa, luuTau, luuTT, noiLuc, soDen, suaToa, taoTau, themToa, thieuCua } from '../../buoi3.js';
import { chupGiay, hinhB3, khoAnh, khungB3, loiNhac } from './khung_b3.js';
import { bien, dauTau, nhanToa, taoSan, toaCuaEm } from './tau.js';
import { hangHoi, phanTraLoi } from './sua_toa.js';
import { chonChuyen } from './chon_chuyen.js';
import { chayTau } from './chay_tau.js';
import { keoToa } from './keo_toa.js';
import { nutNghe } from './nghe.js';

const LICH_SU = 20; // nhớ bấy nhiêu bước để quay lại
const CHO_SANG_CAU = 420; // ms: thấy đèn sáng rồi mới sang câu sau

export function manDoanTau() {
  const k = khungB3('doan-tau');
  const kho = khoAnh(k);
  k.don.add(donTranhThua);
  if (!docTau() && coBaiB2()) taoTau('b2');

  const manSua = () => {
    let tau = docTau();
    const lich_su = [];
    const ghimDau = ghimCua(tau);
    const { chon: chon_cu } = docTT('doan-tau');
    let chon = tau.toa.some((t) => t.id === chon_cu) ? chon_cu : ghimDau && !ghimDau.xong ? ghimDau.toa.id : tau.toa[0].id;
    let hoi = null;
    let xem = null; // đang xem trước: { loai: 'cat' | 'ghep' | 'bo', voi: mã toa sẽ ghép, theo: mã toa giữ nơi và lúc }
    const toaChon = () => tau.toa.find((t) => t.id === chon) || tau.toa[0];
    const soCua = (id) => tau.toa.findIndex((t) => t.id === id) + 1;
    const hoiDau = () => {
      const ghim = ghimCua(tau);
      if (ghim && !ghim.xong && !ghim.du && ghim.toa.id === chon && ghim.hoi) return ghim.hoi.id;
      return thieuCua(toaChon())[0] || 'lam';
    };
    hoi = hoiDau();

    const san = taoSan('dinh');
    const bang = h('section', { class: 'b3-bang' });
    const { ly_do } = docTT('kiem-dinh'); // Trạm kiểm định vừa hỏi vì sao có chuyện ở toa này
    const nhac = loiNhac('pai_chi_duong', ly_do?.toa === chon && ly_do.lam === toaChon().lam ? DOAN_TAU.viet_ly_do(soCua(chon)) : tau.nguon === 'moi' ? DOAN_TAU.dau_moi : DOAN_TAU.dau);
    const hang_nut = h('div', { class: 'hang-nut b3-ba-nut' });
    const duoi = h('div', { class: 'n2-duoi' }, nhac.el, hang_nut);

    // ----- Đoàn tàu: chỉ dựng lại toa nào có đổi -----
    const xe = new Map(); // mã toa → { el, dau }
    const veToa = (t, i) => {
      const ghim = ghimCua(tau);
      const co_ghim = ghim?.toa.id === t.id ? (ghim.xong ? 'ghim_xanh' : 'ghim_do') : '';
      const dau = JSON.stringify([t, i, tau.nv, co_ghim, phienAnh(khoaToa(t.id)), docTT('boi-canh').treo]);
      const cu = xe.get(t.id);
      if (cu?.dau === dau) return cu.el;
      const el = toaCuaEm(kho, tau, t, { the: 'button', thuoc: { type: 'button', 'aria-label': nhanToa(tau, t), dataset: { id: t.id }, on: { click: () => chonToa(t.id) } } });
      if (co_ghim) el.append(hinhB3(co_ghim, 'b3-ghim'));
      keoToa(el, { duocKeo: () => san.gon() && !xem, khiTha: (x) => doiCho(t.id, x) });
      cu?.el.replaceWith(el);
      xe.set(t.id, { el, dau });
      return el;
    };
    // Thả toa ở chỗ x: đứng trước mọi toa có tâm nằm bên phải x.
    const doiCho = (id, x) => {
      const khac = tau.toa.filter((t) => t.id !== id).map((t) => xe.get(t.id).el.getBoundingClientRect());
      apDung(chuyenToa(tau, id, khac.filter((r) => r.left + r.width / 2 < x).length), { chon: id });
    };
    const danhDau = () => xe.forEach(({ el }, id) => {
      el.classList.toggle('dang-chon', id === chon);
      el.setAttribute('aria-pressed', String(id === chon));
      el.classList.toggle('sap-ghep', xem?.loai === 'ghep' && xem.voi === id);
      el.classList.toggle('sap-bo', xem?.loai === 'bo' && id === chon);
    });
    const dau_tau = dauTau();
    const veTau = () => {
      const them = tau.toa.length < NHIEU_NHAT ? h('button', { type: 'button', class: 'b3-toa cho them', on: { click: () => apDung(themToa(tau), { moi: true }) } }, icon('plus', { co: 34 }), h('span', { text: DOAN_TAU.them_toa })) : null;
      san.dat(dau_tau, tau.toa.map((t, i) => [i ? bien(tau.toa[i - 1], t, () => moXem('ghep', tau.toa[i].id, tau.toa[i - 1].id)) : null, veToa(t, i)]), them);
      danhDau();
    };

    // Đổi cả đoàn tàu (cắt, ghép, đổi chỗ, thêm, bỏ): nhớ bước trước, các toa trượt tới chỗ mới, toa mới rơi xuống.
    const apDung = (tau_moi, { moi = false, chon: id = null, loi = '', nho = true } = {}) => {
      if (!tau_moi) return;
      const truoc = new Set(tau.toa.map((t) => t.id));
      if (nho) {
        lich_su.push(tau);
        if (lich_su.length > LICH_SU) lich_su.shift();
      }
      const them = tau_moi.toa.find((t) => !truoc.has(t.id));
      truotCho([...xe.values()].map((x) => x.el), () => {
        tau = tau_moi;
        luuTau(tau);
        xem = null;
        if (moi && them) chon = them.id;
        else if (id) chon = id;
        if (!tau.toa.some((t) => t.id === chon)) chon = tau.toa[0].id;
        luuTT('doan-tau', { chon });
        veTau();
      });
      hoi = hoiDau();
      veBang();
      const el = xe.get(chon).el;
      san.toi(el);
      if (moi && them) toaRoi(el).then(() => keuCanh('cach'));
      else keu('lat');
      nhac.hien(moi ? 'pai_clap' : 'mai_dap_dau', loi || (moi ? DOAN_TAU.da_them : DOAN_TAU.da_doi), 'dung');
      sanSang();
    };
    const quayLai = () => {
      const cu = lich_su.pop();
      if (cu) apDung(cu, { nho: false, chon, loi: DOAN_TAU.da_lui });
    };

    const chonToa = (id) => {
      if (id === chon && !xem) { nay(xe.get(id).el); return; }
      chon = id;
      xem = null;
      hoi = hoiDau();
      luuTT('doan-tau', { chon: id });
      keu('lat');
      danhDau();
      san.toi(xe.get(id).el);
      veBang();
    };

    // ----- Trả lời bốn câu hỏi -----
    const ghi = (moi) => {
      tau = suaToa(tau, chon, moi);
      luuTau(tau);
      veTau();
      sanSang();
    };
    let hen = null;
    const xongCau = () => {
      clearTimeout(hen);
      const t = toaChon();
      const thieu = thieuCua(t);
      const ghim = ghimCua(tau);
      if (!thieu.length) {
        keuCanh('cach');
        nay(xe.get(chon).el);
        nhac.hien('pai_bat_nhay', duTau(tau) ? DOAN_TAU.du_ca : DOAN_TAU.du_bon, 'dung');
      } else keu('dung');
      if (ghim?.toa.id === chon && ghim.du && !ghim.xong) { // bảng hỏi "Giờ đã rõ chưa?" hiện lên trước
        nhac.hien('mai_dap_dau', thieu.length ? DOAN_TAU.doc_lai : [DOAN_TAU.du_bon, DOAN_TAU.doc_lai], 'dung');
        veBang();
        return;
      }
      hen = setTimeout(() => {
        if (!k.el.isConnected) return;
        if (thieu.length) hoi = thieu.find((x) => BON_HOI.findIndex((y) => y.id === x) > BON_HOI.findIndex((y) => y.id === hoi)) || thieu[0];
        veBang();
      }, CHO_SANG_CAU);
    };
    const doiHoi = (id) => { clearTimeout(hen); hoi = id; keu('cham'); veBang(); };

    // ----- Cắt, ghép, đổi chỗ, quay lại -----
    const moXem = (loai, id = chon, voi = null) => {
      chon = id;
      const i = soCua(id) - 1;
      xem = { loai, voi: voi || tau.toa[i + 1]?.id || tau.toa[i - 1]?.id };
      danhDau();
      veBang();
      cuonToi(bang);
    };
    const congCu = () => {
      const i = soCua(chon) - 1;
      const [day, it] = [tau.toa.length >= NHIEU_NHAT, tau.toa.length <= IT_NHAT];
      const cc = (hinh, chu, viec, nghi = '', lop = '') => h('button', { type: 'button', class: `nut nut-phu b3-cc ${lop}${nghi ? ' nghi' : ''}`, 'aria-label': chu, 'aria-disabled': String(!!nghi), on: { click: () => { if (nghi) { keu('sai'); nhac.hien('mai_gai_dau', nghi); cuonToi(nhac.el); } else viec(); } } }, icon(hinh, { co: 26 }), lop.includes('nut-tron') ? null : h('span', { text: chu }));
      const doi = (toi, loi) => apDung(chuyenToa(tau, chon, toi), { chon, loi });
      return h('div', { class: 'b3-cong-cu', role: 'group', 'aria-label': DOAN_TAU.toa(i + 1) },
        cc('scissors', DOAN_TAU.cat_doi, () => moXem('cat'), day ? DOAN_TAU.nghi_cat : ''), cc('link', DOAN_TAU.ghep, () => moXem('ghep'), it ? DOAN_TAU.nghi_ghep : ''),
        h('span', { class: 'b3-doi-cho' }, cc('arrow_left', DOAN_TAU.sang_trai, () => doi(i - 1), i ? '' : DOAN_TAU.nghi_trai, 'nut-tron'), h('b', { text: DOAN_TAU.doi_cho }), cc('arrow_right', DOAN_TAU.sang_phai, () => doi(i + 1), i < tau.toa.length - 1 ? '' : DOAN_TAU.nghi_phai, 'nut-tron')),
        it ? null : cc('trash', DOAN_TAU.bo_toa, () => moXem('bo'), '', 'nut-tron'), cc('undo', DOAN_TAU.hoan_lai, quayLai, lich_su.length ? '' : DOAN_TAU.nghi_lui, 'lui'));
    };
    // Xem trước kết quả rồi mới làm: toa sau khi cắt, sau khi ghép.
    const theXem = (tau_moi, id) => {
      const t = tau_moi.toa.find((x) => x.id === id);
      return h('div', { class: 'b3-the-xem' }, toaCuaEm(kho, tau_moi, t), h('p', {}, t.lam ? cuaEm(t.lam) : DOAN_TAU.lam_trong));
    };
    // Hai toa khác nơi hoặc khác lúc: em chọn toa mới theo nơi, lúc của toa nào.
    const chonTheo = (hai) => h('div', { class: 'b3-chon-theo', role: 'group', 'aria-label': DOAN_TAU.ghep_theo }, hai.map((t) => h('button', { type: 'button', class: 'nut nut-phu', 'aria-pressed': String(t.id === xem.theo), on: { click: () => { xem.theo = t.id; keu('lat'); veBang(); } } },
      h('b', { text: DOAN_TAU.toa(soCua(t.id)) }), h('span', {}, cuaEm(noiLuc(t))))));
    const thoi = nut(DOAN_TAU.thoi, { bieu_tuong: 'x', lop: 'nut-to', on: () => { xem = null; danhDau(); veBang(); } });
    const bangXem = () => { // [câu hỏi, hình kết quả, nút làm, chữ nút Thôi]; nút làm và nút Thôi thay chỗ hàng nút ở chân màn
      if (xem.loai === 'cat') {
        const moi = catDoi(tau, chon);
        return [DOAN_TAU.cat_hoi, moi && [theXem(moi, chon), theXem(moi, `t${moi.so}`)], nut(DOAN_TAU.cat_lam, { bieu_tuong: 'scissors', kieu: 'chinh', lop: 'nut-to moi-bam', on: () => apDung(moi, { moi: true, loi: DOAN_TAU.da_cat }) })];
      }
      if (xem.loai === 'bo') return [DOAN_TAU.bo_hoi, theXem(tau, chon), nut(DOAN_TAU.bo_lam, { bieu_tuong: 'trash', kieu: 'nguy', lop: 'nut-to', on: () => apDung(boToa(tau, chon), { loi: DOAN_TAU.da_bo }) })];
      const hai = tau.toa.filter((t) => t.id === chon || t.id === xem.voi);
      const khac = ['noi', 'luc'].includes(bienGiua(...hai));
      const theo = khac ? xem.theo : hai[0].id;
      const moi = theo && gopToa(tau, hai[0].id, theo);
      const ben = [soCua(chon) - 1, soCua(chon) + 1].map((so) => tau.toa[so - 1]).filter(Boolean);
      const lam = nut(DOAN_TAU.ghep_lam, { bieu_tuong: 'link', kieu: 'chinh', lop: `nut-to${moi ? ' moi-bam' : ''}`, on: () => { apDung(moi, { chon: theo, loi: DOAN_TAU.da_ghep }); keuCanh('cach'); } });
      lam.disabled = !moi;
      return [khac ? DOAN_TAU.ghep_khac : DOAN_TAU.ghep_hoi, [
        ben.length > 1 ? h('div', { class: 'b3-chon-ben', role: 'group', 'aria-label': DOAN_TAU.ghep_voi }, h('span', { text: DOAN_TAU.ghep_voi }), ben.map((t) => h('button', { type: 'button', class: 'nut nut-phu', 'aria-pressed': String(t.id === xem.voi), on: { click: () => { xem.voi = t.id; xem.theo = null; danhDau(); veBang(); } } }, h('span', { text: DOAN_TAU.toa(soCua(t.id)) })))) : null,
        khac ? chonTheo(hai) : null, moi ? theXem(moi, theo) : null], lam, khac ? DOAN_TAU.giu_hai : DOAN_TAU.thoi];
    };

    // Ghim đỏ của Rạp chiếu thử: chỗ người xem chưa hiểu ghi ngay cạnh tên toa. Em trả lời câu còn thiếu rồi nghe lại cả toa, thấy rõ thì
    // ghim mới đổi màu.
    const chipGhim = (ghim) => h('p', { class: 'b3-chip-ghim', title: DOAN_TAU.ghim }, hinhB3('ghim_do'), ghim.hoi ? h('b', {}, RAP.con_thieu, ' ', ghim.hoi.ten) : h('b', { text: DOAN_TAU.ghim }));
    const bangGhim = (ghim) => {
      const ro = nut(DOAN_TAU.ro_roi, { bieu_tuong: 'check', kieu: 'chinh', on: () => {
        dungDoc();
        luuTT('rap', { ro: true }, { gui: true });
        veTau();
        veBang();
        lapLanh(xe.get(chon).el, 14);
        keu('xong');
        nhac.hien('pai_bat_nhay', ghim.hoi ? ghim.hoi.ro(ghim.so) : DOAN_TAU.du_bon, 'dung');
      } });
      const sua = nut(DOAN_TAU.sua_them, { bieu_tuong: 'pencil', on: () => doiHoi(ghim.hoi?.id || 'lam') });
      return h('div', { class: 'b3-bang-ghim' }, hinhB3('ghim_do'), h('p', {}, h('b', { text: DOAN_TAU.ro_chua }), h('span', {}, cuaEm(cauToa(toaChon(), tau)))), h('div', { class: 'hang-nut' }, nutNghe(() => cauToa(toaChon(), tau)), sua, ro));
    };

    const veBang = () => {
      bang.classList.toggle('xem', !!xem);
      nhac.el.hidden = !!xem;
      if (xem) {
        const [cau, hinh, nut_lam, chu_thoi = DOAN_TAU.thoi] = bangXem();
        thoi.querySelector('span').textContent = dich(chu_thoi);
        bang.replaceChildren(h('h2', { text: cau }), h('div', { class: 'b3-hang-xem' }, hinh));
        hang_nut.replaceChildren(thoi, nut_lam);
        sanSang();
        return;
      }
      const t = toaChon();
      const g = ghimCua(tau);
      const ghim = g && !g.xong && g.toa.id === t.id ? g : null;
      hang_nut.replaceChildren(nut_giay, chay, xong, viec);
      bang.replaceChildren(...[
        h('div', { class: `b3-dau-bang${ghim && !ghim.du ? ' co-ghim' : ''}` }, h('h2', { text: DOAN_TAU.toa(soCua(t.id)) }), ghim && !ghim.du ? chipGhim(ghim) : null, congCu()),
        ghim?.du ? bangGhim(ghim) : null,
        hangHoi({ tau, t, hoi, ghim: ghim && !ghim.du ? ghim.hoi?.id : null, khiHoi: doiHoi }),
        phanTraLoi({
          kho, tau, t, hoi, khiTranh: veTau,
          khiSua: (moi) => { ghi(moi); veBang(); xongCau(); },
          khiGo: (moi) => { ghi(moi); capNhatThe(); },
          khiNv: (nv, dang_go = false) => { tau = { ...tau, nv }; if (!toaChon().ai.includes('nv')) tau = suaToa(tau, chon, { ai: ['nv', ...toaChon().ai] }); luuTau(tau); veTau(); if (dang_go) capNhatThe(); else veBang(); },
          khiTiep: xongCau,
        }),
      ].filter(Boolean));
      sanSang();
    };
    // Em đang gõ: chỉ đổi hàng thẻ câu hỏi, giữ nguyên ô chữ.
    const capNhatThe = () => {
      const ghim = ghimCua(tau);
      bang.querySelector('.b3-hang-the-hoi')?.replaceWith(hangHoi({ tau, t: toaChon(), hoi, ghim: ghim && !ghim.xong && !ghim.du && ghim.toa.id === chon ? ghim.hoi?.id : null, khiHoi: doiHoi }));
    };

    // ----- Chạy thử, lắp xong, làm trên giấy -----
    const chay = nut(DOAN_TAU.chay_thu, { bieu_tuong: 'player_play', lop: 'nut-to', on: () => chayTau(kho, tau, (het) => { if (het) nhac.hien('mai_gai_dau', DOAN_TAU.ke); }) });
    const xong = nut(DOAN_TAU.xong_nut, { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: async () => {
      const thieu = tau.toa.length * 4 - soDen(tau);
      if (thieu && !giay.co && !(await xacNhan({ tieu_de: DOAN_TAU.con_thieu(thieu), loi: DOAN_TAU.con_thieu_loi, dong_y: DOAN_TAU.di_tiep, thoi: DOAN_TAU.dien_not }))) return;
      luuTT('doan-tau', { xong: true }, { gui: true });
      ve();
    } });
    // Tàu còn thiếu thì nút chính là việc kế tiếp: toa đang mở trước, rồi các toa sau, rồi quay lại từ đầu tàu.
    const viecCon = () => {
      const i = soCua(chon) - 1;
      const t = [...tau.toa.slice(i), ...tau.toa.slice(0, i)].find((x) => thieuCua(x).length);
      return t ? { id: t.id, so: soCua(t.id), hoi: thieuCua(t)[0] } : null;
    };
    const viec = nut('…', { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to', on: () => {
      const con = viecCon();
      if (!con) return;
      if (con.id !== chon) chonToa(con.id);
      doiHoi(con.hoi);
      cuonToi(bang);
    } });
    const giay = { co: false, mo: false, nut: null }; // co: đã có ảnh tờ giấy; mo: phần chụp giấy đang mở; nut: nút chụp
    const sanSang = () => {
      const du = duTau(tau);
      const con = giay.co ? null : viecCon(); // tàu làm trên giấy thì máy không đếm đèn
      const hoi_ro = !!bang.querySelector('.b3-bang-ghim'); // đang hỏi "Giờ đã rõ chưa?": nút "Rõ rồi" là nút chính
      duoi.classList.toggle('tu-do', !xem && !du); // màn thấp, tàu còn thiếu: chân màn không dính, nhường chỗ cho các thẻ trả lời
      if (con) viec.querySelector('span').textContent = dich(DOAN_TAU.viec_con[con.hoi](con.so));
      viec.hidden = !con || hoi_ro || giay.mo;
      chay.hidden = !!con;
      xong.classList.toggle('nut-chinh', !con && !hoi_ro);
      xong.classList.toggle('nut-phu', !!con || hoi_ro);
      xong.classList.toggle('moi-bam', du && !hoi_ro);
      chay.classList.toggle('nghi', !soDen(tau));
    };
    const xem_anh = h('p', { class: 'b3-xem-anh', role: 'status', text: CHUNG_B3.xem_anh });
    const mauChup = () => ['nut-chinh', 'nut-phu'].forEach((x, i) => giay.nut?.classList.toggle(x, giay.co === !!i)); // có ảnh rồi thì chụp lại là việc phụ
    const o_giay = chupGiay(kho, { khoa: KHOA_GIAY, ten: 'ảnh tờ giấy vẽ tàu', chup: DOAN_TAU.chup_giay, chup_lai: DOAN_TAU.chup_giay_lai, khi_doi: (co) => { giay.co = co; xem_anh.hidden = !co; mauChup(); sanSang(); } });
    giay.nut = o_giay.cac_nut[0];
    mauChup();
    const phan_giay = h('section', { class: 'the b3-giay', hidden: !giay.co }, h('p', { text: DOAN_TAU.tren_giay_loi }), o_giay.vung, xem_anh, h('div', { class: 'hang-nut' }, o_giay.cac_nut));
    const nut_giay = nut(DOAN_TAU.tren_giay, { bieu_tuong: 'pencil', lop: 'nut-to', on: () => { giay.mo = !giay.mo; phan_giay.hidden = !giay.mo; sanSang(); if (giay.mo) cuonToi(phan_giay); } });
    giay.mo = giay.co;

    k.ve(san.el, bang, phan_giay, duoi);
    veTau();
    veBang();
    requestAnimationFrame(() => { if (k.el.isConnected) san.toi(xe.get(chon).el, false); });
  };

  // Thầy đã duyệt: bốn ý giữ nguyên, em xem và cho tàu chạy; muốn đổi thì nhờ thầy mở khoá.
  const manKhoa = () => {
    const tau = docTau();
    const san = taoSan();
    san.dat(dauTau(), tau.toa.map((t, i) => [i ? bien(tau.toa[i - 1], t) : null, toaCuaEm(kho, tau, t)]));
    k.ve(san.el, h('div', { class: 'n2-duoi' }, loiNhac('mai_bang', KIEM_DINH.khoa).el, h('div', { class: 'hang-nut' }, nut(DOAN_TAU.chay_thu, { bieu_tuong: 'player_play', kieu: 'chinh', lop: 'nut-to', on: () => chayTau(kho, tau) }))));
  };

  const ket = () => {
    const tau = docTau();
    const san = taoSan();
    san.dat(dauTau(), tau.toa.map((t, i) => [i ? bien(tau.toa[i - 1], t) : null, toaCuaEm(kho, tau, t)]));
    san.chay(true);
    san.dao();
    k.xong({ tieu_de: DOAN_TAU.xong, hinh: 'pai_ngoi', noi_dung: [san.el, h('p', { class: 'n2-loi-giua', text: DOAN_TAU.ke })], xem_lai: () => { luuTT('doan-tau', { xong: false }); ve(); } });
  };

  const ve = () => {
    if (!docTau()) k.ve(chonChuyen(ve));
    else if (docTT('doan-tau').xong) ket();
    else if (daKhoa()) manKhoa();
    else manSua();
  };
  ve();
  return k;
}
