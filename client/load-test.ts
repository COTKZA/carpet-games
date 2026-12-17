import { io, type Socket } from "socket.io-client";

const BASE_URL = process.env.TARGET_URL ?? "http://localhost";
const ROOM_CODE = process.argv[2] ?? "RM-101";
const BOT_COUNT = Number(process.argv[3] ?? 100);

const loginTimes: number[] = [];
const answerTimes: number[] = [];
const errorReasons = new Map<string, number>();
let loginFail = 0;
let socketErr = 0;
let connected = 0;
let inLobby = 0;
let answered = 0;

function pct(arr: number[], p: number) {
  if (!arr.length) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
}

function recordError(msg: string) {
  socketErr++;
  errorReasons.set(msg, (errorReasons.get(msg) ?? 0) + 1);
}

async function loginBot(empId: string): Promise<string | null> {
  const t0 = performance.now();
  try {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employee_id: empId }),
    });
    loginTimes.push(Math.round(performance.now() - t0));
    if (!res.ok) {
      loginFail++;
      return null;
    }
    const setCookie = res.headers.get("set-cookie") ?? "";
    const match = setCookie.match(/access_token=[^;]+/);
    return match ? match[0] : null;
  } catch {
    loginFail++;
    return null;
  }
}

console.log(`เริ่มจำลอง ${BOT_COUNT} บอท เข้าห้อง ${ROOM_CODE} (${BASE_URL})...`);

// 1) ล็อกอินเป็นชุดละ 25 คนเพื่อไม่ให้ฝั่งเครื่องยิงสะดุด
const cookies: string[] = [];
for (let i = 1; i <= BOT_COUNT; i += 25) {
  const batch = Array.from({ length: Math.min(25, BOT_COUNT - i + 1) }, (_, idx) =>
    loginBot(`LOAD${String(i + idx).padStart(3, "0")}`),
  );
  const results = await Promise.all(batch);
  for (const c of results) if (c) cookies.push(c);
}
console.log(
  `ล็อกอินสำเร็จ ${cookies.length}/${BOT_COUNT} (พลาด ${loginFail}) | p50=${pct(loginTimes, 50)}ms p95=${pct(loginTimes, 95)}ms`,
);

// 2) ต่อ Socket.IO + ทยอยส่ง room:join (รอให้ server auth socket เสร็จก่อน)
const sockets: Socket[] = [];
for (let idx = 0; idx < cookies.length; idx++) {
  const cookie = cookies[idx];
  const s = io(`${BASE_URL}/game`, {
    transports: ["websocket"],
    extraHeaders: { Cookie: cookie },
  });

  let joinedLobby = false;
  let retryCount = 0;
  let sentAt = 0;

  const tryJoin = () => {
    if (!s.connected || joinedLobby) return;
    s.emit("room:join", { code: ROOM_CODE });
  };

  s.on("connect", () => {
    connected++;
    // หน่วงสั้น ๆ เพื่อให้ async handleConnection ฝั่ง server ตั้งค่า user เสร็จก่อน
    setTimeout(tryJoin, 300 + (idx % 20) * 50);
  });

  s.on("lobby:updated", () => {
    if (!joinedLobby) {
      joinedLobby = true;
      inLobby++;
    }
  });

  s.on("game:question", (payload: { question: { id: number; choices: { id: number }[] } }) => {
    const choices = payload.question.choices;
    if (!choices?.length) return;
    const picked = choices[Math.floor(Math.random() * choices.length)];
    const delayMs = 200 + Math.floor(Math.random() * 1800); // สุ่ม 0.2–2 วินาที
    setTimeout(() => {
      sentAt = performance.now();
      s.emit("game:submit_answer", {
        code: ROOM_CODE,
        questionId: payload.question.id,
        choiceId: picked.id,
      });
    }, delayMs);
  });

  s.on("game:answer_ack", () => {
    if (sentAt > 0) answerTimes.push(Math.round(performance.now() - sentAt));
    answered++;
  });

  s.on("room:error", (err: { message?: string } | string) => {
    const msg = typeof err === "string" ? err : err?.message ?? "unknown room:error";
    // ถ้า server ยัง auth handleConnection ไม่เสร็จ ให้ลอง join ซ้ำอัตโนมัติ
    if (!joinedLobby && msg.includes("เข้าสู่ระบบ") && retryCount < 5) {
      retryCount++;
      setTimeout(tryJoin, 500 * retryCount);
      return;
    }
    recordError(msg);
  });

  s.on("connect_error", (err) => {
    recordError(`connect_error: ${err.message}`);
  });

  sockets.push(s);
}

// พิมพ์สถานะทุก 2 วินาที
const reporter = setInterval(() => {
  const errSummary =
    errorReasons.size > 0
      ? ` | สาเหตุ: ${Array.from(errorReasons.entries())
          .map(([m, c]) => `${m} (${c})`)
          .join(", ")}`
      : "";
  console.log(
    `[สถานะ] Connected=${connected}/${cookies.length} | InLobby=${inLobby}/${cookies.length} | ตอบแล้ว=${answered} | Error=${socketErr} | Answer p50=${pct(answerTimes, 50)}ms p95=${pct(answerTimes, 95)}ms p99=${pct(answerTimes, 99)}ms${errSummary}`,
  );
}, 2000);

process.on("SIGINT", () => {
  clearInterval(reporter);
  for (const s of sockets) s.disconnect();
  console.log("ปิดการเชื่อมต่อบอททั้งหมดเรียบร้อย");
  process.exit(0);
});
