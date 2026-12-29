import { Howler } from "howler";

const getSynth = () =>
  typeof window !== "undefined" && "speechSynthesis" in window
    ? window.speechSynthesis
    : null;

/** บางเครื่องโหลดรายชื่อเสียงช้า ต้องเรียกไว้ก่อนถึงเวลาเฉลย */
export function prepareAnswerSpeech(): void {
  getSynth()?.getVoices();
}

let isUnlocked = false;

/** iPhone ให้พูดได้หลังผู้ใช้แตะจอเท่านั้น จึงเริ่มเสียงเปล่าไว้ตอนแตะครั้งแรก */
export function unlockAnswerSpeech(): void {
  const synth = getSynth();
  if (!synth || isUnlocked) return;
  isUnlocked = true;
  const silent = new SpeechSynthesisUtterance(" ");
  silent.volume = 0;
  synth.speak(silent);
}

export function stopAnswerSpeech(): void {
  getSynth()?.cancel();
}

const toSpokenText = (answerText: string) => `คำตอบที่ถูกต้องคือ ${answerText}`;

/** เซิร์ฟเวอร์รอเสียงพูดได้ไม่เกิน 30 วินาที จึงต้องแจ้งว่าจบก่อนหน้านั้น */
const MAX_SPEECH_MS = 28_000;

/** ประมาณเวลาพูดแบบเผื่อช้า ตัวเลขใช้เวลาอ่านนานกว่าตัวอักษร */
export function estimateSpeechMs(answerText: string): number {
  const spoken = toSpokenText(answerText);
  const digits = spoken.match(/[0-9๐-๙]/g)?.length ?? 0;
  const estimate = 1500 + digits * 400 + (spoken.length - digits) * 100;
  return Math.min(MAX_SPEECH_MS, estimate);
}

// เก็บไว้นอกฟังก์ชัน ไม่อย่างนั้น Chrome อาจลบทิ้งก่อนแจ้งว่าพูดจบ
let currentUtterance: SpeechSynthesisUtterance | null = null;

export function speakCorrectAnswer(
  answerText: string,
  callbacks: { onStart: () => void; onEnd: () => void },
): void {
  const synth = getSynth();
  if (!synth) return;

  const voices = synth.getVoices();
  const thaiVoice = voices.find((voice) => /^th([-_]|$)/i.test(voice.lang));
  // ถ้าเครื่องไม่มีเสียงไทย เสียงภาษาอื่นจะอ่านไทยไม่ออก จึงแสดงเฉลยบนจออย่างเดียว
  if (voices.length > 0 && !thaiVoice) return;

  const utterance = new SpeechSynthesisUtterance(toSpokenText(answerText));
  utterance.lang = "th-TH";
  if (thaiVoice) utterance.voice = thaiVoice;

  utterance.onstart = callbacks.onStart;
  utterance.onend = callbacks.onEnd;
  utterance.onerror = callbacks.onEnd;
  currentUtterance = utterance;

  Howler.stop();
  synth.cancel();
  synth.speak(currentUtterance);
}
