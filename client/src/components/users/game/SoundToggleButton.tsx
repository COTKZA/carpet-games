import { Volume2, VolumeX } from "lucide-react";

interface SoundToggleButtonProps {
  isOn: boolean;
  onToggle: () => void;
  className: string;
}

const SoundToggleButton = ({
  isOn,
  onToggle,
  className,
}: SoundToggleButtonProps) => {
  const Icon = isOn ? Volume2 : VolumeX;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isOn}
      aria-label="เสียงนับถอยหลัง"
      title={isOn ? "ปิดเสียงนับถอยหลัง" : "เปิดเสียงนับถอยหลัง"}
      className={`h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55] active:scale-95 ${
        isOn
          ? "border-[#323b55] bg-[#323b55] text-white hover:bg-[#272f45]"
          : "border-[#c5ccdc] bg-white text-[#525a6e] hover:bg-[#f0f3fa]"
      } ${className}`}
    >
      <Icon aria-hidden="true" className="h-5 w-5" />
    </button>
  );
};

export default SoundToggleButton;
