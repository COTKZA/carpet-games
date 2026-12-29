import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { useEffect } from "react";

interface AnimatedNumberProps {
  value: number;
}

/** ตัวเลขที่วิ่งไปหาค่าใหม่แทนการกระโดด */
const AnimatedNumber = ({ value }: AnimatedNumberProps) => {
  const shouldReduceMotion = useReducedMotion();
  const motionValue = useMotionValue(value);
  const text = useTransform(motionValue, (latest) =>
    Math.round(latest).toLocaleString("th-TH"),
  );

  useEffect(() => {
    const controls = animate(motionValue, value, {
      duration: shouldReduceMotion ? 0 : 0.6,
      ease: "easeOut",
    });
    return () => controls.stop();
  }, [motionValue, shouldReduceMotion, value]);

  return <motion.span>{text}</motion.span>;
};

export default AnimatedNumber;
