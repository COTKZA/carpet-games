const API_URL = import.meta.env.VITE_API_URL ?? "";

export function getSafeRedirectPath(
  raw: string | null | undefined,
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return null;
  }
  return trimmed;
}

export function parseCheckInRedirect(
  redirectPath: string | null | undefined,
): { tableCode: string; token: string } | null {
  const safe = getSafeRedirectPath(redirectPath);
  if (!safe) return null;
  try {
    const url = new URL(safe, "http://localhost");
    const match = /^\/checkin\/([^/]+)$/i.exec(url.pathname);
    if (!match) return null;
    return {
      tableCode: decodeURIComponent(match[1]).trim().toUpperCase(),
      token: url.searchParams.get("t")?.trim() ?? "",
    };
  } catch {
    return null;
  }
}

export function formatThaiDateTime(iso: string | null | undefined): string {
  if (!iso) return "-";
  try {
    const date = new Date(iso);
    const dateStr = date.toLocaleDateString("th-TH", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const timeStr = date.toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    return `${dateStr} เวลา ${timeStr} น.`;
  } catch {
    return "-";
  }
}

export function formatThaiShortTime(iso: string | null | undefined): string {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return "-";
  }
}

export function formatThaiDate(iso: string | null | undefined): string {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleDateString("th-TH", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return "-";
  }
}

export function buildTableQrDownloadUrl(
  code: string,
  baseUrl?: string,
): string {
  const params = new URLSearchParams();
  if (baseUrl?.trim()) {
    params.set("baseUrl", baseUrl.trim());
  }
  const qs = params.toString();
  return `${API_URL}/api/admin/seating/tables/${encodeURIComponent(code)}/qr${qs ? `?${qs}` : ""}`;
}
