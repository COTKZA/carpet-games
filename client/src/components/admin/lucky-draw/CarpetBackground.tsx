import { THEME_CONFIG } from "@/features/lucky-draw/config/theme";
import { useLuckyDrawStage } from "@/features/lucky-draw/context/luckyDrawStageStore";

export function CarpetBackground() {
  const { settings } = useLuckyDrawStage();
  const isLight = settings.themeMode === "light";
  const hasCustomImage = THEME_CONFIG.backgroundImageUrl.trim().length > 0;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {hasCustomImage ? (
        <div
          className="absolute inset-0 scale-105 bg-cover bg-center blur-[3px]"
          style={{
            backgroundImage: `url(${THEME_CONFIG.backgroundImageUrl})`,
            opacity: isLight ? 0.18 : 0.28,
          }}
        />
      ) : (
        <div
          className="atelier-relief-surface absolute inset-0"
          style={{ opacity: isLight ? 0.56 : 0.44 }}
        />
      )}

      <div
        className="absolute inset-0"
        style={{
          background: isLight
            ? "linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(247,246,242,0.72) 55%, rgba(238,235,227,0.92) 100%)"
            : "linear-gradient(180deg, rgba(44,48,71,0.34) 0%, rgba(54,58,85,0.76) 55%, rgba(34,37,56,0.94) 100%)",
        }}
      />
    </div>
  );
}
