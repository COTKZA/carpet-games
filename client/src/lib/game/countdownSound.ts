import { Howl, Howler } from "howler";

export const COUNTDOWN_FROM = 5;

/** ช่วงที่มีเสียงพูดจริงในไฟล์ (ms) ตัดความเงียบต้นไฟล์ออกให้ตรงกับตัวเลขบนจอ */
const SPOKEN_PART: [number, number] = [200, 650];

// แยกไฟล์ละเลข เพราะไฟล์เดียวที่พูดครบ 5 เลขใช้เวลาแค่ราว 2 วินาที
let clips: Map<number, Howl> | null = null;

export function loadCountdownSound(): Map<number, Howl> {
  if (!clips) {
    clips = new Map();
    for (let second = COUNTDOWN_FROM; second >= 1; second--) {
      clips.set(
        second,
        new Howl({
          src: [`/sounds/countdown/${second}.mp3`],
          sprite: { spoken: SPOKEN_PART },
        }),
      );
    }
  }
  return clips;
}

export function stopCountdownSound(): void {
  clips?.forEach((clip) => clip.stop());
}

export function playCountdownSecond(second: number): void {
  const clip = loadCountdownSound().get(second);
  if (!clip) return;
  stopCountdownSound();
  // หน้าจับรางวัลปิดเสียงผ่านค่ากลางตัวเดียวกัน จึงต้องเปิดก่อนเล่น
  Howler.mute(false);
  clip.play("spoken");
}
