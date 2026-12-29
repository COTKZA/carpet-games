import {
  estimateSpeechMs,
  prepareAnswerSpeech,
  speakCorrectAnswer,
  stopAnswerSpeech,
  unlockAnswerSpeech,
} from "@/lib/game/answerSpeech";
import type { AnswerSpeechStatus } from "@/types/users";
import { useEffect, useEffectEvent, useRef } from "react";

interface AnswerSpeechOptions {
  questionId: number | null;
  /** null ระหว่างที่ยังไม่เฉลย */
  answerText: string | null;
  isSoundOn: boolean;
  /** จอแอดมิน เป็นจอเดียวที่กำหนดเวลาไปหน้าคะแนน */
  isHost: boolean;
  onStatus: (questionId: number, status: AnswerSpeechStatus) => void;
}

/** พูดคำตอบที่ถูกเมื่อเฉลย และให้จอแอดมินรอจนพูดจบก่อนไปหน้าคะแนน */
export function useAnswerSpeech({
  questionId,
  answerText,
  isSoundOn,
  isHost,
  onStatus,
}: AnswerSpeechOptions) {
  const reportStatus = useEffectEvent(onStatus);
  const isSpeakingRef = useRef(false);

  useEffect(() => {
    prepareAnswerSpeech();
    // แตะตอบคำถามก็นับ ผู้เล่นจึงไม่ต้องกดเปิดเสียงเอง
    document.addEventListener("click", unlockAnswerSpeech, { once: true });
    return () => document.removeEventListener("click", unlockAnswerSpeech);
  }, []);

  useEffect(() => {
    if (!isSoundOn || answerText === null) return;

    let isStopped = false;
    speakCorrectAnswer(answerText, {
      onStart: () => {
        if (!isStopped) isSpeakingRef.current = true;
      },
      onEnd: () => {
        if (!isStopped) isSpeakingRef.current = false;
      },
    });

    return () => {
      isStopped = true;
      isSpeakingRef.current = false;
      stopAnswerSpeech();
    };
  }, [questionId, answerText, isSoundOn]);

  // จอแอดมินอาจปิดเสียงหรือไม่มีเสียงไทย แต่มือถือผู้เล่นยังพูดอยู่
  // จึงรอตามเวลาพูดโดยประมาณเสมอ และรอเสียงของจอนี้ให้จบด้วย
  useEffect(() => {
    if (!isHost || answerText === null || questionId === null) return;

    const finishAt = Date.now() + estimateSpeechMs(answerText);
    let isFinished = false;
    const finish = () => {
      if (isFinished) return;
      isFinished = true;
      window.clearInterval(interval);
      reportStatus(questionId, "ended");
    };
    const interval = window.setInterval(() => {
      if (Date.now() >= finishAt && !isSpeakingRef.current) finish();
    }, 200);

    reportStatus(questionId, "started");
    return finish;
  }, [questionId, answerText, isHost]);
}
