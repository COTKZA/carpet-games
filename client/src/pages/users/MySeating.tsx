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
import { Armchair, CheckCircle2, Compass, QrCode, Radio } from "lucide-react";

const MySeating = () => {
  const { user } = useAuth();
  const { data, isLoading, isError, isFetching, refetch } = useMySeating();
  const { isConnected } = useTableRealtimeSync(data?.table?.code);

  const isPlanned = isPlannedTable(data?.table?.code ?? "");
  // โต๊ะเล็กวางผังคู่กับรายชื่อบนจอกว้างได้ โต๊ะยาว 18 คนต้องใช้เต็มความกว้าง
  const isSmallTable = (data?.table?.capacity ?? 0) <= 8;

  return (
    <UserContaniner>
      <div
        className={`mx-auto space-y-4 sm:space-y-6 ${isPlanned && isSmallTable ? "max-w-3xl lg:max-w-6xl" : "max-w-3xl"}`}
      >
        {/* Header: one line on phones so the seat itself is the first thing seen */}
        <div className="flex items-center justify-between gap-3 sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-[0_2px_0_rgba(14,18,30,0.38)] sm:text-4xl short:text-2xl">
              โต๊ะของฉัน
            </h1>
            <p className="mt-1 hidden text-sm text-white/85 sm:block short:hidden">
              ตรวจสอบหมายเลขโต๊ะ สถานะการเช็คอิน และเพื่อนร่วมโต๊ะแบบเรียลไทม์
            </p>
          </div>

          {data?.table && (
            <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-[#1e2436]/80 px-3 py-1.5 text-xs font-semibold text-white/85">
              <Radio
                aria-hidden="true"
                className={`h-3.5 w-3.5 ${isConnected ? "text-emerald-400 motion-safe:animate-pulse" : "text-white/40"}`}
              />
              <span>{isConnected ? "อัปเดตสด" : "กำลังเชื่อมต่อ..."}</span>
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
            <p className="mt-1 text-sm text-[#5a6379]">
              หากคุณมีรายชื่อเข้าร่วมงาน กรุณาติดต่อฝ่ายบุคคลหรือจุดลงทะเบียนเพื่อจัดสรรโต๊ะให้ครับ
            </p>
          </div>
        ) : (
          <section className="overflow-hidden rounded-2xl bg-white shadow-[0_20px_50px_rgba(14,18,30,0.35)]">
            {/* Seat summary */}
            <div
              className={`px-4 py-5 text-white sm:px-6 sm:py-6 ${
                data.isCheckedIn
                  ? "bg-linear-to-r from-emerald-700 to-teal-700"
                  : "bg-linear-to-r from-[#323b55] to-[#1e2436]"
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-3xl leading-tight font-bold sm:text-4xl">
                    โต๊ะ {data.table.code} • ที่นั่ง {data.mySeatNo}
                  </h2>
                  <p className="mt-1.5 flex items-start gap-1.5 text-base text-white/90">
                    <Compass
                      aria-hidden="true"
                      className="mt-1 h-4 w-4 shrink-0"
                    />
                    <span>{getTableLocationHint(data.table.code)}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl bg-black/20 px-3.5 py-3 text-sm font-semibold sm:max-w-72">
                  {data.isCheckedIn ? (
                    <>
                      <CheckCircle2
                        aria-hidden="true"
                        className="h-5 w-5 shrink-0"
                      />
                      <p>
                        เช็คอินแล้ว
                        <span className="block font-normal text-white/90 tabular-nums">
                          {formatThaiDateTime(data.checkedInAt)}
                        </span>
                      </p>
                    </>
                  ) : (
                    <>
                      <QrCode
                        aria-hidden="true"
                        className="h-6 w-6 shrink-0 text-amber-200"
                      />
                      <p className="text-amber-100">
                        ยังไม่ได้เช็คอิน
                        <span className="block font-normal text-white/90">
                          สแกน QR Code บนโต๊ะ {data.table.code} เพื่อเช็คอิน
                        </span>
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div
              className={
                isPlanned && isSmallTable ? "lg:grid lg:grid-cols-2" : ""
              }
            >
              {isPlanned && (
                <div
                  className={`border-b border-[#e8ebf4] p-4 sm:p-6 ${isSmallTable ? "lg:border-b-0" : ""}`}
                >
                  <h3 className="mb-3 text-base font-bold text-[#1f2433]">
                    โต๊ะของคุณอยู่ตรงนี้
                  </h3>
                  <MiniFloorPlan tableCode={data.table.code} />
                </div>
              )}

              <div className="p-4 sm:p-6">
                <h3 className="text-base font-bold text-[#1f2433]">
                  เพื่อนร่วมโต๊ะ {data.table.code}
                </h3>
                <p className="mb-3 text-sm text-[#5a6379]">
                  เช็คอินแล้ว {data.table.checkedInCount} จาก{" "}
                  {data.table.assignedCount} คน
                </p>
                <TableChairVisual
                  table={data.table}
                  variant="detailed"
                  highlightSeatNo={data.mySeatNo}
                />
              </div>
            </div>
          </section>
        )}
      </div>
    </UserContaniner>
  );
};

export default MySeating;
