import { DrawControls } from "@/components/admin/lucky-draw/DrawControls";
import { LeaveDrawModal } from "@/components/admin/lucky-draw/LeaveDrawModal";
import {
  LoomCabinet,
  type LoomCabinetHandle,
} from "@/components/admin/lucky-draw/LoomCabinet";
import PrizeManagerModal from "@/components/admin/lucky-draw/PrizeManagerModal";
import { RevealOverlay } from "@/components/admin/lucky-draw/RevealOverlay";
import { WinnerSidebar } from "@/components/admin/lucky-draw/WinnerSidebar";
import { useLuckyDrawStage } from "@/contexts/luckyDrawStageStore";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { fireYarnConfetti } from "@/lib/lucky-draw/confetti";
import { soundManager } from "@/lib/lucky-draw/sound";
import type { DockedBallEvent } from "@/lib/lucky-draw/physics/LoomEngine";
import type { DrawPhase, PendingDrawCandidate } from "@/types/lucky-draw";
import { toBallLabel } from "@/utils/luckyDrawHelpers";
import { useCallback, useEffect, useRef, useState } from "react";
import { useBeforeUnload, useBlocker } from "react-router";

function getRouteDestinationLabel(pathname: string): string {
  switch (pathname) {
    case "/admin":
      return "ภาพรวมผู้ดูแลระบบ";
    case "/admin/rooms":
      return "จัดการห้องเล่นเกม";
    case "/admin/quizzes":
      return "คลังชุดคำถาม";
    case "/admin/employees":
      return "ข้อมูลพนักงานและผู้เล่น";
    case "/admin/reports":
      return "ผลคะแนนและสถิติแผนก";
    case "/admin/lucky-draw/directory":
      return "ตรวจรายชื่อผู้มีสิทธิ์";
    case "/admin/lucky-draw/setup":
      return "ตั้งค่ารายชื่อ รางวัล และกติกา";
    case "/admin/lucky-draw/results":
      return "สรุปผลรางวัลและประวัติการสุ่ม";
    default:
      return pathname;
  }
}

export function LuckyStageView() {
  const {
    stageParticipants,
    summary,
    activePrize,
    getPrizeTier,
    advanceToNextAvailablePrize,
    settings,
    updateSettings,
    bigScreenMode,
    toggleFullscreen,
    executeDraw,
    isDrawingApi,
    cancelWinnersBatch,
    isCancelling,
    disqualifyUsers,
  } = useLuckyDrawStage();

  const cabinetRef = useRef<LoomCabinetHandle | null>(null);

  const [phase, setPhase] = useState<DrawPhase>("idle");
  const [pendingCandidates, setPendingCandidates] = useState<
    PendingDrawCandidate[]
  >([]);
  const [dockedBalls, setDockedBalls] = useState<DockedBallEvent[]>([]);
  // Draws are saved before the show starts, so keep them off the sidebar until the popup closes
  const [hiddenDrawIds, setHiddenDrawIds] = useState<ReadonlySet<number>>(
    () => new Set(),
  );
  const [isRevealExpired, setIsRevealExpired] = useState(false);
  const [isAddPrizeModalOpen, setIsAddPrizeModalOpen] = useState(false);

  const hasDroppedOnceRef = useRef(false);
  const pendingRef = useRef<PendingDrawCandidate[]>([]);
  const timersRef = useRef<number[]>([]);
  const cancelConfettiRef = useRef<(() => void) | null>(null);

  const clearSequenceTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(fn, delayMs);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    return () => {
      clearSequenceTimers();
      cancelConfettiRef.current?.();
      soundManager.stopAll();
    };
  }, [clearSequenceTimers]);

  const remainingForPrize = activePrize?.remainingCount ?? 0;
  const activePrizeTier = activePrize
    ? getPrizeTier(activePrize.id, activePrize.name)
    : "small";

  const effectiveBatchCount = Math.max(
    1,
    Math.min(
      settings.batchSize,
      Math.max(1, remainingForPrize),
      Math.max(1, stageParticipants.length),
    ),
  );

  // Fires right as the ball rockets upward through the transparent glass tube
  const handleBallShootStart = useCallback(() => {
    soundManager.playSuction();
  }, []);

  // Fires as each winning ball exits the top of the glass tube into the showcase tray
  const handleBallDocked = useCallback((ball: DockedBallEvent) => {
    setDockedBalls((prev) => {
      if (prev.some((b) => b.participantId === ball.participantId)) {
        return prev;
      }
      return [...prev, ball];
    });
  }, []);

  // Triggered once the final extracted ball finishes shooting through the top glass tube
  const handleExtractionComplete = useCallback(() => {
    const picked = pendingRef.current;
    if (picked.length === 0) {
      setPhase("idle");
      return;
    }

    const isGrand = picked[0]?.prizeTier === "grand";
    const trayPauseMs = picked.length > 1 ? 420 : 180;

    schedule(() => {
      setPhase("revealing");
      cabinetRef.current?.setPhase("revealing", { isGrand });
      setPendingCandidates(picked);
      soundManager.playBallPop();

      schedule(() => {
        cancelConfettiRef.current?.();
        cancelConfettiRef.current = fireYarnConfetti(isGrand);
        soundManager.playCelebrate(isGrand);
      }, 500);
    }, trayPauseMs);
  }, [schedule]);

  // Cryptographically Fair 5-Beat Theatrical Draw Choreography backed by NestJS crypto.randomInt()
  const handleStartDraw = useCallback(async () => {
    if (phase !== "idle" || isDrawingApi) return;
    if (!activePrize || remainingForPrize <= 0 || stageParticipants.length === 0) {
      return;
    }

    clearSequenceTimers();
    cancelConfettiRef.current?.();
    setDockedBalls([]);
    setIsRevealExpired(false);

    const drawCount = Math.min(
      settings.batchSize,
      remainingForPrize,
      stageParticipants.length,
    );

    const prizeSnapshot = activePrize;
    const prizeTier = getPrizeTier(prizeSnapshot.id, prizeSnapshot.name);
    const isGrand = prizeTier === "grand";

    // Server picks winners upfront using Node crypto.randomInt() inside a MySQL transaction
    const winners = await executeDraw(drawCount);
    if (!winners || winners.length === 0) {
      return;
    }

    const candidates: PendingDrawCandidate[] = winners.map((winner) => {
      const ballLabel = toBallLabel(winner.employeeId, winner.userId);
      return {
        drawId: winner.drawId,
        prize: prizeSnapshot,
        prizeTier,
        winnerRecord: winner,
        participant: {
          id: String(winner.userId),
          userId: winner.userId,
          employeeId: winner.employeeId,
          ballLabel,
          name: winner.fullName,
          department: winner.department,
          isOnline: winner.isOnline,
          playedRoomsCount: winner.playedRoomsCount ?? 0,
          alreadyWon: true,
        },
      };
    });

    pendingRef.current = candidates;
    setHiddenDrawIds(
      (prev) => new Set([...prev, ...candidates.map((c) => c.drawId)]),
    );

    const winnerIds = candidates.map((c) => c.participant.id);
    const winnerTargets = candidates.map((c) => ({
      id: c.participant.id,
      ballLabel: c.participant.ballLabel,
    }));

    const windMs = Math.round(
      Math.max(5, Math.min(8, settings.windDurationSec)) * 1000,
    );
    const spotlightMs = isGrand ? 1850 : 1500;

    const startWindAndSpotlight = () => {
      // Beat 1: Two-Stage Wind (Burst Bounce -> Accelerating Cyclone Vortex) + Drumroll
      setPhase("agitating");
      cabinetRef.current?.setPhase("agitating", {
        isGrand,
        windDurationMs: windMs,
      });
      soundManager.playDrumroll();

      // Beat 2: Hunting Spotlight sweeps across chamber and locks onto winning ball
      schedule(() => {
        setPhase("spotlight");
        cabinetRef.current?.setPhase("spotlight", {
          isGrand,
          targetWinnerIds: winnerIds,
          spotlightDurationMs: spotlightMs,
        });
        soundManager.fadeOutDrumroll(650);
        soundManager.playTension();
      }, windMs);

      // Beat 3 & 4: Mid-Air Number Tease -> High-Speed Glass Pneumatic Tube Suction
      schedule(() => {
        setPhase("ascending");
        cabinetRef.current?.startExtraction(winnerTargets, isGrand);
      }, windMs + spotlightMs);
    };

    if (!hasDroppedOnceRef.current) {
      hasDroppedOnceRef.current = true;
      setPhase("cascading");
      cabinetRef.current?.setPhase("cascading", { isGrand });
      cabinetRef.current?.triggerCascadeDrop();
      schedule(startWindAndSpotlight, 1100);
    } else {
      startWindAndSpotlight();
    }
  }, [
    phase,
    isDrawingApi,
    activePrize,
    remainingForPrize,
    stageParticipants.length,
    clearSequenceTimers,
    settings.batchSize,
    settings.windDurationSec,
    getPrizeTier,
    executeDraw,
    schedule,
  ]);

  // Cancelled draws stay hidden: the cached winner list still has them until it refetches
  const finishOverlayReset = useCallback((cancelledDrawIds: number[] = []) => {
    const revealedIds = new Set(pendingRef.current.map((c) => c.drawId));
    for (const id of cancelledDrawIds) {
      revealedIds.delete(id);
    }
    setHiddenDrawIds(
      (prev) => new Set([...prev].filter((id) => !revealedIds.has(id))),
    );

    clearSequenceTimers();
    cancelConfettiRef.current?.();
    cancelConfettiRef.current = null;
    soundManager.stopAll();
    pendingRef.current = [];
    setPendingCandidates([]);
    setDockedBalls([]);
    setIsRevealExpired(false);
    setPhase("idle");
    cabinetRef.current?.setPhase("idle");
  }, [clearSequenceTimers]);

  const handleConfirmAll = useCallback(
    async (absentDrawIds: ReadonlySet<number>) => {
      const current = pendingRef.current;
      if (current.length === 0) return;

      const prizeBeforeDraw = current[0]!.prize;
      const absentCandidates = current.filter((c) => absentDrawIds.has(c.drawId));
      const confirmedCount = current.length - absentCandidates.length;

      if (absentCandidates.length > 0) {
        await cancelWinnersBatch(absentCandidates.map((c) => c.drawId));
        disqualifyUsers(absentCandidates.map((c) => c.participant.userId));
      }

      // Auto-advance active prize if depleted
      if (prizeBeforeDraw.remainingCount - confirmedCount <= 0) {
        advanceToNextAvailablePrize(prizeBeforeDraw.id);
      }

      finishOverlayReset(absentCandidates.map((c) => c.drawId));
    },
    [
      advanceToNextAvailablePrize,
      cancelWinnersBatch,
      disqualifyUsers,
      finishOverlayReset,
    ],
  );

  const handleRedrawAll = useCallback(async () => {
    const current = pendingRef.current;
    if (current.length === 0) return;

    const drawIds = current.map((c) => c.drawId);
    await cancelWinnersBatch(drawIds);
    disqualifyUsers(current.map((c) => c.participant.userId));
    finishOverlayReset(drawIds);
  }, [cancelWinnersBatch, disqualifyUsers, finishOverlayReset]);

  // Guard browser tab close / reload only while actively drawing or revealing
  useBeforeUnload(
    useCallback(
      (event: BeforeUnloadEvent) => {
        if (phase === "idle") return;
        event.preventDefault();
        event.returnValue = "";
      },
      [phase],
    ),
  );

  // Guard in-app route transitions when draw is active or balls are loaded on stage
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      phase !== "idle" && currentLocation.pathname !== nextLocation.pathname,
  );
  const isLeaveBlocked = blocker.state === "blocked";
  const blockedTargetLabel =
    blocker.state === "blocked"
      ? getRouteDestinationLabel(blocker.location.pathname)
      : undefined;

  useKeyboardShortcuts({
    onSpace: () => {
      if (isLeaveBlocked || isAddPrizeModalOpen) return;
      if (phase === "idle") {
        void handleStartDraw();
      } else if (
        phase === "revealing" &&
        pendingCandidates.length === 1 &&
        !isRevealExpired &&
        !isCancelling
      ) {
        void handleConfirmAll(new Set());
      }
    },
    onFullscreen: () => void toggleFullscreen(),
    onRedraw: () => {
      if (isLeaveBlocked || isAddPrizeModalOpen || isCancelling) return;
      if (phase === "revealing") {
        void handleRedrawAll();
      }
    },
    onMuteToggle: () => updateSettings({ muted: !settings.muted }),
  });

  // Auto-Cinema Focus: gently dim surrounding chrome during spotlight & tube extraction
  const cinemaFocus = phase === "spotlight" || phase === "ascending";

  return (
    <div
      className={`mx-auto flex w-full max-w-[1880px] flex-1 flex-col gap-3 ${
        bigScreenMode ? "min-h-dvh p-3" : "px-4 py-4 sm:px-5"
      }`}
    >
      {/* Main Stage Area */}
      <div
        className={`grid flex-1 gap-4 ${
          bigScreenMode
            ? "grid-cols-1"
            : "grid-cols-1 lg:grid-cols-[1fr_310px] xl:grid-cols-[1fr_340px]"
        }`}
      >
        {/* Centerpiece Atelier Display Vitrine */}
        <div className="flex min-h-135 flex-1 flex-col">
          <LoomCabinet
            ref={cabinetRef}
            eligibleParticipants={stageParticipants}
            phase={phase}
            freezeSync={isDrawingApi || phase !== "idle"}
            windDurationSec={settings.windDurationSec}
            isGrandPrize={activePrizeTier === "grand"}
            bigScreenMode={bigScreenMode}
            dockedBalls={dockedBalls}
            onBallShootStart={handleBallShootStart}
            onBallDocked={handleBallDocked}
            onExtractionComplete={handleExtractionComplete}
          />
        </div>

        {/* Right Winner Ledger Sidebar (dims smoothly during Auto-Cinema Focus) */}
        {!bigScreenMode && (
          <div
            className={`min-h-90 transition-opacity duration-500 lg:max-h-[calc(100vh-220px)] ${
              cinemaFocus ? "opacity-35" : "opacity-100"
            }`}
          >
            <WinnerSidebar hiddenDrawIds={hiddenDrawIds} />
          </div>
        )}
      </div>

      {/* Bottom Stage Controls (dims smoothly during Auto-Cinema Focus) */}
      <div
        className={`transition-opacity duration-500 ${
          cinemaFocus ? "opacity-40" : "opacity-100"
        }`}
      >
        <DrawControls
          phase={phase}
          activePrize={activePrize}
          activePrizeTier={activePrizeTier}
          remainingForPrize={remainingForPrize}
          eligibleCount={stageParticipants.length}
          totalParticipants={summary.totalCombined}
          effectiveBatchCount={effectiveBatchCount}
          isDrawingApi={isDrawingApi}
          onStartDraw={() => void handleStartDraw()}
          onOpenAddPrize={() => setIsAddPrizeModalOpen(true)}
        />
      </div>

      {/* Full-Screen Yarn Expansion & Unrolling Carpet Winner Reveal */}
      <RevealOverlay
        candidates={pendingCandidates}
        claimCountdownSec={settings.claimCountdownSec}
        isSubmitting={isCancelling}
        onConfirmAll={(absentIds) => void handleConfirmAll(absentIds)}
        onRedrawAll={() => void handleRedrawAll()}
        onTimeExpiredChange={setIsRevealExpired}
      />

      {/* Navigation Confirmation Modal while draw is in progress */}
      <LeaveDrawModal
        open={isLeaveBlocked}
        isDrawInProgress={phase !== "idle"}
        targetLabel={blockedTargetLabel}
        onStay={() => {
          if (blocker.state === "blocked") {
            blocker.reset();
          }
        }}
        onLeave={() => {
          finishOverlayReset();
          if (blocker.state === "blocked") {
            blocker.proceed();
          }
        }}
      />

      {/* Quick Add Prize Modal */}
      {isAddPrizeModalOpen && (
        <PrizeManagerModal
          prize={null}
          onClose={() => setIsAddPrizeModalOpen(false)}
        />
      )}
    </div>
  );
}
