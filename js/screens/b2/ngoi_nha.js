// Ngôi nhà của phim ở nhà: bốn phòng là bốn bước, số phòng đi theo cầu thang, xong bước nào thì phòng ấy sáng đèn. Lần đầu đủ bốn đèn thì
// bốn khung tranh của em lần lượt hiện trên màn trắng ở phòng 4. manPhimNha(bước, chỗ) mở ngôi nhà hoặc một bước.
import { BUOC_NHA, PHIM_NHA } from '../../noi_dung_b2.js';
import { lay, datNgay } from '../../db.js';
import { h, icon, thongBao, chanChamTrong } from '../../ui.js';
import { dich } from '../../dich.js';
import { chuanBiTieng, nutTieng, keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { lac, phaoGiay, itChuyenDong } from '../../hieu_ung.js';
import { NHA } from '../../buoi2.js';
import { trangThaiBai } from '../../nop_ket_qua.js';
import { hinhB2, khoAnh } from './khung_b2.js';
import { duongNha, khungNha } from './khung_nha.js';
import { manHatGiong } from './hat_giong.js';
import { manViet } from './viet.js';
import { manKhungTranh } from './khung_tranh.js';
import { manChieuNha } from './rap_nha.js';

const BAI_VE_NHA = '#/b/2/ve_nha/phim-o-nha'; // khoi_b2.js cuộn tới thẻ Phim ở nhà; thêm -nop thì tới cả nút Nộp bài cho thầy
const KHOA_SANG = `${NHA.goc}.da_sang`; // mã các phòng đã sáng đèn lần trước em ở đây
const KHOA_MUNG = `${NHA.goc}.da_mung`; // đã chiếu bốn khung mừng đủ đèn
const BAT_DEN = 400; // ms giữa hai phòng cùng sáng một lượt
const MOI_KHUNG = 1300; // ms mỗi khung trên màn trắng

const MAN_BUOC = {
  'hat-giong': () => manHatGiong({ chuyen: NHA, khung: khungNha }),
  viet: (den) => manViet({ chuyen: NHA, khung: khungNha, den }),
  khung: (den) => manKhungTranh({ chuyen: NHA, khung: khungNha, den }),
  chieu: manChieuNha,
};
export const manPhimNha = (buoc, den) => (MAN_BUOC[buoc] && NHA.tramMoTheoId(buoc) ? MAN_BUOC[buoc](den) : manNgoiNha());

function manNgoiNha() {
  const hen = new Set();
  const don = new Set([() => hen.forEach(clearTimeout)]);
  const kho = khoAnh({ don });
  const ke = NHA.tramKe(); // 0: đủ bốn phòng
  const da_sang = BUOC_NHA.map((b) => b.id).filter(NHA.tramXong);
  const truoc = lay(KHOA_SANG) || [];
  const vua = da_sang.filter((id) => !truoc.includes(id)); // các phòng vừa xong, bật đèn lần lượt
  if (da_sang.join() !== truoc.join()) datNgay(KHOA_SANG, da_sang);
  const mung = !ke && lay(KHOA_MUNG) !== true;
  const sau = (ms, viec) => hen.add(setTimeout(viec, ms));

  // Pai và Mai đứng trong phòng em đang tới; đủ đèn thì ngồi xem phim ở phòng 4.
  const hai_ban = h('span', { class: `nha-doi${ke ? '' : ' du'}`, 'aria-hidden': 'true' }, hinhB2(ke ? 'pai_leo' : 'b3n/pai_ngoi'), hinhB2(ke ? 'mai_leo' : 'b3n/mai_bang'));
  const vePhong = (b, i) => {
    const sang = da_sang.includes(b.id);
    const bien = h('span', { class: 'nha-bien' }, h('b', {}, sang ? icon('star', { co: 22, to_mau: true }) : String(i + 1)), h('span', { text: b.ngan }));
    const thuoc = { class: ['nha-phong', `phong-${i + 1}`, sang && 'sang', i + 1 === ke && 'dang', vua.includes(b.id) && 'vua'].filter(Boolean).join(' '), style: { '--tre': `${BAT_DEN * (1 + vua.indexOf(b.id))}ms` } };
    const ten = `${i + 1}. ${dich(b.ten)}`;
    if (NHA.tramMo(i + 1)) return h('a', { ...thuoc, href: duongNha(b.id), 'aria-label': `${ten}${sang ? dich(', đã xong') : ''}` }, i + 1 === (ke || 4) && hai_ban, bien);
    return h('button', { ...thuoc, type: 'button', 'aria-label': `${ten}${dich(', chưa mở')}`, on: { click: () => {
      lac(bien);
      lac(tranh.querySelector('.dang .nha-bien'));
      thongBao(PHIM_NHA.chua_toi(ke), { ms: 3200 });
    } } }, bien);
  };

  // Tranh của em trên màn trắng ở phòng 4, chỉ khi đủ bốn đèn: lần đầu chiếu lần lượt, những lần sau là khung cuối.
  const chieu_lan_luot = mung && !itChuyenDong();
  const khung = ke ? [] : NHA.KHOA_KHUNG.map((khoa, i) => {
    const img = h('img', { alt: '', draggable: 'false', class: !chieu_lan_luot && i === 3 ? 'hien' : '' });
    kho.napAnhNho(img, khoa);
    return img;
  });
  const tranh = h('div', { class: 'bd-nui nha-tranh' }, BUOC_NHA.map(vePhong), h('div', { class: 'nha-man', 'aria-hidden': 'true' }, khung));

  const b = BUOC_NHA[ke - 1];
  const da_nop = trangThaiBai(2, 've_nha').bam;
  const the = b ? h('section', { class: 'bd-viec' }, h('p', { class: 'bd-viec-nho', text: PHIM_NHA.buoc(ke) }), h('h2', { text: b.ten }), h('p', { text: b.phu }),
    h('a', { class: 'nut nut-chinh nut-to moi-bam', href: duongNha(b.id) }, icon(b.hinh), h('span', { text: b.nut })), h('p', { class: 'nha-loi', text: PHIM_NHA.loi_nha }))
    : h('section', { class: 'bd-viec bd-dinh' }, h('h2', { text: PHIM_NHA.du }), h('p', { text: PHIM_NHA.du_loi }),
      h('a', { class: 'nut nut-chinh nut-to moi-bam', href: duongNha('chieu') }, icon('movie'), h('span', { text: PHIM_NHA.chieu })),
      h('a', { class: 'nut nut-phu', href: da_nop ? BAI_VE_NHA : `${BAI_VE_NHA}-nop` }, icon(da_nop ? 'pencil' : 'check'), h('span', { text: da_nop ? PHIM_NHA.ve_bai : PHIM_NHA.ve_nop })));

  const than = h('div', { class: 'bd-than' }, the, tranh);
  const el = h('main', { class: 'man man-b2 bd man-ngoi-nha' },
    h('header', { class: 'dau n2-dau' }, h('a', { class: 'nut nut-phu nut-tron', href: BAI_VE_NHA, 'aria-label': PHIM_NHA.ve_bai }, icon('arrow_left')),
      h('div', { class: 'dau-chu' }, h('p', { class: 'dau-phu', text: PHIM_NHA.thu_thach }), h('h1', { class: 'tieu-de', tabindex: '-1', text: PHIM_NHA.ten })), nutTieng()),
    than);
  chuanBiTieng();

  if (!itChuyenDong()) vua.forEach((_, j) => sau(BAT_DEN * (j + 1), () => keuCanh('cach')));
  if (mung) {
    datNgay(KHOA_MUNG, true);
    const bat_dau = chieu_lan_luot ? BAT_DEN * (vua.length + 2) : 0;
    if (chieu_lan_luot) khung.forEach((img, i) => sau(bat_dau + i * MOI_KHUNG, () => {
      khung.forEach((x) => x.classList.toggle('hien', x === img));
      keu('lat');
    }));
    sau(chieu_lan_luot ? bat_dau + 4 * MOI_KHUNG : 0, () => {
      phaoGiay(140);
      keu('xong');
      keuCanh('vo_tay');
    });
  }
  chanChamTrong(than, 400);
  return { el, don_dep: () => don.forEach((fn) => fn()) };
}
