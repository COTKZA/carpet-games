import { DEPARTMENT_SCORES } from "@/utils/adminData";

const Reports = () => {
  return (
    <div className="space-y-6">
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1f1f24] sm:text-[26px]">
            ผลคะแนนและสถิติแผนก
          </h1>
          <p className="mt-0.5 text-xs font-medium text-[#5c5c6b] sm:text-sm">
            เปรียบเทียบคะแนนเฉลี่ยและอัตราความแม่นยำของแต่ละแผนกในรอบเดือนล่าสุด
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#5c5c6b]">
          <span className="text-[#5218c4]">Admin</span>
          <span>/</span>
          <span className="text-[#1f1f24]">ผลคะแนนและสถิติแผนก</span>
        </div>
      </div>

      {/* Department Score Ranking */}
      <section className="rounded-2xl border border-[#e4e0ef] bg-white p-5 shadow-[0_4px_18px_rgba(24,16,52,0.05)] sm:p-6">
        <h2 className="text-base font-bold text-[#1f1f24]">
          อันดับคะแนนเฉลี่ยแยกตามแผนก
        </h2>
        <p className="mt-0.5 text-xs text-[#5c5c6b]">
          สรุปอัตราการเข้าร่วมและคะแนนเฉลี่ยของแต่ละแผนกในรอบเดือนล่าสุด
        </p>

        <div className="mt-5 space-y-4">
          {DEPARTMENT_SCORES.map((dept) => (
            <div key={dept.name} className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-bold text-[#1f1f24]">
                  {dept.name}{" "}
                  <span className="text-xs font-medium text-[#5c5c6b]">
                    ({dept.members} คน)
                  </span>
                </span>
                <span className="font-['Fredoka','Anuphan',system-ui,sans-serif] font-bold text-[#46178f] tabular-nums">
                  เฉลี่ย {dept.avgScore.toLocaleString()} คะแนน • แม่นยำ{" "}
                  {dept.rate}%
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#efeaf8]">
                <div
                  style={{ width: `${dept.rate}%` }}
                  className="h-full rounded-full bg-[#5218c4]"
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Reports;
