import { io, type Socket } from "socket.io-client";

const API_URL = import.meta.env.VITE_API_URL;

let gameSocket: Socket | null = null;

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
