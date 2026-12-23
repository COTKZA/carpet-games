import { api } from "@/lib/api";
import type { RoomJoinQr } from "@/types/admin";
import type {
  LeaderboardResponse,
  RoomDetailResponse,
  RoomResultResponse,
  UserGameRoom,
} from "@/types/users";
import { useQuery } from "@tanstack/react-query";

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

export const getUserRoomLeaderboard = async (
  code: string,
): Promise<LeaderboardResponse> => {
  const res = await api.get<{ data: LeaderboardResponse }>(
    `/users/rooms/${encodeURIComponent(code)}/leaderboard`,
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

export const useUserRoomLeaderboard = (code?: string, enabled = true) => {
  return useQuery({
    queryKey: [...USER_ROOMS_KEY, "leaderboard", code ?? ""],
    queryFn: () => getUserRoomLeaderboard(code!),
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
