import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import { ChevronsRight, X } from "lucide-react";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

// ผูกหน่วยขนาดของ Tailwind กับ --u แทน rem ระยะและตัวหนังสือใน modal จึงขยายตามจอเท่ากันหมด
const SCALED_THEME = {
  "--spacing": "calc(var(--u) * 0.25)",
  "--text-xs": "calc(var(--u) * 0.75)",
  "--text-sm": "calc(var(--u) * 0.875)",
  "--text-base": "var(--u)",
  "--text-lg": "calc(var(--u) * 1.125)",
  "--text-xl": "calc(var(--u) * 1.25)",
  "--text-2xl": "calc(var(--u) * 1.5)",
  "--text-3xl": "calc(var(--u) * 1.875)",
  "--text-4xl": "calc(var(--u) * 2.25)",
  "--text-5xl": "calc(var(--u) * 3)",
  "--text-7xl": "calc(var(--u) * 4.5)",
} as CSSProperties;

interface ResultsModalShellProps {
  title: string;
  subtitle?: string;
  /** ขั้นล่าสุดที่ประกาศ ใช้เลื่อนจอตามเมื่อเนื้อหายาวเกินจอ */
  currentKey?: string;
  /** ประกาศครบแล้ว จะซ่อนปุ่มแสดงทั้งหมด */
  isDone: boolean;
  onRevealAll: () => void;
  onClose: () => void;
  children: ReactNode;
}

/** กรอบเต็มจอของ modal ประกาศผล ต้องอยู่ใน AnimatePresence เพื่อให้มี animation ตอนปิด */
const ResultsModalShell = ({
  title,
  subtitle,
  currentKey,
  isDone,
  onRevealAll,
  onClose,
  children,
}: ResultsModalShellProps) => {
  const shouldReduceMotion = useReducedMotion();
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const body = bodyRef.current;
    const target = body?.querySelector(`[data-reveal="${currentKey}"]`);
    if (!body || !target) return;
    const bodyBox = body.getBoundingClientRect();
    const targetBox = target.getBoundingClientRect();
    const space = Math.max(0, bodyBox.height - targetBox.height);
    body.scrollTo({
      top: body.scrollTop + targetBox.top - bodyBox.top - space / 2,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  }, [currentKey, shouldReduceMotion]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.2 } }}
        transition={{ duration: 0.3 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="results-modal-title"
        style={SCALED_THEME}
        className="fixed inset-0 z-50 bg-linear-to-b from-amber-50 to-white [--u:max(15px,min(1.25vw,2.22vh))] portrait:[--u:max(15px,min(2.2vw,1.5vh))]"
      >
        <motion.div
          initial={{ y: 32, scale: 0.97 }}
          animate={{ y: 0, scale: 1 }}
          exit={{ y: 12, scale: 0.98, transition: { duration: 0.2 } }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="flex h-full flex-col"
        >
          <div className="flex shrink-0 items-start justify-between gap-4 px-5 pt-4 pb-2 landscape:px-8">
            <div className="min-w-0">
              <h2
                id="results-modal-title"
                className="text-2xl font-bold text-[#1f2433]"
              >
                {title}
              </h2>
              {subtitle && (
                <p className="text-sm font-semibold text-[#7a5a0c]">
                  {subtitle}
                </p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {!isDone && (
                <button
                  type="button"
                  onClick={onRevealAll}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-[#525a6e] transition hover:bg-amber-100"
                >
                  <ChevronsRight aria-hidden="true" className="h-4 w-4" />
                  <span>แสดงทั้งหมด</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่าง"
                autoFocus
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-[#525a6e] transition hover:bg-amber-100"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div
            ref={bodyRef}
            className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-5 pb-5 landscape:px-8"
          >
            <div className="flex min-h-full flex-col justify-center">
              {children}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </MotionConfig>
  );
};

export default ResultsModalShell;
