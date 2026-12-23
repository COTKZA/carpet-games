import { useAuth } from "@/contexts/AuthProvider";
import UserContaniner from "@/layouts/users/UserContaniner";
import { useRoomsRealtimeSync } from "@/services/users/game.service";
import { useUserRoomDetail } from "@/services/users/rooms.service";
import type { RoomDetailResponse } from "@/types/users";
import axios from "axios";
import {
  AlertTriangle,
  ArrowLeft,
  DoorClosed,
  Flag,
  Lock,
  RefreshCw,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Link, Navigate, useParams } from "react-router";

interface JoinNotice {
  icon: LucideIcon;
  title: string;
  message: string;
  /** ห้องอาจเปิดให้เข้าได้ภายหลัง หน้านี้จะพาเข้าล็อบบี้ให้เองเมื่อสถานะเปลี่ยน */
  canWait?: boolean;
  resultPath?: string;
}

type JoinDecision = { redirectTo: string } | { notice: JoinNotice };

function resolveJoin(room: RoomDetailResponse, isAdmin: boolean): JoinDecision {
  const lobbyPath = `/lobby/${room.code}`;
  const gamePath = `/game/${room.code}`;
  const hasJoined = room.players.some((player) => player.isCurrentUser);

  switch (room.status) {
    case "finished":
      return {
        notice: {
          icon: Trophy,
          title: "เกมจบไปแล้ว",
          message: "ห้องนี้แข่งขันจบแล้ว ไม่สามารถเข้าร่วมได้",
          resultPath: `/result/${room.code}`,
        },
      };
    case "playing":
      // ผู้เล่นที่อยู่ในห้องก่อนเกมเริ่มสแกนซ้ำเพื่อกลับเข้าเกมได้
      if (isAdmin || hasJoined) return { redirectTo: gamePath };
      return {
        notice: {
          icon: Flag,
          title: "เกมเริ่มไปแล้ว",
          message: "ห้องนี้เริ่มแข่งขันไปแล้ว ไม่สามารถเข้าร่วมกลางคันได้",
        },
      };
    case "upcoming":
      if (isAdmin) return { redirectTo: lobbyPath };
      return {
        notice: {
          icon: DoorClosed,
          title: "ห้องยังไม่เปิดให้เล่นเกม",
          message: "กรุณารอผู้จัดเปิดห้อง",
          canWait: true,
        },
      };
    case "open":
      if (isAdmin || hasJoined) return { redirectTo: lobbyPath };
      if (room.isLocked) {
        return {
          notice: {
            icon: Lock,
            title: "ห้องถูกล็อกอยู่",
            message: "ผู้จัดปิดรับผู้เล่นเพิ่มชั่วคราว",
            canWait: true,
          },
        };
      }
      if (room.maxPlayers !== null && room.playerCount >= room.maxPlayers) {
        return {
          notice: {
            icon: Users,
            title: "ห้องเต็มแล้ว",
            message: `ห้องนี้รับผู้เล่นได้ ${room.maxPlayers} คน`,
            canWait: true,
          },
        };
      }
      return { redirectTo: lobbyPath };
  }
}

const JoinRoom = () => {
  const { code = "" } = useParams<{ code: string }>();
  const { user } = useAuth();
  const normalizedCode = code.trim().toUpperCase();

  useRoomsRealtimeSync();
  const {
    data: room,
    error,
    isFetchedAfterMount,
    isFetching,
    refetch,
  } = useUserRoomDetail(normalizedCode);

  // ข้อมูลที่ค้างในแคชอาจเป็นสถานะเก่า จึงรอผลล่าสุดก่อนตัดสินใจ
  if (!isFetchedAfterMount) {
    return (
      <UserContaniner>
        <div
          role="status"
          className="mx-auto max-w-md rounded-2xl bg-white p-10 text-center shadow-[0_20px_50px_rgba(14,18,30,0.35)]"
        >
          <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-[#323b55] border-t-transparent" />
          <p className="mt-4 text-base font-bold text-[#1f2433]">
            กำลังเข้าห้อง {normalizedCode}...
          </p>
        </div>
      </UserContaniner>
    );
  }

  const isNotFound =
    axios.isAxiosError(error) && error.response?.status === 404;
  const isLoadFailed = !room || Boolean(error);

  const decision: JoinDecision = isLoadFailed
    ? {
        notice: isNotFound
          ? {
              icon: AlertTriangle,
              title: "ไม่พบห้องเล่นเกมนี้",
              message: `ห้อง ${normalizedCode} อาจถูกลบไปแล้ว กรุณาขอ QR Code ใหม่จากผู้จัด`,
            }
          : {
              icon: AlertTriangle,
              title: "ตรวจสอบสถานะห้องไม่สำเร็จ",
              message: "กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่อีกครั้ง",
            },
      }
    : resolveJoin(room, user?.role === "admin");

  if ("redirectTo" in decision) {
    return <Navigate to={decision.redirectTo} replace />;
  }

  const { notice } = decision;
  const Icon = notice.icon;

  return (
    <UserContaniner>
      <section
        role="alert"
        className="mx-auto max-w-md rounded-2xl bg-white p-6 text-center shadow-[0_20px_50px_rgba(14,18,30,0.35)] sm:p-8"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
          <Icon aria-hidden="true" className="h-8 w-8" />
        </div>

        <h1 className="mt-4 text-2xl font-bold text-[#1f2433]">
          {notice.title}
        </h1>
        {!isLoadFailed && (
          <p className="mt-1 text-sm font-bold text-[#475375]">
            {room.title} ({room.code})
          </p>
        )}
        <p className="mt-3 text-sm leading-relaxed text-[#525a6e]">
          {notice.message}
          {notice.canWait && " เปิดหน้านี้ค้างไว้ได้ เมื่อเข้าได้แล้วระบบจะพาเข้าล็อบบี้ให้ทันที"}
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          {isLoadFailed && !isNotFound && (
            <button
              type="button"
              disabled={isFetching}
              onClick={() => void refetch()}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#323b55] text-sm font-bold text-white transition hover:bg-[#272f45] disabled:opacity-60"
            >
              <RefreshCw
                aria-hidden="true"
                className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
              />
              <span>ลองใหม่</span>
            </button>
          )}
          {notice.resultPath && (
            <Link
              to={notice.resultPath}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#323b55] text-sm font-bold text-white transition hover:bg-[#272f45]"
            >
              <Trophy aria-hidden="true" className="h-4 w-4" />
              <span>ดูผลการแข่งขัน</span>
            </Link>
          )}
          <Link
            to="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#d3d9e8] bg-white text-sm font-bold text-[#323b55] transition hover:bg-[#f0f3fa]"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>ไปหน้าเลือกห้อง</span>
          </Link>
        </div>
      </section>
    </UserContaniner>
  );
};

export default JoinRoom;
