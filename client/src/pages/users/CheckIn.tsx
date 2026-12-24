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
  CheckCircle2,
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

const ACTION_BASE =
  "inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-base font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55]";
const PRIMARY_ACTION = `${ACTION_BASE} bg-[#323b55] text-white hover:bg-[#272f45]`;
const SECONDARY_ACTION = `${ACTION_BASE} border border-[#c5ccdc] bg-white text-[#323b55] hover:bg-[#f4f6fb]`;

const SwitchAccountButton = ({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-[#5a6379] hover:text-[#1f2433] focus-visible:outline-2 focus-visible:outline-[#323b55]"
  >
    <LogOut aria-hidden="true" className="h-4 w-4 shrink-0" />
    <span>{label}</span>
  </button>
);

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
          message: "ไม่พบรหัสยืนยันจาก QR Code กรุณาสแกนจากป้าย QR Code บนโต๊ะจริง",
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
      : (effectiveResult?.table ?? null);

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
          <section
            role="status"
            className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-[0_20px_50px_rgba(14,18,30,0.35)]"
          >
            <div className="bg-linear-to-r from-emerald-700 to-teal-700 px-4 py-5 text-white sm:px-6 sm:py-6">
              <p className="flex items-center gap-2 text-base font-bold">
                <CheckCircle2 aria-hidden="true" className="h-6 w-6 shrink-0" />
                {effectiveResult.status === "checked_in"
                  ? "เช็คอินสำเร็จ"
                  : "คุณเช็คอินไว้เรียบร้อยแล้ว"}
              </p>
              <h1 className="mt-2 text-3xl leading-tight font-bold sm:text-4xl">
                โต๊ะ {effectiveResult.scannedTableCode} • ที่นั่ง{" "}
                {effectiveResult.mySeatNo}
              </h1>
              <p className="mt-2 text-sm text-emerald-50">
                {user?.name} ({user?.employee_id})
                <span className="block tabular-nums">
                  เวลาเช็คอิน {formatThaiDateTime(effectiveResult.checkedInAt)}
                </span>
              </p>
            </div>

            {/* What to do next comes before the roster, so it is reachable without scrolling */}
            <div className="grid gap-2.5 p-4 sm:grid-cols-2 sm:p-6">
              <Link to="/" className={PRIMARY_ACTION}>
                <Gamepad2 aria-hidden="true" className="h-4 w-4" />
                <span>ไปหน้าเลือกห้องเกม</span>
              </Link>
              <Link to="/vote" className={SECONDARY_ACTION}>
                <Vote aria-hidden="true" className="h-4 w-4" />
                <span>ไปหน้าโหวตขวัญใจ</span>
              </Link>
            </div>

            {liveTable && (
              <div className="border-t border-[#e8ebf4] p-4 sm:p-6">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-[#1f2433]">
                      เพื่อนร่วมโต๊ะ {liveTable.code}
                    </h2>
                    <p className="text-sm text-[#5a6379]">
                      เช็คอินแล้ว {liveTable.checkedInCount} จาก{" "}
                      {liveTable.assignedCount} คน
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#f0f3fa] px-3 py-1 text-xs font-semibold text-[#475375]">
                    <Radio
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 ${isConnected ? "text-emerald-600 motion-safe:animate-pulse" : "text-[#98a2b3]"}`}
                    />
                    {isConnected ? "อัปเดตสด" : "กำลังเชื่อมต่อ..."}
                  </span>
                </div>

                <TableChairVisual
                  table={liveTable}
                  variant="detailed"
                  highlightSeatNo={effectiveResult.mySeatNo ?? null}
                />
              </div>
            )}

            <div className="border-t border-[#e8ebf4] px-4 py-2 text-center">
              <SwitchAccountButton
                label="เปลี่ยนรหัสพนักงาน"
                onClick={() => void handleSwitchAccount()}
              />
            </div>
          </section>
        )}

        {/* Wrong Table Guidance */}
        {isWrongTable && effectiveResult && effectiveResult.assignedTable && (
          <section
            role="alert"
            className="overflow-hidden rounded-2xl border border-amber-300 bg-white shadow-[0_20px_50px_rgba(14,18,30,0.35)]"
          >
            <div className="flex items-start gap-3 bg-linear-to-r from-amber-700 to-orange-700 px-4 py-4 text-white sm:px-6 sm:py-5">
              <AlertTriangle
                aria-hidden="true"
                className="mt-0.5 h-6 w-6 shrink-0"
              />
              <div>
                <h1 className="text-xl leading-snug font-bold sm:text-2xl">
                  โต๊ะ {effectiveResult.scannedTableCode} ไม่ใช่โต๊ะของคุณ
                </h1>
                <p className="mt-0.5 text-sm text-amber-50">
                  ยังไม่ได้เช็คอิน กรุณาไปสแกน QR Code ที่โต๊ะ{" "}
                  {effectiveResult.assignedTable.code}
                </p>
              </div>
            </div>

            <div className="space-y-4 p-4 sm:space-y-5 sm:p-6">
              <div className="text-center">
                <p className="text-sm font-semibold text-[#5a6379]">
                  ที่นั่งของคุณคือ
                </p>
                <p className="mt-0.5 text-3xl leading-tight font-bold text-[#1f2433]">
                  โต๊ะ {effectiveResult.assignedTable.code} • ที่นั่ง{" "}
                  {effectiveResult.assignedSeatNo}
                </p>
                <p className="mt-1 text-base font-semibold text-[#475375]">
                  {getTableLocationHint(effectiveResult.assignedTable.code)}
                </p>
                {effectiveResult.isAlreadyCheckedIn &&
                  effectiveResult.checkedInAt && (
                    <p className="mt-1 text-sm font-semibold text-emerald-700">
                      คุณเช็คอินที่โต๊ะ {effectiveResult.assignedTable.code} ไว้แล้วเมื่อ{" "}
                      {formatThaiDateTime(effectiveResult.checkedInAt)}
                    </p>
                  )}
              </div>

              <MiniFloorPlan
                tableCode={effectiveResult.assignedTable.code}
                currentTableCode={effectiveResult.scannedTableCode}
              />

              <div className="grid gap-2.5 sm:grid-cols-2">
                <Link to="/seating" className={PRIMARY_ACTION}>
                  <MapPin aria-hidden="true" className="h-4 w-4" />
                  <span>ดูรายละเอียดโต๊ะของฉัน</span>
                </Link>
                <Link to="/" className={SECONDARY_ACTION}>
                  <span>กลับหน้าหลัก</span>
                </Link>
              </div>
            </div>

            <div className="border-t border-[#e8ebf4] px-4 py-2 text-center">
              <SwitchAccountButton
                label={`ไม่ใช่ ${user?.employee_id ?? ""}? เปลี่ยนรหัสพนักงาน`}
                onClick={() => void handleSwitchAccount()}
              />
            </div>
          </section>
        )}

        {/* Invalid Token / Not Found / No Seat */}
        {effectiveResult && !isSuccess && !isWrongTable && (
          <section
            role="alert"
            className="overflow-hidden rounded-2xl border border-red-200 bg-white shadow-[0_20px_50px_rgba(14,18,30,0.35)]"
          >
            <div className="bg-[#1e2436] px-4 py-5 text-white sm:px-6 sm:py-6">
              <div className="flex items-start gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-500/20 text-red-300">
                  {effectiveResult.status === "no_seat" ? (
                    <UserX aria-hidden="true" className="h-6 w-6" />
                  ) : (
                    <QrCode aria-hidden="true" className="h-6 w-6" />
                  )}
                </div>
                <div>
                  <h1 className="text-xl leading-snug font-bold sm:text-2xl">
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

            {effectiveResult.status === "no_seat" ? (
              <div className="p-4 text-center sm:p-6">
                <p className="text-sm text-[#475375]">
                  รหัสที่ใช้อยู่คือ{" "}
                  <strong className="font-bold text-[#1f2433]">
                    {user?.employee_id}
                  </strong>{" "}
                  ถ้าไม่ใช่รหัสของคุณ ให้เปลี่ยนรหัสแล้วลองใหม่
                </p>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => void handleSwitchAccount()}
                    className={PRIMARY_ACTION}
                  >
                    <LogOut aria-hidden="true" className="h-4 w-4" />
                    <span>เปลี่ยนรหัสพนักงาน</span>
                  </button>
                  <Link to="/" className={SECONDARY_ACTION}>
                    <span>ไปหน้าหลัก</span>
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="grid gap-2.5 p-4 sm:grid-cols-2 sm:p-6">
                  <Link to="/seating" className={PRIMARY_ACTION}>
                    <MapPin aria-hidden="true" className="h-4 w-4" />
                    <span>ดูโต๊ะของฉัน</span>
                  </Link>
                  <Link to="/" className={SECONDARY_ACTION}>
                    <span>ไปหน้าหลัก</span>
                  </Link>
                </div>
                <div className="border-t border-[#e8ebf4] px-4 py-2 text-center">
                  <SwitchAccountButton
                    label="เปลี่ยนรหัสพนักงาน"
                    onClick={() => void handleSwitchAccount()}
                  />
                </div>
              </>
            )}
          </section>
        )}
      </div>
    </UserContaniner>
  );
};

export default CheckIn;
