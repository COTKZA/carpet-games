import { useAdminDepartmentScores } from "@/services/admin/reports.service";

const Reports = () => {
  const { data: departmentScores = [], isLoading } = useAdminDepartmentScores();

  return (
    <div className="space-y-6">
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
            ผลคะแนนและสถิติแผนก
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[#5c5c6b] sm:text-sm">
            เปรียบเทียบคะแนนเฉลี่ยและอัตราความแม่นยำของแต่ละแผนกจากข้อมูลการแข่งขันจริง
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#525a6e]">
          <span className="text-[#323b55]">Admin</span>
          <span>/</span>
          <span className="text-[#1f2433]">ผลคะแนนและสถิติแผนก</span>
        </div>
      </div>

      {/* Department Score Ranking */}
      <section className="rounded-2xl border border-[#e2e6f0] bg-white p-5 shadow-[0_4px_18px_rgba(14,18,30,0.05)] sm:p-6">
        <h2 className="text-base font-bold text-[#1f2433]">
          อันดับคะแนนเฉลี่ยแยกตามแผนก
        </h2>
        <p className="mt-0.5 text-xs text-[#525a6e]">
          สรุปจำนวนพนักงาน อัตราความแม่นยำ และคะแนนเฉลี่ยต่อรอบของแต่ละแผนก
        </p>

        {isLoading ? (
          <div className="py-10 text-center text-sm font-medium text-[#667085]">
            กำลังโหลดรายงานสถิติแผนก...
          </div>
        ) : departmentScores.length === 0 ? (
          <div className="py-10 text-center text-sm font-medium text-[#667085]">
            ยังไม่มีข้อมูลแผนกในระบบ
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {departmentScores.map((dept) => (
              <div key={dept.id} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-bold text-[#1f2433]">
                    {dept.name}{" "}
                    <span className="text-xs font-medium text-[#525a6e]">
                      ({dept.members} คน • เข้าร่วมแล้ว {dept.activeMembers} คน)
                    </span>
                  </span>
                  <span className="font-['Fredoka','Anuphan',system-ui,sans-serif] font-bold text-[#323b55] tabular-nums">
                    เฉลี่ย {dept.avgScore.toLocaleString()} คะแนน • แม่นยำ{" "}
                    {dept.rate}%
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[#e6eaf3]">
                  <div
                    style={{ width: `${Math.min(100, Math.max(0, dept.rate))}%` }}
                    className="h-full rounded-full bg-[#323b55] transition-all duration-300"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Reports;
