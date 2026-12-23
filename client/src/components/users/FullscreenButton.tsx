import { useFullscreen } from "@/hooks/useFullscreen";
import { Maximize2, Minimize2 } from "lucide-react";

interface FullscreenButtonProps {
  className: string;
}

const FullscreenButton = ({ className }: FullscreenButtonProps) => {
  const { isFullscreen, toggleFullscreen } = useFullscreen();

  // iPhone ไม่รองรับการขยายเต็มจอ จึงไม่แสดงปุ่มที่กดแล้วไม่มีผล
  if (!document.fullscreenEnabled) return null;

  const Icon = isFullscreen ? Minimize2 : Maximize2;

  return (
    <button
      type="button"
      onClick={() => void toggleFullscreen()}
      aria-label={isFullscreen ? "ออกจากโหมดเต็มหน้าจอ" : "ขยายเต็มหน้าจอ"}
      className={className}
    >
      <Icon aria-hidden="true" className="h-4 w-4" />
    </button>
  );
};

export default FullscreenButton;
