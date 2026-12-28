// Hoạt động 8 (slide trang 20): trước hết em soi một cảnh AI vẽ sai bằng kính lúp, rồi xét phim của mình: giữ gì, đổi gì,
// đừng làm gì, mỗi việc một lý do ngắn. Thầy đã thêm phim thử cho em thì có nút xem lại phim đó.
import { XET, CHUNG } from '../../noi_dung_b2.js';
import { h, nut } from '../../ui.js';
import { dich } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { lapLanh, cuonToi, lac } from '../../hieu_ung.js';
import { docTT, luuTT } from '../../buoi2.js';
import { khungB2, loiNhac, nhomChon, oViet, hinhB2, khoAnh } from './khung_b2.js';
import { bonKhung } from './khung_tranh.js';
import { nutPhimThu } from './phim_thu.js';

const VUNG_SAI = { x: 0.517, y: 0.805, rx: 0.17, ry: 0.13 }; // bốn chân của bao lì xì trong hình phim_doi
const TO = 2.1; // kính lúp phóng to bao nhiêu lần
const trongVung = (x, y) => ((x - VUNG_SAI.x) / VUNG_SAI.rx) ** 2 + ((y - VUNG_SAI.y) / VUNG_SAI.ry) ** 2 <= 1;

export function manGiuDoiDung() {
  const k = khungB2('giu-doi-dung');
  const kho = khoAnh(k);
  const luu = (moi, gui) => luuTT('giu-doi-dung', moi, { gui });

  const soi = () => {
    const nhac = loiNhac('mai_lup', XET.soi_loi);
    const kinh = h('div', { class: 'n2-kinh', 'aria-hidden': 'true' }, h('i'));
    const canh = h('button', { type: 'button', class: 'n2-canh-soi', 'aria-label': 'Cảnh phim AI vẽ. Bấm vào chỗ AI vẽ sai.' }, hinhB2('phim_doi', '', ''), kinh);
    const xong = nut(XET.phim_em, { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to', on: () => { luu({ buoc: 'xet' }); ve(); } });
    const bo = nut(XET.bo_qua, { kieu: 'phu', on: () => { luu({ buoc: 'xet' }); ve(); } });
    xong.hidden = true;
    let sai = 0;
    let dung = false;
    const viTri = (e) => {
      const r = canh.getBoundingClientRect();
      return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)), r];
    };
    const di = (e) => {
      const [x, y, r] = viTri(e);
      const rk = kinh.offsetWidth / 2;
      kinh.style.transform = `translate(${x * r.width - rk}px, ${y * r.height - rk - (e.pointerType === 'mouse' ? 0 : rk * 0.75)}px)`;
      Object.assign(kinh.firstChild.style, { backgroundSize: `${r.width * TO}px ${r.height * TO}px`, backgroundPosition: `${rk - x * r.width * TO}px ${rk - y * r.height * TO}px` });
      kinh.classList.add('hien');
    };
    let cham = null;
    canh.addEventListener('pointermove', di);
    canh.addEventListener('pointerdown', (e) => { cham = [e.clientX, e.clientY]; canh.setPointerCapture?.(e.pointerId); di(e); });
    const thu = (x, y) => {
      if (dung) return;
      if (trongVung(x, y)) {
        dung = true;
        canh.classList.add('thay');
        nhac.hien('pai_nhay', XET.soi_dung, 'dung');
        keu('dung');
        lapLanh(canh, 10);
        luu({ soi: true }, true);
        xong.hidden = false;
        xong.classList.add('moi-bam');
        bo.hidden = true;
        cuonToi(xong);
        return;
      }
      sai += 1;
      lac(kinh);
      nhac.hien('mai_ngo', sai > 1 ? XET.soi_nhac : XET.soi_sai);
    };
    canh.addEventListener('pointerup', (e) => {
      if (!cham) return;
      const [x, y] = viTri(e); // kéo kính tới đâu, nhấc tay ở đó
      cham = null;
      thu(x, y);
    });
    canh.addEventListener('click', (e) => { if (!e.detail) thu(VUNG_SAI.x, VUNG_SAI.y); }); // bàn phím: Enter là chỉ vào chân
    return [h('div', { class: 'n2-soi' }, canh, h('p', { class: 'n2-nguon', text: CHUNG.tranh_ai })), h('div', { class: 'n2-duoi' }, nhac.el, h('div', { class: 'hang-nut' }, bo, xong))];
  };

  const nhac_xet = loiNhac('pai_noi', XET.chua_co);
  const nut_thu = nutPhimThu(k, { khi_doi: (co) => nhac_xet.hien('pai_noi', co ? XET.co_phim : XET.chua_co) });
  const xet = () => {
    const xong = nut(XET.xong, { bieu_tuong: 'check', kieu: 'chinh', lop: 'nut-to', on: () => { luu({ buoc: 'xong' }, true); ve(); } });
    const kiem = () => {
      const tt = docTT('giu-doi-dung');
      const du = XET.ba.every((x) => tt[x.id]?.cai);
      xong.disabled = !du;
      xong.classList.toggle('moi-bam', du);
      return du;
    };
    const the = XET.ba.map((x) => {
      const cu = docTT('giu-doi-dung')[x.id] || {};
      const ghi = (moi, gui) => luu({ [x.id]: { ...docTT('giu-doi-dung')[x.id], ...moi } }, gui);
      const o = oViet({ nhan: `${dich(x.ten)}: ${dich(XET.o)}`, goi_y: XET.o, ngan: true, dai: 90, gia_tri: cu.vi || '', khi_go: (chu) => ghi({ vi: chu }) });
      const vi = h('div', { class: 'n2-vi', hidden: !cu.cai || cu.cai === 'khong' }, o);
      const el = h('section', { class: `the n2-xet-the${cu.cai ? ' da-dong' : ''}`, style: { '--mau': x.nen, '--nhat': x.nhat } },
        h('div', { class: 'n2-xet-the-dau' }, hinhB2(x.tay), h('div', {}, h('h2', { text: x.ten }), h('p', { text: x.hoi }))),
        nhomChon({ nhan: x.hoi, ds: [...XET.cai, ...(x.id === 'dung' ? [{ id: 'khong', ten: XET.khong }] : [])], chon: cu.cai, lop: 'n2-hai', khi_doi: (id) => {
          ghi({ cai: id }, true);
          vi.hidden = id === 'khong';
          el.classList.remove('da-dong');
          void el.offsetWidth;
          el.classList.add('da-dong');
          keuCanh('dap');
          if (kiem()) cuonToi(xong);
        } }).el, vi);
      return el;
    });
    kiem();
    return [bonKhung(kho, { chon: docTT('phim-thu').khung }), h('div', { class: 'n2-ba-the' }, the), h('div', { class: 'n2-duoi' }, nhac_xet.el, h('div', { class: 'hang-nut' }, nut_thu, xong))];
  };

  const ve = () => {
    const tt = docTT('giu-doi-dung');
    if (tt.buoc === 'xong') {
      k.xong({ tieu_de: XET.la_nguoi_chon, noi_dung: h('div', { class: 'n2-ba-ket' }, XET.ba.map((x) => h('div', { class: 'n2-ket-o', style: { '--mau': x.nen, '--nhat': x.nhat } }, hinhB2(x.tay),
        h('p', {}, h('b', { text: x.ten }), h('span', { text: XET.cai.find((y) => y.id === tt[x.id]?.cai)?.ten || XET.khong }), tt[x.id]?.vi ? h('small', { text: tt[x.id].vi }) : null)))),
      xem_lai: () => { luu({ buoc: 'xet' }); ve(); } });
    } else k.ve(tt.buoc === 'xet' ? xet() : soi());
  };
  ve();
  return k;
}
