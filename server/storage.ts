import { type Camera, type Alert, type MotorwayStatus, type InsertCamera, type InsertAlert, type InsertMotorwayStatus } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Cameras
  getCameras(): Promise<Camera[]>;
  getCamerasByMotorway(motorway: string): Promise<Camera[]>;
  getCamera(id: string): Promise<Camera | undefined>;
  createCamera(camera: InsertCamera): Promise<Camera>;
  updateCameraStatus(id: string, status: string): Promise<void>;
  
  // Alerts
  getActiveAlerts(): Promise<Alert[]>;
  getAlertsByMotorway(motorway: string): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  updateAlert(id: string, updates: Partial<Alert>): Promise<void>;
  
  // Motorway Status
  getMotorwayStatuses(): Promise<MotorwayStatus[]>;
  getMotorwayStatus(code: string): Promise<MotorwayStatus | undefined>;
  updateMotorwayStatus(code: string, updates: Partial<MotorwayStatus>): Promise<void>;
}

export class MemStorage implements IStorage {
  private cameras: Map<string, Camera>;
  private alerts: Map<string, Alert>;
  private motorwayStatuses: Map<string, MotorwayStatus>;

  constructor() {
    this.cameras = new Map();
    this.alerts = new Map();
    this.motorwayStatuses = new Map();
    this.initializeData();
  }

  private initializeData() {
    // Initialize with Auckland motorways
    const defaultMotorways: MotorwayStatus[] = [
      {
        id: randomUUID(),
        name: "SH1 North",
        code: "SH1N",
        status: "open",
        statusDescription: "All lanes open",
        color: "success",
        lastUpdated: new Date(),
      },
      {
        id: randomUUID(),
        name: "SH1 South",
        code: "SH1S",
        status: "incidents",
        statusDescription: "Minor delays",
        color: "warning",
        lastUpdated: new Date(),
      },
      {
        id: randomUUID(),
        name: "SH16 West",
        code: "SH16",
        status: "open",
        statusDescription: "Free flowing",
        color: "success",
        lastUpdated: new Date(),
      },
      {
        id: randomUUID(),
        name: "SH20 South",
        code: "SH20",
        status: "closed",
        statusDescription: "Lane closure",
        color: "error",
        lastUpdated: new Date(),
      },
    ];

    defaultMotorways.forEach(motorway => {
      this.motorwayStatuses.set(motorway.code, motorway);
    });
  }

  async getCameras(): Promise<Camera[]> {
    return Array.from(this.cameras.values());
  }

  async getCamerasByMotorway(motorway: string): Promise<Camera[]> {
    return Array.from(this.cameras.values()).filter(camera => camera.motorway === motorway);
  }

  async getCamera(id: string): Promise<Camera | undefined> {
    return this.cameras.get(id);
  }

  async createCamera(insertCamera: InsertCamera): Promise<Camera> {
    const camera: Camera = {
      ...insertCamera,
      status: insertCamera.status || "online",
      lastUpdated: new Date(),
    };
    this.cameras.set(camera.id, camera);
    return camera;
  }

  async updateCameraStatus(id: string, status: string): Promise<void> {
    const camera = this.cameras.get(id);
    if (camera) {
      camera.status = status;
      camera.lastUpdated = new Date();
      this.cameras.set(id, camera);
    }
  }

  async getActiveAlerts(): Promise<Alert[]> {
    return Array.from(this.alerts.values()).filter(alert => alert.isActive);
  }

  async getAlertsByMotorway(motorway: string): Promise<Alert[]> {
    return Array.from(this.alerts.values()).filter(alert => 
      alert.motorway === motorway && alert.isActive
    );
  }

  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const alert: Alert = {
      ...insertAlert,
      id: randomUUID(),
      startTime: new Date(),
      endTime: insertAlert.endTime || null,
      isActive: insertAlert.isActive !== undefined ? insertAlert.isActive : true,
      lastUpdated: new Date(),
    };
    this.alerts.set(alert.id, alert);
    return alert;
  }

  async updateAlert(id: string, updates: Partial<Alert>): Promise<void> {
    const alert = this.alerts.get(id);
    if (alert) {
      Object.assign(alert, updates, { lastUpdated: new Date() });
      this.alerts.set(id, alert);
    }
  }

  async getMotorwayStatuses(): Promise<MotorwayStatus[]> {
    return Array.from(this.motorwayStatuses.values());
  }

  async getMotorwayStatus(code: string): Promise<MotorwayStatus | undefined> {
    return this.motorwayStatuses.get(code);
  }

  async updateMotorwayStatus(code: string, updates: Partial<MotorwayStatus>): Promise<void> {
    const status = this.motorwayStatuses.get(code);
    if (status) {
      Object.assign(status, updates, { lastUpdated: new Date() });
      this.motorwayStatuses.set(code, status);
    }
  }
}

export const storage = new MemStorage();
