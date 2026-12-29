import FitImage from "@/components/common/FitImage";
import LoadError from "@/components/users/LoadError";
import ModalPortal from "@/components/users/ModalPortal";
import ScrollButton from "@/components/users/ScrollButton";
import UserContaniner from "@/layouts/users/UserContaniner";
import {
  resolveVoteImageUrl,
  useCastVote,
  useUserVoteRealtimeSync,
  useUserVoteState,
} from "@/services/users/vote.service";
import type { VoteCandidatePublic } from "@/types/vote";
import {
  CheckCircle2,
  Expand,
  Heart,
  Lock,
  Radio,
  Sparkles,
  Vote as VoteIcon,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

const Vote = () => {
  const { isConnected } = useUserVoteRealtimeSync();
  const { data, isLoading, isError, isFetching, refetch } = useUserVoteState();
  const castVoteMutation = useCastVote();

  const [confirmCandidate, setConfirmCandidate] =
    useState<VoteCandidatePublic | null>(null);
  const [previewCandidate, setPreviewCandidate] =
    useState<VoteCandidatePublic | null>(null);

  const isVoting = castVoteMutation.isPending;
  const hasOpenDialog = Boolean(confirmCandidate || previewCandidate);

  useEffect(() => {
    if (!hasOpenDialog) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || isVoting) return;
      setConfirmCandidate(null);
      setPreviewCandidate(null);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [hasOpenDialog, isVoting]);

  const settings = data?.settings;
  const candidates = data?.candidates ?? [];
  const myVote = data?.myVote ?? null;
  const isOpen = settings?.isOpen ?? false;

  const votedCandidate = myVote
    ? (candidates.find((c) => c.id === myVote.candidateId) ?? null)
    : null;

  const handleConfirmVote = () => {
    if (!confirmCandidate || castVoteMutation.isPending) return;
    castVoteMutation.mutate(confirmCandidate.id, {
      onSettled: () => {
        setConfirmCandidate(null);
      },
    });
  };

  return (
    <UserContaniner>
      {/* Header & Voting Status */}
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d4c5a3]/35 bg-[#a89772]/20 px-3 py-1 text-xs font-bold text-[#f3e6c8]">
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
            <span>The Carpet Maker Vote</span>
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white drop-shadow-[0_2px_0_rgba(14,18,30,0.38)] sm:text-4xl">
            {settings?.title || "กิจกรรมโหวตขวัญใจ"}
          </h1>
          <p className="mt-1.5 text-sm text-white/85 sm:text-base">
            {settings?.description ||
              "เลือกคนที่คุณชื่นชอบได้ 1 คน (1 สิทธิ์ต่อ 1 ท่าน ไม่สามารถโหวตซ้ำได้)"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold shadow-[0_6px_18px_rgba(14,18,30,0.28)] sm:text-sm ${
              isOpen
                ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-100"
                : "border-amber-300/35 bg-amber-500/20 text-amber-100"
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 rounded-full ${
                isOpen ? "animate-pulse bg-emerald-400" : "bg-amber-300"
              }`}
            />
            <span>{isOpen ? "กำลังเปิดรับโหวต" : "ปิดรับโหวตชั่วคราว"}</span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#1e2436]/80 px-3.5 py-2 text-xs font-semibold text-white/80">
            <Radio
              aria-hidden="true"
              className={`h-3.5 w-3.5 ${
                isConnected ? "text-emerald-400" : "text-white/40"
              }`}
            />
            <span>{isConnected ? "เชื่อมต่อแล้ว" : "กำลังเชื่อมต่อ..."}</span>
          </div>
        </div>
      </div>

      {/* Personal Vote Status Banner */}
      {myVote ? (
        <div className="mb-7 flex flex-col gap-3 rounded-2xl border border-[#d4c5a3]/55 bg-linear-to-r from-[#1e2436]/95 to-[#2d354d]/95 p-4 text-white shadow-[0_14px_34px_rgba(14,18,30,0.35)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40">
              <CheckCircle2 aria-hidden="true" className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#f3e6c8] sm:text-base">
                คุณได้ใช้สิทธิ์โหวตเรียบร้อยแล้ว
              </p>
              <p className="mt-0.5 text-xs text-white/80 sm:text-sm">
                {votedCandidate
                  ? `คุณโหวตให้ หมายเลข ${votedCandidate.orderNo} — ขอบคุณที่ร่วมสนุก รอลุ้นผลโหวตบนหน้าจอหลักได้เลย!`
                  : "ระบบบันทึกคะแนนของคุณเรียบร้อยแล้ว ขอบคุณที่ร่วมสนุก!"}
              </p>
            </div>
          </div>

          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/85">
            <Lock aria-hidden="true" className="h-3.5 w-3.5" />
            <span>ใช้สิทธิ์แล้ว (1/1)</span>
          </span>
        </div>
      ) : data && !isOpen ? (
        <div className="mb-7 flex items-center gap-3.5 rounded-2xl border border-amber-300/35 bg-[#1e2436]/90 px-5 py-4 text-white shadow-[0_12px_30px_rgba(14,18,30,0.3)]">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
            <Lock aria-hidden="true" className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-amber-200 sm:text-base">
              ระบบยังไม่เปิดให้ลงคะแนนโหวตในขณะนี้
            </p>
            <p className="mt-0.5 text-xs text-white/75 sm:text-sm">
              คุณสามารถชมรูปผู้เข้าโหวตไว้ก่อนได้ เมื่อผู้ดูแลระบบเปิดโหวต
              ปุ่มโหวตจะพร้อมใช้งานให้อัตโนมัติทันที
            </p>
          </div>
        </div>
      ) : null}

      {/* Candidates Grid */}
      <section aria-label="รูปภาพผู้เข้าโหวต">
        {isLoading ? (
          <div className="rounded-2xl border border-white/15 bg-[#1e2436]/75 px-5 py-12 text-center text-sm font-semibold text-white/85">
            กำลังโหลดรูปภาพผู้เข้าโหวต...
          </div>
        ) : isError && !data ? (
          <LoadError
            title="โหลดข้อมูลการโหวตไม่สำเร็จ"
            isRetrying={isFetching}
            onRetry={() => void refetch()}
          />
        ) : candidates.length === 0 ? (
          <div className="rounded-2xl border border-white/15 bg-[#1e2436]/75 px-5 py-12 text-center">
            <VoteIcon
              aria-hidden="true"
              className="mx-auto h-10 w-10 text-white/40"
            />
            <p className="mt-3 text-base font-bold text-white">
              ยังไม่มีรูปภาพผู้เข้าโหวตในขณะนี้
            </p>
            <p className="mt-1.5 text-sm text-white/75">
              กรุณารอผู้ดูแลระบบอัปโหลดรูปภาพผู้เข้าโหวต แล้วรายการจะอัปเดตให้อัตโนมัติ
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {candidates.map((candidate) => {
              const isMyChoice = myVote?.candidateId === candidate.id;
              const hasVotedOther = Boolean(myVote && !isMyChoice);
              const canVote = isOpen && !myVote && !castVoteMutation.isPending;

              return (
                <article
                  key={candidate.id}
                  className={`group flex flex-col overflow-hidden rounded-2xl bg-white transition-all duration-200 ${
                    isMyChoice
                      ? "shadow-[0_20px_48px_rgba(168,151,114,0.38)] ring-4 ring-[#d4c5a3]"
                      : "shadow-[0_16px_40px_rgba(14,18,30,0.34)] hover:-translate-y-1"
                  }`}
                >
                  {/* Candidate Photo */}
                  <div className="relative aspect-4/3 w-full overflow-hidden bg-[#1e2436]">
                    <img
                      src={resolveVoteImageUrl(candidate.imageUrl)}
                      alt={`หมายเลข ${candidate.orderNo}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />

                    {/* Top badges */}
                    <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-[#1e2436]/85 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                        หมายเลข {candidate.orderNo}
                      </span>

                      <button
                        type="button"
                        onClick={() => setPreviewCandidate(candidate)}
                        aria-label={`ดูรูปขนาดใหญ่ของ หมายเลข ${candidate.orderNo}`}
                        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg bg-[#1e2436]/75 text-white backdrop-blur-sm transition hover:bg-[#1e2436] focus-visible:outline-2 focus-visible:outline-white"
                      >
                        <Expand aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </div>

                    {isMyChoice && (
                      <div className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow-lg">
                        <CheckCircle2
                          aria-hidden="true"
                          className="h-3.5 w-3.5"
                        />
                        <span>คนที่คุณโหวต</span>
                      </div>
                    )}
                  </div>

                  {/* Vote Action */}
                  <div className="p-4">
                    <button
                      type="button"
                      disabled={!canVote}
                      onClick={() => setConfirmCandidate(candidate)}
                      className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55] ${
                        isMyChoice
                          ? "cursor-default bg-emerald-600 text-white shadow-[0_4px_0_#047857]"
                          : canVote
                            ? "cursor-pointer bg-[#323b55] text-white shadow-[0_4px_0_#1c2233] hover:bg-[#272f45] active:translate-y-0.5 active:shadow-[0_2px_0_#1c2233]"
                            : "cursor-not-allowed bg-[#e6e9f2] text-[#667085] shadow-[0_4px_0_#cfd5e4]"
                      }`}
                    >
                      {isMyChoice ? (
                        <>
                          <CheckCircle2
                            aria-hidden="true"
                            className="h-4 w-4"
                          />
                          <span>โหวตหมายเลข {candidate.orderNo} แล้ว</span>
                        </>
                      ) : hasVotedOther ? (
                        <>
                          <Lock aria-hidden="true" className="h-4 w-4" />
                          <span>คุณใช้สิทธิ์โหวตแล้ว</span>
                        </>
                      ) : !isOpen ? (
                        <>
                          <Lock aria-hidden="true" className="h-4 w-4" />
                          <span>ยังไม่เปิดรับโหวต</span>
                        </>
                      ) : (
                        <>
                          <Heart aria-hidden="true" className="h-4 w-4" />
                          <span>โหวตหมายเลข {candidate.orderNo}</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <ScrollButton />

      {/* Confirm Vote Modal: แสดงเต็มรูปไม่ถูกครอบ ในขนาดที่สมดุลกับข้อความ
          มือถือแนวตั้งเป็นแผ่นชิดขอบล่าง แท็บเล็ตแนวตั้งเป็นการ์ดกลางจอ
          จอแนวนอน (beside) วางรูปไว้ข้างแผง และขยายตามขนาดจอ
          --panel คือความกว้างแผงเมื่อวางข้างรูป */}
      {confirmCandidate && (
        <ModalPortal>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-vote-title"
            aria-describedby="confirm-vote-notice"
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-xs [--panel:clamp(15rem,26vw,26rem)] sm:items-center sm:p-6 beside:items-center beside:p-3"
          >
            <div className="grid max-h-[92dvh] w-full grid-cols-1 gap-4 overflow-y-auto overscroll-contain rounded-t-2xl bg-[#1e2436] p-4 text-white shadow-2xl transition duration-300 ease-out motion-reduce:transition-none sm:max-h-full sm:max-w-[85vw] sm:rounded-2xl sm:p-5 lg:p-6 beside:max-h-full beside:w-auto beside:max-w-full beside:grid-cols-[auto_var(--panel)] beside:grid-rows-[auto_1fr] beside:gap-x-5 beside:rounded-2xl short:p-4 starting:translate-y-8 starting:opacity-0 sm:starting:translate-y-0 sm:starting:scale-95">
              <div className="flex items-center justify-between gap-2 beside:col-start-2">
                <h2
                  id="confirm-vote-title"
                  className="text-xl font-bold text-balance text-white sm:text-2xl lg:text-xl xl:text-2xl 2xl:text-3xl short:text-lg"
                >
                  ยืนยันโหวตหมายเลข {confirmCandidate.orderNo}
                </h2>
                <button
                  type="button"
                  onClick={() => setConfirmCandidate(null)}
                  disabled={isVoting}
                  aria-label="ปิดหน้าต่าง"
                  className="-mr-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>

              <FitImage
                src={resolveVoteImageUrl(confirmCandidate.imageUrl)}
                alt={`หมายเลข ${confirmCandidate.orderNo}`}
                className="self-center justify-self-center rounded-xl [--fit-h:46dvh] [--fit-w:100%] sm:[--fit-h:55dvh] beside:col-start-1 beside:row-span-2 beside:row-start-1 beside:[--fit-h:70dvh] beside:[--fit-w:min(100vw-var(--panel)-6rem,55vw)] short:beside:[--fit-h:calc(100dvh-3.5rem)]"
              />

              <div className="beside:col-start-2 beside:self-end">
                <p
                  id="confirm-vote-notice"
                  className="text-sm text-[#f3e6c8] lg:text-base short:text-sm"
                >
                  สามารถโหวตได้เพียง 1 ครั้งต่อ 1 บัญชีเท่านั้น
                  เมื่อยืนยันแล้วจะไม่สามารถเปลี่ยนแปลงหรือโหวตซ้ำได้
                </p>

                <div className="mt-4 flex items-center gap-2.5 pb-1">
                  <button
                    type="button"
                    onClick={() => setConfirmCandidate(null)}
                    disabled={isVoting}
                    className="min-h-12 shrink-0 cursor-pointer rounded-xl border border-white/30 px-3 text-sm font-bold whitespace-nowrap text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60 sm:px-5 short:px-3"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmVote}
                    disabled={isVoting}
                    className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#d4c5a3] px-3 text-base font-bold whitespace-nowrap text-[#1e2436] shadow-[0_4px_0_#a89772] transition hover:bg-[#f3e6c8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-0.5 active:shadow-[0_2px_0_#a89772] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Heart
                      aria-hidden="true"
                      className="h-5 w-5 fill-current"
                    />
                    <span>{isVoting ? "กำลังบันทึก..." : "ยืนยันโหวต"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}

      {/* Full Image Preview Lightbox */}
      {previewCandidate && (
        <ModalPortal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`รูปภาพของ หมายเลข ${previewCandidate.orderNo}`}
            onClick={() => setPreviewCandidate(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-full max-w-full overflow-hidden rounded-2xl bg-[#1e2436] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setPreviewCandidate(null)}
                aria-label="ปิดรูปตัวอย่าง"
                className="absolute top-3 right-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black/80"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
              {/* 4.5rem คือขอบจอบนล่าง 1.5rem รวมกับแถบหมายเลข 3rem */}
              <FitImage
                src={resolveVoteImageUrl(previewCandidate.imageUrl)}
                alt={`หมายเลข ${previewCandidate.orderNo}`}
                className="mx-auto [--fit-h:calc(100dvh-4.5rem)] [--fit-w:calc(100vw-1.5rem)]"
              />
              <div className="flex h-12 items-center border-t border-white/10 px-4 text-white">
                <p className="text-base font-bold whitespace-nowrap">
                  หมายเลข {previewCandidate.orderNo}
                </p>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}
    </UserContaniner>
  );
};

export default Vote;
