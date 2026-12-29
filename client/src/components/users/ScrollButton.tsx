import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useEffect, useState } from "react";

/** หน้าที่เลื่อนได้น้อยกว่านี้ไม่ต้องมีปุ่ม */
const MIN_SCROLLABLE = 16;

/** ยกขึ้นเหนือแถบเมนูล่างบนมือถือใน Header จอที่กว้างกว่านั้นไม่มีแถบนี้ */
const ABOVE_MOBILE_NAV =
  "bottom-[calc(4.375rem+max(0.375rem,env(safe-area-inset-bottom)))] sm:bottom-6";

interface ScrollButtonProps {
  /** ระยะจากขอบล่าง สำหรับหน้าที่มีแถบล่างไม่เหมือนเมนูมือถือของ Header */
  bottomClassName?: string;
}

/**
 * ปุ่มเลื่อนหน้าปุ่มเดียว ลอยอยู่มุมขวาล่างของจอ
 * อยู่ครึ่งบนของหน้าจะพาลงล่างสุด อยู่ครึ่งล่างจะพาขึ้นบนสุด
 */
const ScrollButton = ({
  bottomClassName = ABOVE_MOBILE_NAV,
}: ScrollButtonProps) => {
  const shouldReduceMotion = useReducedMotion();
  const [canScroll, setCanScroll] = useState(false);
  const [isLowerHalf, setIsLowerHalf] = useState(false);

  useEffect(() => {
    const update = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      setCanScroll(maxScroll > MIN_SCROLLABLE);
      setIsLowerHalf(window.scrollY > maxScroll / 2);
    };

    // ความสูงหน้าเปลี่ยนได้หลังโหลดข้อมูล ResizeObserver เรียกครั้งแรกให้เองด้วย
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const handleClick = () => {
    window.scrollTo({
      top: isLowerHalf ? 0 : document.documentElement.scrollHeight,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence initial={false}>
        {canScroll && (
          <motion.button
            type="button"
            aria-label={isLowerHalf ? "เลื่อนขึ้นบนสุด" : "เลื่อนลงล่างสุด"}
            onClick={handleClick}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            whileTap={{ scale: 0.9 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={`fixed right-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#1e2436]/25 bg-[#d4c5a3] text-[#1e2436] shadow-[0_6px_18px_rgba(14,18,30,0.45)] transition-colors hover:bg-[#f3e6c8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-6 ${bottomClassName}`}
          >
            <motion.span
              initial={false}
              animate={{ rotate: isLowerHalf ? 180 : 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <ArrowDown aria-hidden="true" className="h-5 w-5" />
            </motion.span>
          </motion.button>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};

export default ScrollButton;
