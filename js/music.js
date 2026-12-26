// Nhạc nền vui tự tạo bằng Web Audio API: giai điệu 4 ô nhịp lặp lại, âm lượng nhỏ, không dùng tệp nhạc.

const BPM = 112;
const O = 60 / BPM / 2; // một ô = nốt móc đơn
const AM_LUONG = 0.1; // nhỏ hơn tiếng trong cảnh, nhạc không che mất tiếng tim đập, tiếng lá

// Giai điệu (số nốt MIDI, null = nghỉ) trên vòng hợp âm Đô trưởng - La thứ - Fa trưởng - Son trưởng.
const GIAI_DIEU = [
  72, 76, 79, 76, 81, 79, 76, null,
  74, 76, 72, 69, 72, 74, 76, null,
  77, 76, 74, 72, 74, 76, 79, null,
  79, 81, 79, 76, 74, 76, 74, null,
];
const NOT_TRAM = [48, 45, 41, 43]; // mỗi ô nhịp một nốt trầm, đánh vào mỗi phách

const tanSo = (midi) => 440 * 2 ** ((midi - 69) / 12);

function choiNot(ctx, dich, { midi, luc, dai, kieu, to }) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = kieu;
  osc.frequency.value = tanSo(midi);
  g.gain.setValueAtTime(0.0001, luc);
  g.gain.exponentialRampToValueAtTime(to, luc + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, luc + dai);
  osc.connect(g).connect(dich);
  osc.start(luc);
  osc.stop(luc + dai + 0.05);
}

// Tạo bộ phát nhạc nối vào `dich` (thường là ctx.destination). Trả về các hàm điều khiển.
export function taoNhac(ctx, dich) {
  const tong = ctx.createGain();
  tong.gain.value = AM_LUONG;
  tong.connect(dich);
  let phien = null; // mỗi lần bắt đầu dùng một nút gain riêng để tắt gọn các nốt đã hẹn
  let buoc = 0;
  let moc = 0;
  let hen = null;

  const lenLich = () => {
    while (phien && moc < ctx.currentTime + 0.3) {
      const n = GIAI_DIEU[buoc];
      if (n !== null) { // như đàn kalimba: nốt tròn ngân lâu, thêm tiếng gõ rất ngắn ở cao hai quãng tám
        choiNot(ctx, phien, { midi: n, luc: moc, dai: O * 2.6, kieu: 'sine', to: 0.6 });
        choiNot(ctx, phien, { midi: n + 24, luc: moc, dai: 0.07, kieu: 'sine', to: 0.09 });
      }
      if (buoc % 2 === 0) {
        const tram = NOT_TRAM[Math.floor(buoc / 8) % NOT_TRAM.length];
        choiNot(ctx, phien, { midi: tram, luc: moc, dai: O * 1.8, kieu: 'sine', to: 0.6 });
        choiNot(ctx, phien, { midi: tram + 12, luc: moc, dai: O * 1.5, kieu: 'sine', to: 0.22 }); // loa nhỏ không phát được nốt trầm
      }
      moc += O;
      buoc = (buoc + 1) % GIAI_DIEU.length;
    }
  };

  return {
    batDau() {
      this.dung();
      phien = ctx.createGain();
      phien.connect(tong);
      buoc = 0;
      moc = ctx.currentTime + 0.06;
      lenLich();
      hen = setInterval(lenLich, 80);
    },
    dung() {
      clearInterval(hen);
      hen = null;
      if (phien) {
        const cu = phien;
        cu.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
        setTimeout(() => cu.disconnect(), 400);
      }
      phien = null;
    },
    // Nhạc to nhỏ theo đoạn phim: 1 là bình thường, 0.3 là nhỏ đi để nghe tiếng tim đập, tiếng vỗ tay.
    to(phan) {
      tong.gain.setTargetAtTime(AM_LUONG * phan, ctx.currentTime, 0.2);
    },
  };
}
