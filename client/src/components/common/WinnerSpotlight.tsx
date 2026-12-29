import { motion } from "framer-motion";
import { Crown } from "lucide-react";
import type { ReactNode } from "react";

interface WinnerSpotlightProps {
  /** ชื่อขั้นการประกาศ ใช้เลื่อนจอมาที่อันดับนี้ */
  revealKey: string;
  isRevealed: boolean;
  /** รูปและคะแนนของอันดับ 1 มีได้หลายคนเมื่อคะแนนเท่ากัน */
  children: ReactNode;
}

interface WinnerCrownProps {
  isRevealed: boolean;
  className?: string;
}

/** มงกุฎที่หล่นลงมาวางหลังรูปอันดับ 1 ขยายเข้ามาแล้ว */
export const WinnerCrown = ({ isRevealed, className }: WinnerCrownProps) => (
  <motion.div
    className={className}
    initial={false}
    animate={
      isRevealed
        ? { opacity: 1, y: 0, rotate: 0 }
        : { opacity: 0, y: -48, rotate: -18 }
    }
    transition={{
      type: "spring",
      stiffness: 260,
      damping: 16,
      delay: isRevealed ? 0.4 : 0,
    }}
  >
    <Crown aria-hidden="true" className="h-12 w-12 text-[#c89620]" />
  </motion.div>
);

/** จังหวะเปิดตัวอันดับ 1: แสงสีทองกระจายออกพร้อมรูปที่ขยายเข้ามา */
const WinnerSpotlight = ({
  revealKey,
  isRevealed,
  children,
}: WinnerSpotlightProps) => (
  <div
    data-reveal={revealKey}
    aria-hidden={!isRevealed}
    className="relative isolate text-center"
  >
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center overflow-hidden"
    >
      <motion.div
        initial={false}
        animate={
          isRevealed
            ? { opacity: [0.9, 0], scale: [0.3, 1] }
            : { opacity: 0, scale: 0.3 }
        }
        transition={{ duration: isRevealed ? 1.1 : 0, ease: "easeOut" }}
        className="aspect-square h-full rounded-full bg-[radial-gradient(circle_closest-side,#f0c040_0%,rgba(240,192,64,0.55)_55%,transparent_100%)]"
      />
    </div>

    <motion.div
      initial={false}
      animate={
        isRevealed ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }
      }
      transition={{ type: "spring", stiffness: 180, damping: 18 }}
    >
      {children}
    </motion.div>
  </div>
);

export default WinnerSpotlight;
