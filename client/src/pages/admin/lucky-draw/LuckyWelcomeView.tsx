import { THEME_CONFIG } from "@/features/lucky-draw/config/theme";
import { useLuckyDrawStage } from "@/features/lucky-draw/context/luckyDrawStageStore";
import { motion } from "framer-motion";
import { ArrowRight, Moon, Sun } from "lucide-react";
import { Link } from "react-router";

export function LuckyWelcomeView() {
  const {
    stageParticipants,
    summary,
    activePrizes,
    confirmedWinners,
    excludePreviousWinners,
    includeAllUsers,
    settings,
    updateSettings,
  } = useLuckyDrawStage();

  const isLight = settings.themeMode === "light";
  const totalRemainingPrizes = activePrizes.reduce(
    (sum, p) => sum + p.remainingCount,
    0,
  );

  const yarnSwatches = [
    { name: "NZ Wool", hex: THEME_CONFIG.yarnBalls.regularColors[0] },
    { name: "Botanical", hex: THEME_CONFIG.yarnBalls.regularColors[1] },
    { name: "Isan Clay", hex: THEME_CONFIG.yarnBalls.regularColors[2] },
    { name: "Indigo", hex: THEME_CONFIG.yarnBalls.regularColors[3] },
  ];

  return (
    <div className="mx-auto flex w-full max-w-[1640px] flex-1 flex-col justify-between px-5 py-6 sm:px-8 sm:py-8 lg:px-12">
      {/* Top Architectural Monograph Strip */}
      <header className="flex items-center justify-between gap-4 border-b border-[var(--wl-border)] pb-4 text-xs tracking-[0.12em] uppercase text-[var(--wl-text-muted)]">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="truncate font-semibold text-[var(--wl-text)]">
            {THEME_CONFIG.companyName}
          </span>
          <span className="hidden h-3 w-px bg-[var(--wl-border-strong)] md:inline-block" />
          <span className="hidden md:inline">
            {THEME_CONFIG.heritageMilestone}
          </span>
        </div>

        <button
          type="button"
          onClick={() =>
            updateSettings({ themeMode: isLight ? "dark" : "light" })
          }
          className="flex shrink-0 cursor-pointer items-center gap-2 border border-[var(--wl-border)] bg-[var(--wl-surface)] px-3.5 py-1.5 text-[11px] font-medium tracking-wider text-[var(--wl-text)] transition-colors hover:border-[var(--wl-accent)]"
        >
          {isLight ? (
            <>
              <Moon className="h-3.5 w-3.5 text-[var(--wl-accent)]" />
              <span>ธีมเข้ม</span>
            </>
          ) : (
            <>
              <Sun className="h-3.5 w-3.5 text-[var(--wl-accent)]" />
              <span>ธีมสว่าง</span>
            </>
          )}
        </button>
      </header>

      {/* Main Asymmetric Editorial Stage Spread */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="my-auto grid grid-cols-1 items-center gap-9 py-8 sm:py-10 lg:grid-cols-12 lg:gap-0"
      >
        {/* Left: Primary Editorial Identity & Action */}
        <div className="flex flex-col items-start lg:col-span-7 lg:pr-14">
          <img
            src={THEME_CONFIG.logoUrl}
            alt={THEME_CONFIG.companyName}
            className="mb-6 h-16 w-auto object-contain sm:mb-8 sm:h-20"
          />

          <h1 className="font-display max-w-3xl text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-[var(--wl-text)] sm:text-5xl xl:text-[3.25rem]">
            {THEME_CONFIG.projectName}{" "}
            <span className="italic font-normal text-[var(--wl-accent-text)]">
              {THEME_CONFIG.eventYear}
            </span>
          </h1>

          <p className="font-thai mt-4 text-xl font-normal tracking-wide text-[var(--wl-text)] sm:mt-5 sm:text-3xl">
            {THEME_CONFIG.eventSubtitle}
          </p>

          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[var(--wl-text-muted)]">
            ระบบจับรางวัลลูกบอลไหมพรม (Weave of Luck) เชื่อมต่อฐานข้อมูลพนักงาน
            ผู้เล่นเกม และสถานะออนไลน์แบบเรียลไทม์ของ Carpet Games
          </p>

          {/* Actions */}
          <div className="mt-8 flex w-full flex-col items-start gap-5 sm:mt-10 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
            <Link
              to="/admin/lucky-draw/stage"
              className="btn-atelier-primary group inline-flex w-full items-center justify-center gap-4 px-9 py-4 font-thai text-lg font-medium tracking-wide sm:w-auto"
            >
              <span>เข้าสู่เวทีจับรางวัล</span>
              <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>

            <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
              <Link
                to="/admin/lucky-draw/directory"
                className="border-b border-transparent pb-0.5 text-[var(--wl-text-muted)] transition-colors hover:border-[var(--wl-accent)] hover:text-[var(--wl-text)]"
              >
                ตรวจรายชื่อ
              </Link>
              <Link
                to="/admin/lucky-draw/setup"
                className="border-b border-transparent pb-0.5 text-[var(--wl-text-muted)] transition-colors hover:border-[var(--wl-accent)] hover:text-[var(--wl-text)]"
              >
                ตั้งค่ารายชื่อ & รางวัล
              </Link>
              <Link
                to="/admin/lucky-draw/results"
                className="border-b border-transparent pb-0.5 text-[var(--wl-text-muted)] transition-colors hover:border-[var(--wl-accent)] hover:text-[var(--wl-text)]"
              >
                สรุปผล ({confirmedWinners.length})
              </Link>
            </div>
          </div>
        </div>

        {/* Right: Framed Atelier Event Card & Yarn Palette */}
        <div className="lg:col-span-5">
          <div className="border border-[var(--wl-border-strong)] bg-[var(--wl-surface)] p-6 [box-shadow:var(--wl-shadow-card)] sm:p-8">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--wl-border)] pb-4 text-xs uppercase tracking-[0.16em] text-[var(--wl-accent-text)]">
              <span>Live Event Status</span>
              <span className="font-semibold">New Year Gala</span>
            </div>

            <dl className="divide-y divide-[var(--wl-border)] text-sm">
              <div className="flex items-baseline justify-between gap-4 py-3.5 sm:py-4">
                <dt className="text-[var(--wl-text-muted)]">
                  ลูกบอลไหมพรมในตู้
                </dt>
                <dd className="tabular-nums font-thai text-2xl font-semibold text-[var(--wl-text)]">
                  {stageParticipants.length}
                  <span className="ml-1.5 text-xs font-normal text-[var(--wl-text-muted)]">
                    / {Math.max(summary.totalCombined, stageParticipants.length)}{" "}
                    คน
                  </span>
                </dd>
              </div>

              <div className="flex items-baseline justify-between gap-4 py-3.5 sm:py-4">
                <dt className="text-[var(--wl-text-muted)]">
                  ออนไลน์ / ร่วมเล่นเกม
                </dt>
                <dd className="tabular-nums text-right font-medium text-[var(--wl-text)]">
                  <span className="text-emerald-400 [[data-lucky-theme='light']_&]:text-emerald-700">
                    {summary.totalOnline} ออนไลน์
                  </span>
                  <span className="mx-1.5 text-[var(--wl-text-muted)]">·</span>
                  <span>{summary.totalParticipants} ผู้เล่นเกม</span>
                </dd>
              </div>

              <div className="flex items-baseline justify-between gap-4 py-3.5 sm:py-4">
                <dt className="text-[var(--wl-text-muted)]">
                  ของรางวัลคงเหลือ
                </dt>
                <dd className="tabular-nums text-right font-semibold text-[var(--wl-accent-text)]">
                  {totalRemainingPrizes} ชิ้น ({activePrizes.length} หมวด)
                </dd>
              </div>

              <div className="flex items-baseline justify-between gap-4 py-3.5 sm:py-4">
                <dt className="text-[var(--wl-text-muted)]">
                  แหล่งรายชื่อ & กติกา
                </dt>
                <dd className="text-right font-medium text-[var(--wl-text)]">
                  {includeAllUsers ? "พนักงานทั้งหมด" : "ออนไลน์/เล่นเกม"} ·{" "}
                  {excludePreviousWinners ? "ห้ามรับซ้ำ" : "รับซ้ำได้"}
                </dd>
              </div>
            </dl>

            {/* Authentic Carpet Maker Material & Dye Swatches */}
            <div className="mt-5 border-t border-[var(--wl-border)] pt-5">
              <div className="mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-[var(--wl-text-muted)]">
                <span>Bespoke Yarn Palette</span>
                <span>4 Dye Shades</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {yarnSwatches.map((swatch) => (
                  <div key={swatch.name} className="space-y-1.5">
                    <div
                      className="h-6 w-full border border-black/15"
                      style={{ backgroundColor: swatch.hex }}
                      title={`${swatch.name} (${swatch.hex})`}
                    />
                    <div className="truncate text-[10px] tracking-wide text-[var(--wl-text-muted)]">
                      {swatch.name}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 border-t border-[var(--wl-border)] pt-3 text-center font-display text-xs italic tracking-wide text-[var(--wl-accent-text)]">
                &ldquo;{THEME_CONFIG.brandEthos}&rdquo;
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Footer Shortcut Legend */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--wl-border)] pt-4 text-xs text-[var(--wl-text-muted)]">
        <span>
          คีย์ลัดหน้าเวที: Space เริ่มจับรางวัล · F เต็มจอ · R สุ่มใหม่ · M
          ปิดเสียง
        </span>
        <span>Carpet Games · Admin Stage Console</span>
      </footer>
    </div>
  );
}
