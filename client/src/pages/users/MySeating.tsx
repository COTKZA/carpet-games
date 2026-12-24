import LoadError from "@/components/users/LoadError";
import MiniFloorPlan from "@/components/users/seating/MiniFloorPlan";
import { TableChairVisual } from "@/components/users/seating/TableChairVisual";
import {
  getTableLocationHint,
  isPlannedTable,
} from "@/config/seating/floorPlan";
import { useAuth } from "@/contexts/AuthProvider";
import UserContaniner from "@/layouts/users/UserContaniner";
import {
  useMySeating,
  useTableRealtimeSync,
} from "@/services/users/seating.service";
import { formatThaiDateTime } from "@/utils/seatingHelpers";
import {
  Armchair,
  CalendarClock,
  CheckCircle2,
  Clock,
  Compass,
  QrCode,
  Radio,
} from "lucide-react";

const MySeating = () => {
  const { user } = useAuth();
  const { data, isLoading, isError, isFetching, refetch } = useMySeating();
  const { isConnected } = useTableRealtimeSync(data?.table?.code);

  return (
    <UserContaniner>
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d4c5a3]/35 bg-[#a89772]/20 px-3 py-1 text-xs font-bold text-[#f3e6c8]">
              <Armchair aria-hidden="true" className="h-3.5 w-3.5" />
              <span>ข้อมูลที่นั่งโต๊ะของคุณ</span>
            </div>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white drop-shadow-[0_2px_0_rgba(14,18,30,0.38)] sm:text-4xl">
              โต๊ะของฉัน
            </h1>
            <p className="mt-1 text-sm text-white/85">
              ตรวจสอบหมายเลขโต๊ะ สถานะการเช็คอิน และเพื่อนร่วมโต๊ะแบบเรียลไทม์
            </p>
          </div>

          {data?.table && (
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-[#1e2436]/80 px-3.5 py-2 text-xs font-semibold text-white/85">
              <Radio
                aria-hidden="true"
                className={`h-3.5 w-3.5 ${isConnected ? "animate-pulse text-emerald-400" : "text-white/40"}`}
              />
              <span>{isConnected ? "อัปเดตเรียลไทม์" : "กำลังเชื่อมต่อ..."}</span>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="rounded-2xl border border-white/15 bg-[#1e2436]/75 px-5 py-12 text-center text-sm font-semibold text-white/85">
            กำลังโหลดข้อมูลที่นั่งของคุณ...
          </div>
        ) : isError && !data ? (
          <LoadError
            title="โหลดข้อมูลที่นั่งไม่สำเร็จ"
            isRetrying={isFetching}
            onRetry={() => void refetch()}
          />
        ) : !data?.hasSeat || !data.table ? (
          <div className="rounded-2xl border border-white/15 bg-white px-5 py-10 text-center shadow-[0_16px_40px_rgba(14,18,30,0.35)]">
            <Armchair
              aria-hidden="true"
              className="mx-auto h-11 w-11 text-[#98a2b3]"
            />
            <h2 className="mt-3 text-lg font-bold text-[#1f2433]">
              ยังไม่มีข้อมูลโต๊ะที่นั่งสำหรับรหัส {user?.employee_id}
            </h2>
            <p className="mt-1 text-sm text-[#667085]">
              หากคุณมีรายชื่อเข้าร่วมงาน กรุณาติดต่อฝ่ายบุคคลหรือจุดลงทะเบียนเพื่อจัดสรรโต๊ะให้ครับ
            </p>
          </div>
        ) : (
          <section className="overflow-hidden rounded-2xl bg-white shadow-[0_20px_50px_rgba(14,18,30,0.35)]">
            {/* Top summary banner */}
            <div
              className={`px-4 py-5 text-white sm:px-6 sm:py-6 ${data.isCheckedIn
                  ? "bg-linear-to-r from-emerald-700 to-teal-700"
                  : "bg-linear-to-r from-[#323b55] to-[#1e2436]"
                }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    {data.isCheckedIn ? (
                      <>
                        <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>เช็คอินเข้าโต๊ะเรียบร้อยแล้ว</span>
                      </>
                    ) : (
                      <>
                        <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>ยังไม่ได้เช็คอิน</span>
                      </>
                    )}
                  </div>

                  <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                    โต๊ะ {data.table.code} • ที่นั่งที่ {data.mySeatNo}
                  </h2>
                  <p className="mt-1 inline-flex items-start gap-1.5 text-sm text-white/90">
                    <Compass aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      {getTableLocationHint(data.table.code)}
                    </span>
                  </p>
                </div>

                <div className="w-full rounded-xl bg-black/20 px-4 py-3 text-left text-sm sm:w-auto sm:text-right">
                  {data.isCheckedIn ? (
                    <>
                      <p className="inline-flex items-center gap-1 font-semibold text-emerald-100">
                        <CalendarClock aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>เวลาเช็คอินของคุณ</span>
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-white tabular-nums">
                        {formatThaiDateTime(data.checkedInAt)}
                      </p>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 text-amber-100">
                      <QrCode aria-hidden="true" className="h-5 w-5 shrink-0" />
                      <span className="font-semibold">
                        กรุณาสแกน QR Code ที่ตั้งบนโต๊ะ {data.table.code} เพื่อเช็คอิน
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {isPlannedTable(data.table.code) && (
              <div className="border-b border-[#e8ebf4] p-4 sm:p-6">
                <h3 className="mb-3 text-base font-bold text-[#1f2433]">
                  โต๊ะของคุณอยู่ตรงนี้
                </h3>
                <MiniFloorPlan tableCode={data.table.code} />
              </div>
            )}

            {/* Table chair visual + roster */}
            <div className="space-y-5 p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-[#1f2433]">
                    รายชื่อเพื่อนร่วมโต๊ะ {data.table.code}
                  </h3>
                  <p className="text-xs text-[#667085]">
                    เช็คอินแล้ว {data.table.checkedInCount} /{" "}
                    {data.table.assignedCount} คน
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#525a6e]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-sm bg-emerald-500" />
                    เช็คอินแล้ว (สีเขียว)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-sm bg-slate-400" />
                    ยังไม่เช็คอิน (สีเทา)
                  </span>
                </div>
              </div>

              <TableChairVisual
                table={data.table}
                variant="detailed"
                highlightSeatNo={data.mySeatNo}
              />
            </div>
          </section>
        )}
      </div>
    </UserContaniner>
  );
};

export default MySeating;
