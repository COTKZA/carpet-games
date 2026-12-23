import {
  ChevronDown,
  FileSpreadsheet,
  FileText,
  Loader2,
  Save,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

export type SaveFormat = "pdf" | "excel";

interface SaveTablesMenuProps {
  disabled: boolean;
  /** ข้อความความคืบหน้า มีค่าเมื่อกำลังสร้างไฟล์ */
  progressLabel: string | null;
  onSave: (format: SaveFormat) => void;
}

const FORMATS: {
  id: SaveFormat;
  label: string;
  hint: string;
  icon: LucideIcon;
}[] = [
  {
    id: "pdf",
    label: "PDF",
    hint: "QR Code และรายชื่อ หน้าตาเหมือนตอนพิมพ์",
    icon: FileText,
  },
  {
    id: "excel",
    label: "Excel",
    hint: "ตารางรายชื่อประจำโต๊ะ ไม่มีรูป QR Code",
    icon: FileSpreadsheet,
  },
];

const SaveTablesMenu = ({
  disabled,
  progressLabel,
  onSave,
}: SaveTablesMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isSaving = progressLabel !== null;

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        disabled={disabled || isSaving}
        aria-expanded={isOpen}
        aria-busy={isSaving}
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#c5ccdc] bg-white px-4 py-2.5 text-sm font-bold text-[#323b55] shadow-[0_4px_0_#cfd5e4] transition hover:bg-[#f4f6fb] active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSaving ? (
          <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
        ) : (
          <Save aria-hidden="true" className="h-4 w-4" />
        )}
        <span className="tabular-nums">{progressLabel ?? "บันทึก"}</span>
        {!isSaving && (
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        )}
      </button>

      {isOpen && (
        <div className="absolute left-0 z-20 mt-2 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-[#d6dce8] bg-white p-1.5 shadow-[0_16px_40px_rgba(14,18,30,0.2)] lg:right-0 lg:left-auto">
          {FORMATS.map(({ id, label, hint, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setIsOpen(false);
                onSave(id);
              }}
              className="flex w-full cursor-pointer items-start gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-[#f0f3fa] focus-visible:outline-2 focus-visible:outline-[#323b55]"
            >
              <Icon
                aria-hidden="true"
                className={`mt-0.5 h-5 w-5 shrink-0 ${id === "pdf" ? "text-red-600" : "text-emerald-700"}`}
              />
              <span>
                <span className="block text-sm font-bold text-[#1f2433]">
                  {label}
                </span>
                <span className="block text-xs text-[#525a6e]">{hint}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SaveTablesMenu;
