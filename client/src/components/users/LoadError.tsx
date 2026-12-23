import { RefreshCw, WifiOff } from "lucide-react";

interface LoadErrorProps {
  title: string;
  isRetrying: boolean;
  onRetry: () => void;
}

const LoadError = ({ title, isRetrying, onRetry }: LoadErrorProps) => (
  <div
    role="alert"
    className="rounded-2xl border border-white/15 bg-[#1e2436]/85 px-5 py-10 text-center"
  >
    <WifiOff aria-hidden="true" className="mx-auto h-10 w-10 text-amber-300" />
    <p className="mt-3 text-base font-bold text-white">{title}</p>
    <p className="mt-1.5 text-sm text-white/80">
      กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่อีกครั้ง
    </p>
    <button
      type="button"
      disabled={isRetrying}
      onClick={onRetry}
      className="mt-5 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-bold text-[#1f2433] transition hover:bg-[#f2f4fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
    >
      <RefreshCw
        aria-hidden="true"
        className={`h-4 w-4 ${isRetrying ? "animate-spin" : ""}`}
      />
      <span>ลองใหม่</span>
    </button>
  </div>
);

export default LoadError;
