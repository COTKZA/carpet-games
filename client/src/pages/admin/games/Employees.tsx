import Pagination from "@/components/common/Pagination";
import { useAdminEmployees } from "@/services/admin/employees.service";
import type { AdminOutletContext } from "@/types/admin";
import { ShieldCheck, UserCheck } from "lucide-react";
import { useState } from "react";
import { useOutletContext } from "react-router";

const Employees = () => {
  const { searchQuery } = useOutletContext<AdminOutletContext>();
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [prevSearch, setPrevSearch] = useState<string>(searchQuery);

  if (prevSearch !== searchQuery) {
    setPrevSearch(searchQuery);
    setPage(1);
  }

  const { data: response, isLoading, isFetching } = useAdminEmployees({
    search: searchQuery,
    page,
    limit,
  });

  const employees = response?.data ?? [];
  const pagination = response?.pagination ?? {
    total: 0,
    page,
    limit,
    total_page: 0,
  };

  const handleLimitChange = (nextLimit: number) => {
    setLimit(nextLimit);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
            ข้อมูลพนักงานและผู้เล่น
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[#5c5c6b] sm:text-sm">
            รายชื่อพนักงาน สิทธิ์การใช้งาน และสถิติการเข้าร่วมกิจกรรมแต่ละคน
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#525a6e]">
          <span className="text-[#323b55]">Admin</span>
          <span>/</span>
          <span className="text-[#1f2433]">ข้อมูลพนักงานและผู้เล่น</span>
        </div>
      </div>

      {/* Employees Table */}
      <section className="overflow-hidden rounded-2xl border border-[#e2e6f0] bg-white shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e6f0] px-5 py-4">
          <div className="flex items-center gap-2">
            <UserCheck
              aria-hidden="true"
              className="h-5 w-5 text-[#323b55]"
            />
            <h2 className="text-base font-bold text-[#1f2433]">
              รายชื่อพนักงานและประวัติการเข้าร่วม
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#525a6e] tabular-nums">
            ทั้งหมด {pagination.total.toLocaleString()} รายการ • หน้า{" "}
            {pagination.page} / {Math.max(1, pagination.total_page)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-180 text-left text-sm">
            <thead className="border-b border-[#e2e6f0] bg-[#f4f6fb] text-xs font-bold text-[#475375]">
              <tr>
                <th className="px-5 py-3.5">รหัสพนักงาน</th>
                <th className="px-5 py-3.5">ชื่อ - นามสกุล</th>
                <th className="px-5 py-3.5">แผนก</th>
                <th className="px-5 py-3.5">สิทธิ์ในระบบ</th>
                <th className="px-5 py-3.5 text-right">เข้าร่วม</th>
                <th className="px-5 py-3.5 text-right">ความแม่นยำ</th>
                <th className="px-5 py-3.5 text-right">คะแนนสะสม</th>
              </tr>
            </thead>
            <tbody
              className={`divide-y divide-[#eaedf5] transition-opacity ${
                isFetching && !isLoading ? "opacity-60" : "opacity-100"
              }`}
            >
              {isLoading && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-sm font-medium text-[#666675]"
                  >
                    กำลังโหลดข้อมูลพนักงาน...
                  </td>
                </tr>
              )}

              {!isLoading &&
                employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-[#f7f8fc]">
                    <td className="px-5 py-3.5 font-bold text-[#323b55]">
                      {emp.employeeId}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-[#1f2433]">
                      {emp.fullName}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#1f2433]">
                      {emp.department}
                    </td>
                    <td className="px-5 py-3.5">
                      {emp.role === "admin" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#eaedf5] px-2.5 py-1 text-xs font-bold text-[#323b55]">
                          <ShieldCheck
                            aria-hidden="true"
                            className="h-3.5 w-3.5"
                          />
                          ผู้ดูแลระบบ
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                          พนักงาน
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold tabular-nums">
                      {emp.gamesPlayed} เกม
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-emerald-700 tabular-nums">
                      {emp.avgAccuracy}%
                    </td>
                    <td className="px-5 py-3.5 text-right font-['Fredoka','Anuphan',system-ui,sans-serif] text-base font-bold text-[#1f1f24] tabular-nums">
                      {emp.totalScore.toLocaleString()}
                    </td>
                  </tr>
                ))}

              {!isLoading && employees.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-sm font-medium text-[#666675]"
                  >
                    ไม่พบข้อมูลพนักงานที่ตรงกับคำค้นหา
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          pagination={pagination}
          onPageChange={setPage}
          onLimitChange={handleLimitChange}
          isLoading={isFetching}
        />
      </section>
    </div>
  );
};

export default Employees;
