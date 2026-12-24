import LoadError from "@/components/users/LoadError";
import MiniFloorPlan from "@/components/users/seating/MiniFloorPlan";
import { TableChairVisual } from "@/components/users/seating/TableChairVisual";
import { getTableLocationHint } from "@/config/seating/floorPlan";
import { useAuth } from "@/contexts/AuthProvider";
import UserContaniner from "@/layouts/users/UserContaniner";
import {
  useCheckInByQr,
  useMySeating,
  useTableRealtimeSync,
} from "@/services/users/seating.service";
import { formatThaiDateTime } from "@/utils/seatingHelpers";
import type { CheckInResult } from "@/types/seating";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Compass,
  Gamepad2,
  LogOut,
  MapPin,
  QrCode,
  Radio,
  UserX,
  Vote,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";

const CheckIn = () => {
  const { tableCode = "" } = useParams<{ tableCode: string }>();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("t")?.trim() ?? "";

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const {
    mutate: triggerCheckIn,
    isPending: isCheckingIn,
    isError: isCheckInFailed,
  } = useCheckInByQr();
  const [result, setResult] = useState<CheckInResult | null>(null);
  const triggeredKeyRef = useRef<string | null>(null);

  const normalizedCode = tableCode.trim().toUpperCase();
  const requestKey = `${user?.id ?? "anon"}:${normalizedCode}:${token}`;

  const { data: mySeating, refetch: refetchMySeating } = useMySeating();

  const effectiveResult: CheckInResult | null =
    !token && normalizedCode
      ? {
        status: "invalid_token",
        scannedTableCode: normalizedCode,
        message:
          "ไม่พบรหัสยืนยันจาก QR Code กรุณาสแกนจากป้าย QR Code บนโต๊ะจริง",
      }
      : result;

  const activeTableCode =
    effectiveResult?.table?.code ?? mySeating?.table?.code ?? null;
  const { isConnected } = useTableRealtimeSync(activeTableCode);

  const submitCheckIn = useCallback(() => {
    triggerCheckIn(
      { tableCode: normalizedCode, token },
      {
        onSuccess: (data) => {
          setResult(data);
          void refetchMySeating();
        },
      },
    );
  }, [normalizedCode, token, triggerCheckIn, refetchMySeating]);

  useEffect(() => {
    if (!user || !normalizedCode || !token) return;
    if (triggeredKeyRef.current === requestKey) return;
    triggeredKeyRef.current = requestKey;
    submitCheckIn();
  }, [requestKey, user, normalizedCode, token, submitCheckIn]);

  const handleSwitchAccount = async () => {
    await logout();
    const target = `/checkin/${encodeURIComponent(normalizedCode)}${token ? `?t=${encodeURIComponent(token)}` : ""}`;
    void navigate(`/login?redirect=${encodeURIComponent(target)}`, {
      replace: true,
    });
  };

  const liveTable =
    mySeating?.table &&
      effectiveResult?.table &&
      mySeating.table.code === effectiveResult.table.code
      ? mySeating.table
      : effectiveResult?.table ?? null;

  const isSuccess =
    effectiveResult?.status === "checked_in" ||
    effectiveResult?.status === "already_checked_in";
  const isWrongTable = effectiveResult?.status === "wrong_table";

  return (
    <UserContaniner>
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Loading state */}
        {isCheckingIn && !effectiveResult && (
          <div className="rounded-2xl border border-white/15 bg-white px-5 py-10 text-center shadow-[0_20px_50px_rgba(14,18,30,0.35)]">
            <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-[#323b55] border-t-transparent" />
            <h1 className="mt-4 text-xl font-bold text-[#1f2433]">
              กำลังยืนยันการเช็คอินโต๊ะ {normalizedCode}...
            </h1>
            <p className="mt-1 text-sm text-[#525a6e]">
              กรุณารอสักครู่ ระบบกำลังตรวจสอบที่นั่งของคุณ
            </p>
          </div>
        )}

        {/* Request failed: without this the page would stay blank */}
        {isCheckInFailed && !isCheckingIn && !effectiveResult && (
          <LoadError
            title={`เช็คอินโต๊ะ ${normalizedCode} ไม่สำเร็จ`}
            isRetrying={isCheckingIn}
            onRetry={submitCheckIn}
          />
        )}

        {/* Success / Already Checked In */}
        {isSuccess && effectiveResult && (
          <section className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-[0_20px_50px_rgba(14,18,30,0.35)]">
            <div className="bg-linear-to-r from-emerald-700 to-teal-700 px-4 py-5 sm:px-6 sm:py-6 text-white">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 ring-1 ring-white/30">
                    <CheckCircle2 aria-hidden="true" className="h-7 w-7" />
                  </div>
                  <div>
                    <span className="inline-flex items-center rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold">
                      {effectiveResult.status === "checked_in"
                        ? "เช็คอินสำเร็จ"
                        : "เช็คอินเรียบร้อยแล้ว"}
                    </span>
                    <h1 className="mt-1.5 text-2xl font-bold sm:text-3xl">
                      โต๊ะ {effectiveResult.scannedTableCode} • ที่นั่งที่{" "}
                      {effectiveResult.mySeatNo}
                    </h1>
                    <p className="mt-1 text-sm text-emerald-50">
                      {user?.name} ({user?.employee_id}) • {user?.department}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1 text-xs font-semibold text-white">
                  <Radio
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 ${isConnected ? "animate-pulse text-emerald-200" : "text-white/60"}`}
                  />
                  {isConnected ? "อัปเดตสด" : "เชื่อมต่อ..."}
                </span>
              </div>

              <div className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-xl bg-black/20 px-4 py-2.5 text-sm font-bold">
                <CalendarClock aria-hidden="true" className="h-4 w-4" />
                <span>
                  เวลาเช็คอิน: {formatThaiDateTime(effectiveResult.checkedInAt)}
                </span>
              </div>
            </div>

            {liveTable && (
              <div className="space-y-5 p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-[#1f2433]">
                      ผังเก้าอี้โต๊ะ {liveTable.code}
                    </h2>
                    <p className="text-xs text-[#667085]">
                      เช็คอินแล้ว {liveTable.checkedInCount} จาก{" "}
                      {liveTable.assignedCount} คน
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#525a6e]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded-sm bg-emerald-500" />
                      เช็คอินแล้ว
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded-sm bg-slate-400" />
                      ยังไม่เช็คอิน
                    </span>
                  </div>
                </div>

                <TableChairVisual
                  table={liveTable}
                  variant="detailed"
                  highlightSeatNo={effectiveResult.mySeatNo ?? null}
                />

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e8ebf4] pt-4">
                  <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap">
                    <Link
                      to="/"
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#323b55] px-4 py-2.5 text-sm font-bold text-white shadow-[0_4px_0_#1c2233] transition hover:bg-[#272f45]"
                    >
                      <Gamepad2 aria-hidden="true" className="h-4 w-4" />
                      <span>ไปหน้าเลือกห้องเกม</span>
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </Link>

                    <Link
                      to="/vote"
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#d6dce8] bg-white px-4 py-2.5 text-sm font-bold text-[#323b55] transition hover:bg-[#f4f6fb]"
                    >
                      <Vote aria-hidden="true" className="h-4 w-4" />
                      <span>ไปหน้าโหวตขวัญใจ</span>
                    </Link>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleSwitchAccount()}
                    className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 text-sm font-semibold text-[#5a6379] sm:w-auto hover:text-[#1f2433]"
                  >
                    <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>เปลี่ยนรหัสพนักงาน</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Wrong Table Guidance */}
        {isWrongTable && effectiveResult && effectiveResult.assignedTable && (
          <section className="overflow-hidden rounded-2xl border border-amber-300 bg-white shadow-[0_20px_50px_rgba(14,18,30,0.35)]">
            <div className="bg-linear-to-r from-amber-700 to-orange-700 px-4 py-5 sm:px-6 sm:py-6 text-white">
              <div className="flex items-start gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
                  <AlertTriangle aria-hidden="true" className="h-7 w-7" />
                </div>
                <div>
                  <span className="inline-flex rounded-full bg-black/20 px-2.5 py-0.5 text-xs font-bold">
                    สแกนไม่ตรงโต๊ะที่นั่ง
                  </span>
                  <h1 className="mt-1.5 text-2xl font-bold">
                    คุณสแกน QR Code โต๊ะ {effectiveResult.scannedTableCode}
                  </h1>
                  <p className="mt-1 text-sm text-amber-50">
                    ระบบยังไม่ได้เช็คอินให้ กรุณาเดินไปสแกน QR Code ที่โต๊ะของคุณ
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-5 p-4 sm:p-6">
              <div className="rounded-2xl border-2 border-[#323b55]/20 bg-[#f4f6fb] p-4 sm:p-5">
                <p className="text-xs font-bold tracking-wide text-[#525a6e] uppercase">
                  ที่นั่งของคุณคือ
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#323b55] font-['Fredoka','Anuphan',system-ui,sans-serif] text-2xl font-bold text-white shadow-md">
                    {effectiveResult.assignedTable.code}
                  </div>
                  <div>
                    <p className="text-xl font-bold text-[#1f2433]">
                      โต๊ะ {effectiveResult.assignedTable.code} • ที่นั่งที่{" "}
                      {effectiveResult.assignedSeatNo}
                    </p>
                    <p className="mt-0.5 inline-flex items-start gap-1.5 text-sm font-semibold text-[#475375]">
                      <Compass aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#323b55]" />
                      <span>
                        {getTableLocationHint(
                          effectiveResult.assignedTable.code,
                        )}
                      </span>
                    </p>
                    {effectiveResult.isAlreadyCheckedIn &&
                      effectiveResult.checkedInAt && (
                        <p className="mt-1 text-xs font-semibold text-emerald-700">
                          (คุณเช็คอินที่โต๊ะ {effectiveResult.assignedTable.code}{" "}
                          ไว้แล้วเมื่อ{" "}
                          {formatThaiDateTime(effectiveResult.checkedInAt)})
                        </p>
                      )}
                  </div>
                </div>
              </div>

              <MiniFloorPlan
                tableCode={effectiveResult.assignedTable.code}
                currentTableCode={effectiveResult.scannedTableCode}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap">
                  <Link
                    to="/seating"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#323b55] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#272f45]"
                  >
                    <MapPin aria-hidden="true" className="h-4 w-4" />
                    <span>ดูรายละเอียดโต๊ะของฉัน</span>
                  </Link>

                  <Link
                    to="/"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#d6dce8] px-4 py-2.5 text-sm font-bold text-[#323b55] hover:bg-[#f4f6fb]"
                  >
                    <span>กลับหน้าหลัก</span>
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={() => void handleSwitchAccount()}
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 text-sm font-semibold text-[#5a6379] sm:w-auto hover:text-[#1f2433]"
                >
                  <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>ไม่ใช่ {user?.employee_id}? เปลี่ยนรหัสพนักงาน</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Invalid Token / Not Found / No Seat */}
        {effectiveResult && !isSuccess && !isWrongTable && (
          <section className="overflow-hidden rounded-2xl border border-red-200 bg-white shadow-[0_20px_50px_rgba(14,18,30,0.35)]">
            <div className="bg-[#1e2436] px-4 py-5 sm:px-6 sm:py-6 text-white">
              <div className="flex items-start gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-500/20 text-red-300">
                  {effectiveResult.status === "no_seat" ? (
                    <UserX aria-hidden="true" className="h-6 w-6" />
                  ) : (
                    <QrCode aria-hidden="true" className="h-6 w-6" />
                  )}
                </div>
                <div>
                  <h1 className="text-xl font-bold sm:text-2xl">
                    {effectiveResult.status === "no_seat"
                      ? "ไม่พบรายชื่อในผังที่นั่งโต๊ะ"
                      : effectiveResult.status === "invalid_token"
                        ? "QR Code ไม่ถูกต้องหรือหมดอายุ"
                        : `ไม่พบข้อมูลโต๊ะ ${effectiveResult.scannedTableCode}`}
                  </h1>
                  <p className="mt-1 text-sm text-white/80">
                    {effectiveResult.message}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6">
              <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap">
                <Link
                  to="/"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#323b55] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#272f45]"
                >
                  <span>ไปหน้าหลัก</span>
                </Link>
                <Link
                  to="/seating"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#d6dce8] px-4 py-2.5 text-sm font-bold text-[#323b55] hover:bg-[#f4f6fb]"
                >
                  <span>ตรวจโต๊ะของฉัน</span>
                </Link>
              </div>

              <button
                type="button"
                onClick={() => void handleSwitchAccount()}
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 text-sm font-semibold text-[#5a6379] sm:w-auto hover:text-[#1f2433]"
              >
                <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
                <span>เปลี่ยนรหัสพนักงาน</span>
              </button>
            </div>
          </section>
        )}
      </div>
    </UserContaniner>
  );
};

export default CheckIn;
