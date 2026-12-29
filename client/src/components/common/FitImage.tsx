import { useState, type CSSProperties } from "react";

interface FitImageProps {
  src: string;
  alt: string;
  /** กำหนดพื้นที่สูงสุดด้วย --fit-w และ --fit-h */
  className?: string;
}

/**
 * รูปที่ขยายหรือย่อให้เต็มพื้นที่ --fit-w x --fit-h โดยไม่ถูกครอบและไม่เสียสัดส่วน
 * max-width อย่างเดียวย่อรูปใหญ่ได้ แต่ขยายรูปเล็กไม่ได้ จึงต้องรู้สัดส่วนจริงของรูปก่อน
 */
const FitImage = ({ src, alt, className = "" }: FitImageProps) => {
  const [ratio, setRatio] = useState(4 / 3);

  return (
    <img
      src={src}
      alt={alt}
      onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) => {
        if (naturalWidth && naturalHeight)
          setRatio(naturalWidth / naturalHeight);
      }}
      style={{ "--ratio": ratio } as CSSProperties}
      className={`aspect-[var(--ratio)] h-auto w-[min(var(--fit-w),calc(var(--fit-h)*var(--ratio)))] max-w-full object-contain ${className}`}
    />
  );
};

export default FitImage;
