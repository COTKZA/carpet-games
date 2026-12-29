import QrLinkModal from "@/components/admin/QrLinkModal";
import { usePerformanceVoteQr } from "@/services/admin/performance-vote.service";
import { downloadPerformanceVoteQr } from "@/utils/qrDownload";
import { useState } from "react";

const PerformanceVoteQrModal = ({ onClose }: { onClose: () => void }) => {
  const [baseUrl, setBaseUrl] = useState(window.location.origin);
  const { data: qr, isError, refetch } = usePerformanceVoteQr(baseUrl);

  return (
    <QrLinkModal
      title="QR Code โหวตการแสดง"
      subtitle="สแกนแล้วโหวตได้เลย ไม่ต้องเข้าสู่ระบบ"
      qr={qr && { url: qr.voteUrl, qrDataUrl: qr.qrDataUrl }}
      isError={isError}
      baseUrl={baseUrl}
      onRetry={() => void refetch()}
      onBaseUrlChange={setBaseUrl}
      onDownload={async () => {
        if (qr) await downloadPerformanceVoteQr(qr.qrDataUrl);
      }}
      onClose={onClose}
    />
  );
};

export default PerformanceVoteQrModal;
