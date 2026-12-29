import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

interface RevealStep {
  key: string;
  /** รอกี่มิลลิวินาทีหลังขั้นก่อนหน้า */
  delay: number;
}

const WINNER_DELAY = 1200;
const PODIUM_DELAY = 800;
const REST_DELAY = 150;
const REST_TOTAL = 2000;

/**
 * ลำดับการประกาศจากอันดับท้ายสุดไปหาอันดับ 1 อันดับเดียวกันขึ้นพร้อมกัน
 * อันดับ 4 ลงไปใช้เวลารวมไม่เกิน 2 วินาที
 */
export function buildRevealSteps(
  ranks: number[],
  { prefix = "", startDelay = 400 } = {},
): RevealStep[] {
  const order = [...new Set(ranks)].sort((a, b) => b - a);
  const restCount = order.filter((rank) => rank > 3).length;
  const restDelay = Math.min(REST_DELAY, REST_TOTAL / Math.max(restCount, 1));

  return order.map((rank, index) => {
    const delay =
      rank === 1 ? WINNER_DELAY : rank <= 3 ? PODIUM_DELAY : restDelay;
    return {
      key: `${prefix}${rank}`,
      delay: index === 0 ? startDelay + delay : delay,
    };
  });
}

/** คุมจังหวะการประกาศทีละขั้น เครื่องที่ตั้งค่าลด animation จะเห็นครบทันที */
export function useRankReveal(steps: RevealStep[]) {
  const shouldReduceMotion = useReducedMotion();
  const [count, setCount] = useState(shouldReduceMotion ? steps.length : 0);
  const nextDelay = steps[count]?.delay;

  useEffect(() => {
    if (nextDelay === undefined) return;
    const timer = window.setTimeout(() => setCount(count + 1), nextDelay);
    return () => window.clearTimeout(timer);
  }, [count, nextDelay]);

  return {
    /** ขั้นล่าสุดที่ประกาศไปแล้ว */
    currentKey: steps[count - 1]?.key,
    isDone: count >= steps.length,
    isRevealed: (key: string) =>
      steps.findIndex((step) => step.key === key) < count,
    revealAll: () => setCount(steps.length),
  };
}
