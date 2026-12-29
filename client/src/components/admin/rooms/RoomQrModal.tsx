import QrLinkModal from "@/components/admin/QrLinkModal";
import { useAdminRoomQr } from "@/services/admin/rooms.service";
import type { AdminRoom } from "@/types/admin";
import { downloadRoomQr } from "@/utils/qrDownload";
import { useState } from "react";

interface RoomQrModalProps {
  room: AdminRoom;
  onClose: () => void;
}

const RoomQrModal = ({ room, onClose }: RoomQrModalProps) => {
  const [baseUrl, setBaseUrl] = useState(window.location.origin);
  const { data: qr, isError, refetch } = useAdminRoomQr(room.id, baseUrl);

  return (
    <QrLinkModal
      title={`QR Code เข้าห้อง ${room.code}`}
      subtitle={room.title}
      qr={qr && { url: qr.joinUrl, qrDataUrl: qr.qrDataUrl }}
      isError={isError}
      baseUrl={baseUrl}
      onRetry={() => void refetch()}
      onBaseUrlChange={setBaseUrl}
      onDownload={async () => {
        if (qr) await downloadRoomQr(qr);
      }}
      onClose={onClose}
    />
  );
};

export default RoomQrModal;
