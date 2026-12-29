import { io, type Socket } from "socket.io-client";

const API_URL = import.meta.env.VITE_API_URL ?? "";

let gameSocket: Socket | null = null;
let voteSocket: Socket | null = null;
let seatingSocket: Socket | null = null;
let performanceVoteSocket: Socket | null = null;

export function getGameSocket(): Socket {
  if (!gameSocket) {
    gameSocket = io(`${API_URL}/game`, {
      withCredentials: true,
      autoConnect: false,
      transports: ["websocket", "polling"],
    });
  }
  return gameSocket;
}

export function disconnectGameSocket() {
  if (gameSocket) {
    gameSocket.disconnect();
    gameSocket = null;
  }
}

export function getVoteSocket(): Socket {
  if (!voteSocket) {
    voteSocket = io(`${API_URL}/vote`, {
      withCredentials: true,
      autoConnect: false,
      transports: ["websocket", "polling"],
    });
  }
  return voteSocket;
}

export function disconnectVoteSocket() {
  if (voteSocket) {
    voteSocket.disconnect();
    voteSocket = null;
  }
}

export function getSeatingSocket(): Socket {
  if (!seatingSocket) {
    seatingSocket = io(`${API_URL}/seating`, {
      withCredentials: true,
      autoConnect: false,
      transports: ["websocket", "polling"],
    });
  }
  return seatingSocket;
}

export function disconnectSeatingSocket() {
  if (seatingSocket) {
    seatingSocket.disconnect();
    seatingSocket = null;
  }
}

export function getPerformanceVoteSocket(): Socket {
  if (!performanceVoteSocket) {
    performanceVoteSocket = io(`${API_URL}/performance-vote`, {
      withCredentials: true,
      autoConnect: false,
      transports: ["websocket", "polling"],
    });
  }
  return performanceVoteSocket;
}

export function disconnectPerformanceVoteSocket() {
  if (performanceVoteSocket) {
    performanceVoteSocket.disconnect();
    performanceVoteSocket = null;
  }
}
