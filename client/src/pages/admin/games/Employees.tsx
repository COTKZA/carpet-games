import CreateEmployeeModal from "@/components/admin/employees/CreateEmployeeModal";
import DeleteEmployeeModal from "@/components/admin/employees/DeleteEmployeeModal";
import EditEmployeeModal from "@/components/admin/employees/EditEmployeeModal";
import Pagination from "@/components/common/Pagination";
import { useAuth } from "@/contexts/AuthProvider";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  useAdminDepartments,
  useAdminEmployees,
} from "@/services/admin/employees.service";
import type { EmployeeRecord, EmployeeSeatingFilter } from "@/types/admin";
import {
  Armchair,
  Pencil,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

const Employees = () => {
  const { user: currentUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [seatingFilter, setSeatingFilter] =
    useState<EmployeeSeatingFilter>("all");
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] =
    useState<EmployeeRecord | null>(null);
  const [deletingEmployee, setDeletingEmployee] =
    useState<EmployeeRecord | null>(null);

  const { data: departmentOptions = [] } = useAdminDepartments();

  const departmentNames = useMemo(() => {
    const unique = new Set<string>();
    for (const dept of departmentOptions) {
      const name = dept.name.trim();
      if (name && name !== "ไม่ระบุแผนก") {
        unique.add(name);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b, "th"));
  }, [departmentOptions]);

  const { data: response, isLoading, isFetching } = useAdminEmployees({
    search: debouncedSearch,
    department: departmentFilter,
    seating: seatingFilter,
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

  const hasActiveFilter =
    searchQuery.trim() !== "" ||
    departmentFilter !== "all" ||
    seatingFilter !== "all";

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleDepartmentChange = (value: string) => {
    setDepartmentFilter(value);
    setPage(1);
  };

  const handleSeatingChange = (value: EmployeeSeatingFilter) => {
    setSeatingFilter(value);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setDepartmentFilter("all");
    setSeatingFilter("all");
    setPage(1);
  };

  const handleLimitChange = (nextLimit: number) => {
    setLimit(nextLimit);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Primary Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-[#525a6e]">
            <span className="text-[#323b55]">Admin</span>
            <span>/</span>
            <span className="text-[#1f2433]">ข้อมูลพนักงานและผู้เล่น</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
            ข้อมูลพนักงานและผู้เล่น
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[#5c5c6b] sm:text-sm">
            รายชื่อพนักงาน สิทธิ์การใช้งาน และสถิติการเข้าร่วมกิจกรรมแต่ละคน
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#323b55] px-5 text-xs font-bold text-white shadow-[0_3px_0_#1c2233] transition hover:bg-[#272f45] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
        >
          <UserPlus aria-hidden="true" className="h-4 w-4" />
          <span>เพิ่มพนักงาน</span>
        </button>
      </div>

      {/* Employees Table */}
      <section className="overflow-hidden rounded-2xl border border-[#e2e6f0] bg-white shadow-[0_4px_18px_rgba(14,18,30,0.05)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e6f0] px-5 py-4">
          <div className="flex items-center gap-2">
            <UserCheck
              aria-hidden="true"
              className="h-5 w-5 text-[#323b55]"
            />
            <h2 className="text-base font-bold text-[#1f2433]">
              รายชื่อพนักงานและประวัติการเข้าร่วม
            </h2>
          </div>

          <div className="flex w-full flex-wrap items-center justify-end gap-3 sm:w-auto">
            <div className="relative w-full sm:w-64">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-3 my-auto h-4 w-4 text-[#667085]"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="ค้นหารหัสพนักงาน ชื่อ แผนก หรือเลขโต๊ะ..."
                aria-label="ค้นหาข้อมูลพนักงาน"
                className="h-9 w-full rounded-lg border border-[#d6dce8] bg-[#f8f9fc] pr-8 pl-9 text-xs font-medium text-[#1f2433] placeholder:text-[#7c8499] focus:border-[#323b55] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label="ล้างคำค้นหาพนักงาน"
                  className="absolute inset-y-0 right-2 my-auto flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[#667085] hover:bg-[#e8ecf5] hover:text-[#1f2433]"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              value={departmentFilter}
              onChange={(e) => handleDepartmentChange(e.target.value)}
              aria-label="กรองตามแผนก"
              className="h-9 w-full rounded-lg border border-[#d6dce8] bg-[#f8f9fc] px-3 text-xs font-medium text-[#1f2433] focus:border-[#323b55] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20 sm:w-48"
            >
              <option value="all">
                {departmentNames.length > 0
                  ? `ทุกแผนก (${departmentNames.length} แผนก)`
                  : "ทุกแผนก"}
              </option>
              {departmentNames.map((deptName) => (
                <option key={deptName} value={deptName}>
                  {deptName}
                </option>
              ))}
              <option value="ไม่ระบุแผนก">ไม่ระบุแผนก</option>
            </select>

            <select
              value={seatingFilter}
              onChange={(e) =>
                handleSeatingChange(e.target.value as EmployeeSeatingFilter)
              }
              aria-label="กรองตามสถานะโต๊ะ"
              className="h-9 w-full rounded-lg border border-[#d6dce8] bg-[#f8f9fc] px-3 text-xs font-medium text-[#1f2433] focus:border-[#323b55] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55]/20 sm:w-40"
            >
              <option value="all">ทุกสถานะโต๊ะ</option>
              <option value="assigned">มีโต๊ะแล้ว</option>
              <option value="unassigned">ไม่มีโต๊ะ</option>
            </select>

            <span className="text-xs font-semibold text-[#525a6e] tabular-nums">
              ทั้งหมด {pagination.total.toLocaleString()} รายการ • หน้า{" "}
              {pagination.page} / {Math.max(1, pagination.total_page)}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-180 text-left text-sm">
            <thead className="border-b border-[#e2e6f0] bg-[#f4f6fb] text-xs font-bold text-[#475375]">
              <tr>
                <th className="px-5 py-3.5">รหัสพนักงาน</th>
                <th className="px-5 py-3.5">ชื่อ - นามสกุล</th>
                <th className="px-5 py-3.5">แผนก</th>
                <th className="px-5 py-3.5">โต๊ะที่นั่ง</th>
                <th className="px-5 py-3.5">สิทธิ์ในระบบ</th>
                <th className="px-5 py-3.5 text-right">เข้าร่วม</th>
                <th className="px-5 py-3.5 text-right">ความแม่นยำ</th>
                <th className="px-5 py-3.5 text-right">คะแนนสะสม</th>
                <th className="px-5 py-3.5 text-right">จัดการ</th>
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
                    colSpan={9}
                    className="px-5 py-10 text-center text-sm font-medium text-[#666675]"
                  >
                    กำลังโหลดข้อมูลพนักงาน...
                  </td>
                </tr>
              )}

              {!isLoading &&
                employees.map((emp) => {
                  const isSelf = emp.id === currentUser?.id;

                  return (
                    <tr key={emp.id} className="hover:bg-[#f7f8fc]">
                      <td className="px-5 py-3.5 font-bold text-[#323b55]">
                        {emp.employeeId}
                      </td>
                      <td className="px-5 py-3.5 font-bold text-[#1f2433]">
                        <span>{emp.fullName}</span>
                        {isSelf && (
                          <span className="ml-1.5 inline-flex rounded-full bg-[#eaedf5] px-2 py-0.5 text-[11px] font-bold text-[#323b55]">
                            (คุณ)
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-[#1f2433]">
                        {emp.department}
                      </td>
                      <td className="px-5 py-3.5">
                        {emp.tableCode ? (
                          <span
                            title={
                              emp.isCheckedIn
                                ? `โต๊ะ ${emp.tableCode} ที่นั่ง #${emp.seatNo ?? "-"} (เช็คอินแล้ว)`
                                : `โต๊ะ ${emp.tableCode} ที่นั่ง #${emp.seatNo ?? "-"} (ยังไม่เช็คอิน)`
                            }
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                              emp.isCheckedIn
                                ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                                : "bg-[#eef2fb] text-[#323b55] ring-1 ring-[#d6dce8]"
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-2 w-2 rounded-full ${
                                emp.isCheckedIn
                                  ? "bg-emerald-500"
                                  : "bg-slate-400"
                              }`}
                            />
                            <Armchair
                              aria-hidden="true"
                              className="h-3.5 w-3.5 shrink-0"
                            />
                            <span>โต๊ะ {emp.tableCode}</span>
                            {emp.seatNo !== null && (
                              <span className="text-[11px] opacity-75">
                                #{emp.seatNo}
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-dashed border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-500">
                            ไม่มีโต๊ะ
                          </span>
                        )}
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
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingEmployee(emp)}
                            title="แก้ไขข้อมูลพนักงาน"
                            aria-label={`แก้ไขข้อมูล ${emp.fullName}`}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#525a6e] transition hover:bg-[#eef1f8] hover:text-[#323b55]"
                          >
                            <Pencil
                              aria-hidden="true"
                              className="h-3.5 w-3.5"
                            />
                          </button>

                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => setDeletingEmployee(emp)}
                            title={
                              isSelf
                                ? "ไม่สามารถลบบัญชีที่กำลังใช้งานอยู่ได้"
                                : "ลบพนักงาน"
                            }
                            aria-label={
                              isSelf
                                ? "ไม่สามารถลบบัญชีที่กำลังใช้งานอยู่ได้"
                                : `ลบพนักงาน ${emp.fullName}`
                            }
                            className={
                              isSelf
                                ? "flex h-7 w-7 cursor-not-allowed items-center justify-center rounded-lg text-[#7c7c8d] opacity-35 hover:bg-transparent hover:text-[#7c7c8d]"
                                : "flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#7c7c8d] transition hover:bg-red-50 hover:text-red-600"
                            }
                          >
                            <Trash2
                              aria-hidden="true"
                              className="h-3.5 w-3.5"
                            />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

              {!isLoading && employees.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-5 py-10 text-center text-sm font-medium text-[#666675]"
                  >
                    <p>
                      {hasActiveFilter
                        ? "ไม่พบข้อมูลพนักงานที่ตรงกับเงื่อนไขที่เลือก"
                        : "ยังไม่มีข้อมูลพนักงานในระบบ"}
                    </p>
                    {hasActiveFilter && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mt-3 inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#cbd2e1] bg-white px-3.5 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#323b55] focus-visible:ring-offset-2"
                      >
                        ล้างตัวกรอง
                      </button>
                    )}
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

      {isCreateModalOpen && (
        <CreateEmployeeModal onClose={() => setIsCreateModalOpen(false)} />
      )}

      {editingEmployee && (
        <EditEmployeeModal
          employee={editingEmployee}
          isCurrentUser={editingEmployee.id === currentUser?.id}
          onClose={() => setEditingEmployee(null)}
        />
      )}

      {deletingEmployee && (
        <DeleteEmployeeModal
          employee={deletingEmployee}
          onClose={() => setDeletingEmployee(null)}
          onDeleted={() => {
            if (employees.length === 1 && page > 1) {
              setPage((prev) => Math.max(1, prev - 1));
            }
          }}
        />
      )}
    </div>
  );
};

export default Employees;
