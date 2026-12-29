import { motion } from "framer-motion";

interface RevealScoreBarProps {
  percent: number;
  isRevealed: boolean;
  /** สีของแถบคะแนน */
  className: string;
}

/** แถบคะแนนที่ยืดออกเมื่อประกาศอันดับ เลื่อนด้วย transform เพื่อให้ลื่นบนจอใหญ่ */
const RevealScoreBar = ({
  percent,
  isRevealed,
  className,
}: RevealScoreBarProps) => (
  <div className="h-3 w-full overflow-hidden rounded-full bg-[#e6eaf3]">
    <motion.div
      initial={false}
      animate={{ x: `${(isRevealed ? percent : 0) - 100}%` }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`h-full w-full rounded-full ${className}`}
    />
  </div>
);

export default RevealScoreBar;
