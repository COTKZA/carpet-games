import type { PaginationMeta } from "@/types/admin";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  limitOptions?: number[];
  isLoading?: boolean;
}

function buildPageNumbers(
  currentPage: number,
  totalPages: number,
): (number | "ellipsis")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const pages: (number | "ellipsis")[] = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) {
    pages.push("ellipsis");
  }

  for (let p = left; p <= right; p++) {
    pages.push(p);
  }

  if (right < totalPages - 1) {
    pages.push("ellipsis");
  }

  pages.push(totalPages);
  return pages;
}

const Pagination = ({
  pagination,
  onPageChange,
  onLimitChange,
  limitOptions = [10, 20, 50],
  isLoading = false,
}: PaginationProps) => {
  const { total, page, limit, total_page } = pagination;
  const safeTotalPages = Math.max(1, total_page);
  const rangeStart = total === 0 ? 0 : (page - 1) * limit + 1;
  const rangeEnd = Math.min(page * limit, total);
  const pageNumbers = buildPageNumbers(page, safeTotalPages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e6f0] bg-[#fafbfe] px-5 py-3.5 text-xs sm:text-sm">
      {/* Left: Range summary & page size selector */}
      <div className="flex flex-wrap items-center gap-3 text-[#525a6e]">
        <span className="font-semibold tabular-nums">
          แสดง {rangeStart.toLocaleString()}–{rangeEnd.toLocaleString()} จาก{" "}
          {total.toLocaleString()} รายการ
        </span>

        {onLimitChange && (
          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#525a6e]">
            <span>ต่อหน้า</span>
            <select
              value={limit}
              disabled={isLoading}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              aria-label="จำนวนรายการต่อหน้า"
              className="h-8 cursor-pointer rounded-lg border border-[#d3d9e8] bg-white px-2 text-xs font-bold text-[#1f2433] tabular-nums focus:border-[#323b55] focus:outline-none disabled:opacity-50"
            >
              {limitOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {/* Right: Page navigation buttons */}
      <nav aria-label="เปลี่ยนหน้า" className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1 || isLoading}
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#d3d9e8] bg-white px-2.5 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft aria-hidden="true" className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">ก่อนหน้า</span>
        </button>

        <div className="flex items-center gap-1">
          {pageNumbers.map((item, idx) =>
            item === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                className="flex h-8 w-7 items-center justify-center text-xs font-bold text-[#80889c]"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                disabled={isLoading}
                onClick={() => onPageChange(item)}
                aria-current={item === page ? "page" : undefined}
                className={`flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg px-2 text-xs font-bold tabular-nums transition ${
                  item === page
                    ? "bg-[#323b55] text-white shadow-xs"
                    : "border border-[#e2e6f0] bg-white text-[#475375] hover:bg-[#f0f3fa]"
                } disabled:cursor-not-allowed disabled:opacity-60`}
              >
                {item}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(Math.min(safeTotalPages, page + 1))}
          disabled={page >= safeTotalPages || isLoading}
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#d3d9e8] bg-white px-2.5 text-xs font-bold text-[#323b55] transition hover:bg-[#f0f3fa] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span className="hidden sm:inline">ถัดไป</span>
          <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </nav>
    </div>
  );
};

export default Pagination;
