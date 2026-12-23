import LoadError from "@/components/users/LoadError";
import ModalPortal from "@/components/users/ModalPortal";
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

      {/* Confirm Vote Modal */}
      {confirmCandidate && (
        <ModalPortal>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-vote-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          >
            <div className="max-h-full w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#e8ebf4] py-2.5 pr-3 pl-5">
                <h2
                  id="confirm-vote-title"
                  className="text-lg font-bold text-[#1f2433]"
                >
                  ยืนยันการโหวต
                </h2>
                <button
                  type="button"
                  onClick={() => setConfirmCandidate(null)}
                  disabled={castVoteMutation.isPending}
                  aria-label="ปิดหน้าต่าง"
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-[#667085] transition hover:bg-[#f0f3fa] hover:text-[#1f2433]"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-4 rounded-xl border border-[#e8ebf4] bg-[#f8f9fc] p-3">
                  <img
                    src={resolveVoteImageUrl(confirmCandidate.imageUrl)}
                    alt={`หมายเลข ${confirmCandidate.orderNo}`}
                    className="h-24 w-24 shrink-0 rounded-xl object-cover shadow-sm"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#667085]">
                      คุณกำลังจะโหวตให้
                    </p>
                    <p className="text-xl font-bold text-[#1f2433]">
                      หมายเลข {confirmCandidate.orderNo}
                    </p>
                  </div>
                </div>

                <p className="mt-4 rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm font-medium text-amber-900">
                  สามารถโหวตได้เพียง 1 ครั้งต่อ 1 บัญชีเท่านั้น
                  เมื่อยืนยันแล้วจะไม่สามารถเปลี่ยนแปลงหรือโหวตซ้ำได้
                </p>

                <div className="mt-5 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmCandidate(null)}
                    disabled={castVoteMutation.isPending}
                    className="min-h-11 flex-1 cursor-pointer rounded-xl border border-[#d6dce8] px-4 text-sm font-bold text-[#475375] transition hover:bg-[#f4f6fb] sm:flex-none"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmVote}
                    disabled={castVoteMutation.isPending}
                    className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#323b55] px-5 text-sm font-bold text-white shadow-[0_4px_0_#1c2233] transition hover:bg-[#272f45] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                  >
                    <Heart
                      aria-hidden="true"
                      className="h-4 w-4 fill-current"
                    />
                    <span>
                      {castVoteMutation.isPending ? "กำลังบันทึก..." : "ยืนยันโหวต"}
                    </span>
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-full max-w-3xl overflow-hidden rounded-2xl bg-[#1e2436] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setPreviewCandidate(null)}
                aria-label="ปิดรูปตัวอย่าง"
                className="absolute top-3 right-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black/80"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
              <img
                src={resolveVoteImageUrl(previewCandidate.imageUrl)}
                alt={`หมายเลข ${previewCandidate.orderNo}`}
                className="max-h-[calc(100dvh-6rem)] w-full object-contain"
              />
              <div className="border-t border-white/10 px-5 py-3 text-white">
                <p className="text-base font-bold">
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
