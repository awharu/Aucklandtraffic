import { apiRequest } from "./queryClient";
import type { Camera, Alert, MotorwayStatus } from "@shared/schema";

export const api = {
  cameras: {
    getAll: async (): Promise<Camera[]> => {
      const response = await apiRequest("GET", "/api/cameras");
      return response.json();
    },
    getByMotorway: async (motorway: string): Promise<Camera[]> => {
      const response = await apiRequest("GET", `/api/cameras?motorway=${motorway}`);
      return response.json();
    },
    getById: async (id: string): Promise<Camera> => {
      const response = await apiRequest("GET", `/api/cameras/${id}`);
      return response.json();
    },
  },
  alerts: {
    getAll: async (): Promise<Alert[]> => {
      const response = await apiRequest("GET", "/api/alerts");
      return response.json();
    },
    getByMotorway: async (motorway: string): Promise<Alert[]> => {
      const response = await apiRequest("GET", `/api/alerts?motorway=${motorway}`);
      return response.json();
    },
  },
  motorways: {
    getAll: async (): Promise<MotorwayStatus[]> => {
      const response = await apiRequest("GET", "/api/motorways");
      return response.json();
    },
    getById: async (code: string): Promise<MotorwayStatus> => {
      const response = await apiRequest("GET", `/api/motorways/${code}`);
      return response.json();
    },
  },
  refresh: async (): Promise<{ success: boolean; message: string }> => {
    const response = await apiRequest("POST", "/api/refresh");
    return response.json();
  },
};
