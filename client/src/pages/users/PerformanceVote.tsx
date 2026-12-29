import cmtIcon from "@/assets/cmt-icon.png";
import LoadError from "@/components/users/LoadError";
import ScrollButton from "@/components/users/ScrollButton";
import TeamPicker from "@/components/users/performance-vote/TeamPicker";
import VoteSummary from "@/components/users/performance-vote/VoteSummary";
import {
  usePerformanceVoterRealtimeSync,
  usePerformanceVoterState,
  useSubmitPerformanceVote,
} from "@/services/users/performance-vote.service";
import type { PerformanceVoteCategory } from "@/types/performance-vote";
import { CheckCircle2, Hourglass } from "lucide-react";
import { useState } from "react";

type Step = PerformanceVoteCategory | "review";

const PRIMARY_BUTTON =
  "h-13 flex-1 cursor-pointer rounded-xl bg-[#e5c878] px-4 text-base font-bold text-[#1e2436] transition hover:bg-[#f0d891] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-white/75";
const BACK_BUTTON =
  "h-13 cursor-pointer rounded-xl border border-white/35 px-5 text-base font-bold text-white transition hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60";

/** หน้าโหวตการแสดงจาก QR Code ไม่ต้อง login โหวตได้เครื่องละ 1 ครั้ง */
const PerformanceVote = () => {
  const { data, isError, isFetching, refetch } = usePerformanceVoterState();
  usePerformanceVoterRealtimeSync(Boolean(data));
  const submitMutation = useSubmitPerformanceVote();

  const [step, setStep] = useState<Step>("beauty");
  const [beautyId, setBeautyId] = useState<number | null>(null);
  const [creativeId, setCreativeId] = useState<number | null>(null);

  const teams = data?.teams ?? [];
  const findTeam = (id: number | null) => teams.find((team) => team.id === id);
  const beautyTeam = findTeam(beautyId);
  const creativeTeam = findTeam(creativeId);

  // admin อาจลบทีมที่เลือกไว้ จึงพากลับไปหัวข้อที่ยังขาด
  const currentStep: Step =
    step !== "beauty" && !beautyTeam
      ? "beauty"
      : step === "review" && !creativeTeam
        ? "creative"
        : step;

  const goTo = (nextStep: Step) => {
    setStep(nextStep);
    window.scrollTo({ top: 0 });
  };

  const handleSelectBeauty = (teamId: number) => {
    setBeautyId(teamId);
    if (teamId === creativeId) setCreativeId(null);
  };

  const handleSubmit = () => {
    if (!beautyTeam || !creativeTeam) return;
    submitMutation.mutate(
      { beautyTeamId: beautyTeam.id, creativeTeamId: creativeTeam.id },
      {
        onSuccess: () => {
          goTo("beauty");
          setBeautyId(null);
          setCreativeId(null);
        },
      },
    );
  };

  const isChoosing = Boolean(data?.isOpen && !data.myVote);

  return (
    <div className="flex min-h-dvh flex-col bg-[#262d42] font-['Anuphan',system-ui,sans-serif] text-white antialiased">
      <header className="mx-auto flex w-full max-w-2xl items-center gap-3 px-4 pt-4">
        <img src={cmtIcon} alt="The Carpet Maker" className="h-9 w-9" />
        <p className="text-base font-bold">โหวตการแสดง</p>
      </header>

      <main
        className={`mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pt-6 ${
          isChoosing ? "pb-32" : "justify-center pb-10"
        }`}
      >
        {!data ? (
          isError ? (
            <LoadError
              title="โหลดหน้าโหวตไม่สำเร็จ"
              isRetrying={isFetching}
              onRetry={() => void refetch()}
            />
          ) : (
            <div
              role="status"
              aria-label="กำลังโหลด"
              className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-white/70 border-t-transparent"
            />
          )
        ) : data.myVote ? (
          <div className="flex flex-col items-center text-center">
            <CheckCircle2
              aria-hidden="true"
              className="h-14 w-14 text-emerald-400"
            />
            <h1 className="mt-4 text-2xl font-bold">โหวตเรียบร้อยแล้ว</h1>
            <p className="mt-1 mb-6 text-base text-white/85">ขอบคุณที่ร่วมโหวต</p>
            <VoteSummary
              beautyTeam={findTeam(data.myVote.beautyTeamId)}
              creativeTeam={findTeam(data.myVote.creativeTeamId)}
            />
          </div>
        ) : !data.isOpen ? (
          <div className="flex flex-col items-center text-center">
            <Hourglass
              aria-hidden="true"
              className="h-12 w-12 text-[#e5c878]"
            />
            <h1 className="mt-4 text-2xl font-bold">ตอนนี้ยังไม่เปิดโหวต</h1>
            <p className="mt-2 text-base text-white/85">
              เปิดหน้านี้ค้างไว้ได้เลย เมื่อเปิดโหวตแล้วหน้าจะเปลี่ยนให้เอง
            </p>
          </div>
        ) : currentStep === "review" ? (
          <>
            <h1 className="text-2xl font-bold">ตรวจทานก่อนส่ง</h1>
            <p className="mt-1 mb-5 text-base text-white/85">
              ส่งแล้วแก้ไขไม่ได้ และโหวตได้เครื่องละ 1 ครั้ง
            </p>
            <VoteSummary
              beautyTeam={beautyTeam}
              creativeTeam={creativeTeam}
              onEditBeauty={() => goTo("beauty")}
              onEditCreative={() => goTo("creative")}
            />
          </>
        ) : currentStep === "beauty" ? (
          <>
            <p className="text-sm font-semibold text-[#e5c878]">
              หัวข้อที่ 1 จาก 2
            </p>
            <h1 className="mt-0.5 text-3xl font-bold">สวยงาม</h1>
            <p className="mt-1 mb-5 text-base text-white/85">
              เลือก 1 ทีมที่การแสดงสวยงามที่สุด
            </p>
            <TeamPicker
              label="เลือกทีมหัวข้อสวยงาม"
              teams={teams}
              selectedId={beautyId}
              lockedId={null}
              onSelect={handleSelectBeauty}
            />
          </>
        ) : (
          <>
            <p className="text-sm font-semibold text-[#e5c878]">
              หัวข้อที่ 2 จาก 2
            </p>
            <h1 className="mt-0.5 text-3xl font-bold">สร้างสรรค์</h1>
            <p className="mt-1 mb-5 text-base text-white/85">
              เลือก 1 ทีมที่การแสดงสร้างสรรค์ที่สุด ต้องเป็นคนละทีมกับหัวข้อสวยงาม
            </p>
            <TeamPicker
              label="เลือกทีมหัวข้อสร้างสรรค์"
              teams={teams}
              selectedId={creativeId}
              lockedId={beautyId}
              onSelect={setCreativeId}
            />
          </>
        )}
      </main>

      {/* ตอนเลือกทีม แถบปุ่มถัดไปอยู่ล่างจอทุกขนาด จึงยกปุ่มเลื่อนขึ้นเหนือแถบนั้น */}
      <ScrollButton
        bottomClassName={
          isChoosing
            ? "bottom-[calc(4.75rem+max(0.75rem,env(safe-area-inset-bottom)))]"
            : "bottom-[max(1.5rem,env(safe-area-inset-bottom))]"
        }
      />

      {isChoosing && (
        <div className="fixed inset-x-0 bottom-0 border-t border-white/15 bg-[#1e2436] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto flex w-full max-w-2xl gap-3">
            {currentStep !== "beauty" && (
              <button
                type="button"
                disabled={submitMutation.isPending}
                onClick={() =>
                  goTo(currentStep === "review" ? "creative" : "beauty")
                }
                className={BACK_BUTTON}
              >
                ย้อนกลับ
              </button>
            )}
            {currentStep === "review" ? (
              <button
                type="button"
                disabled={submitMutation.isPending}
                onClick={handleSubmit}
                className={PRIMARY_BUTTON}
              >
                {submitMutation.isPending ? "กำลังส่ง..." : "ยืนยันส่งโหวต"}
              </button>
            ) : (
              <button
                type="button"
                disabled={
                  currentStep === "beauty" ? !beautyTeam : !creativeTeam
                }
                onClick={() =>
                  goTo(currentStep === "beauty" ? "creative" : "review")
                }
                className={PRIMARY_BUTTON}
              >
                {(currentStep === "beauty" ? beautyTeam : creativeTeam)
                  ? "ถัดไป"
                  : "เลือก 1 ทีมก่อน"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PerformanceVote;
