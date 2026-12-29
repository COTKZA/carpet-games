import {
  COUNTDOWN_FROM,
  loadCountdownSound,
  playCountdownSecond,
  stopCountdownSound,
} from "@/lib/game/countdownSound";
import { useEffect, useState } from "react";

const STORAGE_KEY = "cmt_game_countdown_sound";

function readSavedChoice(): boolean | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === null ? null : saved === "on";
  } catch {
    return null;
  }
}

/**
 * พูดนับถอยหลังในช่วงท้ายของแต่ละข้อ และจำการเปิด/ปิดเสียงไว้ในเครื่องนี้
 * isSoundOn คือเสียงเกมโดยรวม เปิดไว้แต่แรกทุกคนเพื่อให้ได้ยินเฉลย
 * ส่วนเสียงนับถอยหลังเปิดแต่แรกตาม countdownDefaultOn
 */
export function useCountdownSound(
  timeLeft: number,
  countdownDefaultOn: boolean,
) {
  const [savedChoice, setSavedChoice] = useState(readSavedChoice);
  const isSoundOn = savedChoice ?? true;
  const isCountdownOn = savedChoice ?? countdownDefaultOn;

  useEffect(() => {
    if (isCountdownOn) loadCountdownSound();
  }, [isCountdownOn]);

  useEffect(() => {
    if (!isCountdownOn || timeLeft < 1 || timeLeft > COUNTDOWN_FROM) return;
    playCountdownSecond(timeLeft);
  }, [isCountdownOn, timeLeft]);

  // เปลี่ยนไปหน้าคะแนนก่อนนับจบ เช่น ทุกคนตอบครบแล้ว
  useEffect(() => stopCountdownSound, []);

  const toggleSound = () => {
    const next = !isSoundOn;
    if (!next) stopCountdownSound();
    setSavedChoice(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    } catch {
      // จำค่าไม่ได้ในโหมดส่วนตัว แต่ยังใช้งานได้จนกว่าจะปิดหน้า
    }
  };

  return { isSoundOn, toggleSound };
}
