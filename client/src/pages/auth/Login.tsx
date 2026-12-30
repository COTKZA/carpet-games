import cmtLogo from "@/assets/cmt-logo.png";
import { useAuth } from "@/contexts/AuthProvider";
import { usePublicTablePreview } from "@/services/users/seating.service";
import { EMPLOYEE_ID_RULE, sanitizeEmployeeId } from "@/utils/employeeId";
import {
  getSafeRedirectPath,
  parseCheckInRedirect,
} from "@/utils/seatingHelpers";
import { toastError } from "@/utils/toast";
import { useMutation } from "@tanstack/react-query";
import { AlertTriangle, QrCode } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router";

interface LoginForm {
  employee_id: string;
}

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const safeRedirect = getSafeRedirectPath(searchParams.get("redirect"));
  const checkInInfo = parseCheckInRedirect(safeRedirect);
  const { data: preview } = usePublicTablePreview(
    checkInInfo?.tableCode,
    checkInInfo?.token,
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({
    defaultValues: {
      employee_id: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: (data: LoginForm) => login({ employee_id: data.employee_id }),
    onSuccess: () => {
      void navigate(safeRedirect ?? "/", { replace: true });
    },
    onError: (error: unknown) => {
      const message =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as { response?: { data?: { message?: unknown } } })
          .response?.data?.message === "string"
          ? (error as { response: { data: { message: string } } }).response
              .data.message
          : "ไม่สามารถเข้าสู่ระบบได้";
      toastError(message);
    },
  });

  const onSubmit = (data: LoginForm) => {
    loginMutation.mutate({ employee_id: data.employee_id.trim() });
  };

  return (
    <div className="relative flex min-h-dvh w-full flex-col justify-between overflow-hidden bg-[#262d42] font-['Anuphan',system-ui,sans-serif] text-[#1f2433] antialiased selection:bg-[#323b55] selection:text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[#323b55] [clip-path:polygon(0_0,29%_0,53%_100%,0_100%)]" />
        <div className="absolute top-[-22%] right-[-14%] h-[76vw] max-h-210 min-h-105 w-[76vw] max-w-210 min-w-105 rounded-full bg-[#414c6d] shadow-[0_24px_80px_rgba(14,18,30,0.38)]" />
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
          <defs>
            <pattern
              id="carpet-weave"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <g
                fill="none"
                stroke="#a89772"
                strokeOpacity="0.08"
                strokeWidth="1.25"
              >
                <path d="M0 20 L20 0 L40 20 L20 40 Z" />
                <path d="M10 30 L30 10 M10 10 L30 30" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#carpet-weave)" />
        </svg>
      </div>

      {/* Centered official logo & Employee ID card */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-8">
        <div className="mb-6 flex flex-col items-center sm:mb-7">
          <img
            src={cmtLogo}
            alt="The Carpet Maker"
            className="h-20 w-auto max-w-75 object-contain drop-shadow-[0_4px_14px_rgba(10,14,26,0.35)] sm:h-24 sm:max-w-90"
          />
          <span className="mt-2 inline-flex items-center rounded-full border border-[#a89772]/45 bg-[#1e2436]/75 px-3.5 py-1 text-xs font-bold tracking-[0.18em] text-[#d4c5a3] uppercase">
            Carpet Games
          </span>
        </div>

        <section
          aria-label="รหัสพนักงาน"
          className="w-full max-w-90 rounded-xl border border-[#a89772]/45 bg-white p-5 shadow-[0_16px_40px_rgba(14,18,30,0.4)] sm:p-6"
        >
          {checkInInfo && (
            <div
              className={`mb-4 rounded-xl border px-3.5 py-3 text-left ${
                preview && (!preview.exists || !preview.validToken)
                  ? "border-amber-200 bg-amber-50 text-amber-900"
                  : "border-emerald-200 bg-emerald-50/90 text-emerald-950"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {preview && (!preview.exists || !preview.validToken) ? (
                  <AlertTriangle
                    aria-hidden="true"
                    className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
                  />
                ) : (
                  <QrCode
                    aria-hidden="true"
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-bold">
                    {preview && (!preview.exists || !preview.validToken)
                      ? `ลิงก์ QR โต๊ะ ${checkInInfo.tableCode} อาจไม่ถูกต้อง`
                      : `เช็คอินเข้าโต๊ะ ${checkInInfo.tableCode}`}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed opacity-85">
                    {preview && (!preview.exists || !preview.validToken)
                      ? "กรุณาสแกนจากป้าย QR Code บนโต๊ะจริง หรือกรอกรหัสพนักงานเพื่อเข้าสู่ระบบ"
                      : "กรอกรหัสพนักงานเพื่อเข้าสู่ระบบและยืนยันการเช็คอินเข้าโต๊ะอัตโนมัติ"}
                  </p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(onSubmit)(e)}>
            <label
              htmlFor="employee-id"
              className="mb-3 block text-center text-base font-bold text-[#1f2433]"
            >
              รหัสพนักงาน
            </label>

            <input
              id="employee-id"
              type="text"
              inputMode="numeric"
              autoComplete="username"
              {...register("employee_id", {
                required: "กรุณากรอกรหัสพนักงานของคุณ",
                pattern: EMPLOYEE_ID_RULE,
                onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
                  const digits = sanitizeEmployeeId(event.target.value);
                  if (digits !== event.target.value) {
                    setValue("employee_id", digits);
                  }
                },
              })}
              placeholder="กรอกรหัสพนักงาน"
              className="h-12 w-full rounded-lg border-2 border-[#cbd2e1] bg-white px-4 text-center text-base font-bold tracking-wide text-[#1f2433] caret-[#323b55] transition placeholder:font-semibold placeholder:text-[#667085] focus:border-[#323b55] focus:ring-3 focus:ring-[#323b55]/20 focus:outline-none"
            />

            {errors.employee_id && (
              <p className="mt-2 text-center text-sm font-medium text-red-600">
                {errors.employee_id.message}
              </p>
            )}

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="mt-4 flex h-12 w-full cursor-pointer items-center justify-center rounded-lg bg-[#323b55] text-base font-bold text-white shadow-[0_4px_0_#1c2233] transition-all hover:bg-[#272f45] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#323b55] active:translate-y-0.5 active:shadow-[0_2px_0_#1c2233] disabled:opacity-60"
            >
              {loginMutation.isPending
                ? "กำลังเข้าสู่ระบบ..."
                : checkInInfo
                  ? `เข้าสู่ระบบและเช็คอินโต๊ะ ${checkInInfo.tableCode}`
                  : "เข้าร่วม"}
            </button>
          </form>
        </section>
      </main>

      {/* Minimal grounded footer */}
      <footer className="relative z-10 px-4 pt-2 pb-5 text-center text-xs text-white/90 sm:text-sm">
        <p className="font-semibold">ระบบเกมกิจกรรมพนักงาน The Carpet Maker</p>
        <p className="mt-1 text-[#d4c5a3]/90">
          พบปัญหาการใช้งาน? ติดต่อฝ่ายบุคคลหรือทีม IT
        </p>
      </footer>
    </div>
  );
};

export default Login;
