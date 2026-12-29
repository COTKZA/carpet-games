import { api } from "@/lib/api";
import type { RoomJoinQr } from "@/types/admin";
import type {
  LeaderboardResponse,
  LobbyPlayersPage,
  RoomDetailResponse,
  RoomResultResponse,
  UserGameRoom,
} from "@/types/users";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

export const USER_ROOMS_KEY = ["users", "rooms"] as const;

export const getUserRooms = async (): Promise<UserGameRoom[]> => {
  const res = await api.get<{ data: UserGameRoom[] }>("/users/rooms");
  return res.data.data;
};

export const getUserRoomDetail = async (
  code: string,
): Promise<RoomDetailResponse> => {
  const res = await api.get<{ data: RoomDetailResponse }>(
    `/users/rooms/${encodeURIComponent(code)}`,
  );
  return res.data.data;
};

export const getUserRoomPlayers = async (
  code: string,
  beforeId: number,
): Promise<LobbyPlayersPage> => {
  const res = await api.get<{ data: LobbyPlayersPage }>(
    `/users/rooms/${encodeURIComponent(code)}/players`,
    { params: { beforeId } },
  );
  return res.data.data;
};

export const getUserRoomLeaderboard = async (
  code: string,
  offset = 0,
): Promise<LeaderboardResponse> => {
  const res = await api.get<{ data: LeaderboardResponse }>(
    `/users/rooms/${encodeURIComponent(code)}/leaderboard`,
    { params: { offset } },
  );
  return res.data.data;
};

export const getUserRoomResult = async (
  code: string,
): Promise<RoomResultResponse> => {
  const res = await api.get<{ data: RoomResultResponse }>(
    `/users/rooms/${encodeURIComponent(code)}/result`,
  );
  return res.data.data;
};

export const getUserRoomQr = async (
  code: string,
  baseUrl: string,
): Promise<RoomJoinQr> => {
  const res = await api.get<{ data: RoomJoinQr }>(
    `/users/rooms/${encodeURIComponent(code)}/qr`,
    { params: { baseUrl } },
  );
  return res.data.data;
};

export const useUserRooms = () => {
  return useQuery({
    queryKey: USER_ROOMS_KEY,
    queryFn: getUserRooms,
  });
};

export const useUserRoomDetail = (code?: string, enabled = true) => {
  return useQuery({
    queryKey: [...USER_ROOMS_KEY, "detail", code ?? ""],
    queryFn: () => getUserRoomDetail(code!),
    enabled: Boolean(code) && enabled,
  });
};

/** ผู้เล่นที่เข้าห้องก่อน beforeId โหลดเมื่อผู้ใช้กดดูเพิ่มเท่านั้น */
export const useUserRoomOlderPlayers = (
  code: string,
  beforeId: number | null,
) => {
  return useInfiniteQuery({
    queryKey: [...USER_ROOMS_KEY, "players", code, beforeId],
    queryFn: ({ pageParam }) => getUserRoomPlayers(code, pageParam),
    initialPageParam: beforeId ?? 0,
    getNextPageParam: (lastPage) => lastPage.nextBeforeId,
    enabled: beforeId !== null,
  });
};

/** round แยก cache ของแต่ละข้อ เพราะอันดับเปลี่ยนทุกข้อ */
export const useUserRoomLeaderboard = (
  code?: string,
  enabled = true,
  { offset = 0, round = 0 }: { offset?: number; round?: number } = {},
) => {
  return useQuery({
    queryKey: [...USER_ROOMS_KEY, "leaderboard", code ?? "", offset, round],
    queryFn: () => getUserRoomLeaderboard(code!, offset),
    enabled: Boolean(code) && enabled,
  });
};

export const useUserRoomResult = (code?: string, enabled = true) => {
  return useQuery({
    queryKey: [...USER_ROOMS_KEY, "result", code ?? ""],
    queryFn: () => getUserRoomResult(code!),
    enabled: Boolean(code) && enabled,
  });
};

export const useUserRoomQr = (code: string, baseUrl: string) => {
  return useQuery({
    queryKey: ["users", "room-qr", code, baseUrl],
    queryFn: () => getUserRoomQr(code, baseUrl),
    staleTime: Infinity,
  });
};
