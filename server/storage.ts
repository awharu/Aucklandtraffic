import { 
  type Camera, 
  type Alert, 
  type MotorwayStatus, 
  type InsertCamera, 
  type InsertAlert, 
  type InsertMotorwayStatus,
  type User,
  type UpsertUser,
  type UserPreferences,
  type InsertUserPreferences,
  cameras,
  alerts,
  motorwayStatus,
  users,
  userPreferences
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // User preferences
  getUserPreferences(userId: string): Promise<UserPreferences | undefined>;
  upsertUserPreferences(userId: string, prefs: Partial<InsertUserPreferences>): Promise<UserPreferences>;
  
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

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // User preferences
  async getUserPreferences(userId: string): Promise<UserPreferences | undefined> {
    const [prefs] = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, userId));
    return prefs;
  }

  async upsertUserPreferences(userId: string, prefs: Partial<InsertUserPreferences>): Promise<UserPreferences> {
    const existing = await this.getUserPreferences(userId);
    
    if (existing) {
      const [updated] = await db
        .update(userPreferences)
        .set({ ...prefs, updatedAt: new Date() })
        .where(eq(userPreferences.userId, userId))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(userPreferences)
        .values({ ...prefs, userId })
        .returning();
      return created;
    }
  }

  // Cameras
  async getCameras(): Promise<Camera[]> {
    return await db.select().from(cameras);
  }

  async getCamerasByMotorway(motorway: string): Promise<Camera[]> {
    return await db.select().from(cameras).where(eq(cameras.motorway, motorway));
  }

  async getCamera(id: string): Promise<Camera | undefined> {
    const [camera] = await db.select().from(cameras).where(eq(cameras.id, id));
    return camera;
  }

  async createCamera(insertCamera: InsertCamera): Promise<Camera> {
    const [camera] = await db
      .insert(cameras)
      .values({
        ...insertCamera,
        status: insertCamera.status || "online",
        lastUpdated: new Date(),
      })
      .onConflictDoUpdate({
        target: cameras.id,
        set: {
          ...insertCamera,
          status: insertCamera.status || "online",
          lastUpdated: new Date(),
        },
      })
      .returning();
    return camera;
  }

  async updateCameraStatus(id: string, status: string): Promise<void> {
    await db
      .update(cameras)
      .set({ status, lastUpdated: new Date() })
      .where(eq(cameras.id, id));
  }

  // Alerts
  async getActiveAlerts(): Promise<Alert[]> {
    return await db
      .select()
      .from(alerts)
      .where(eq(alerts.isActive, true));
  }

  async getAlertsByMotorway(motorway: string): Promise<Alert[]> {
    return await db
      .select()
      .from(alerts)
      .where(and(eq(alerts.motorway, motorway), eq(alerts.isActive, true)));
  }

  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const [alert] = await db
      .insert(alerts)
      .values({
        ...insertAlert,
        id: randomUUID(),
        startTime: new Date(),
        endTime: insertAlert.endTime || null,
        isActive: insertAlert.isActive !== undefined ? insertAlert.isActive : true,
        lastUpdated: new Date(),
      })
      .returning();
    return alert;
  }

  async updateAlert(id: string, updates: Partial<Alert>): Promise<void> {
    await db
      .update(alerts)
      .set({ ...updates, lastUpdated: new Date() })
      .where(eq(alerts.id, id));
  }

  // Motorway Status
  async getMotorwayStatuses(): Promise<MotorwayStatus[]> {
    return await db.select().from(motorwayStatus);
  }

  async getMotorwayStatus(code: string): Promise<MotorwayStatus | undefined> {
    const [status] = await db
      .select()
      .from(motorwayStatus)
      .where(eq(motorwayStatus.code, code));
    return status;
  }

  async updateMotorwayStatus(code: string, updates: Partial<MotorwayStatus>): Promise<void> {
    await db
      .update(motorwayStatus)
      .set({ ...updates, lastUpdated: new Date() })
      .where(eq(motorwayStatus.code, code));
  }
  
  // Initialize default motorway statuses
  async initializeMotorways(): Promise<void> {
    const existingMotorways = await this.getMotorwayStatuses();
    if (existingMotorways.length === 0) {
      const defaultMotorways = [
        {
          id: randomUUID(),
          name: "SH1 North",
          code: "SH1N",
          status: "open",
          statusDescription: "All lanes open",
          color: "success",
        },
        {
          id: randomUUID(),
          name: "SH1 South",
          code: "SH1S",
          status: "incidents",
          statusDescription: "Minor delays",
          color: "warning",
        },
        {
          id: randomUUID(),
          name: "SH16 West",
          code: "SH16",
          status: "open",
          statusDescription: "Free flowing",
          color: "success",
        },
        {
          id: randomUUID(),
          name: "SH20 South",
          code: "SH20",
          status: "closed",
          statusDescription: "Lane closure",
          color: "error",
        },
      ];
      
      for (const motorway of defaultMotorways) {
        await db.insert(motorwayStatus).values(motorway);
      }
    }
  }
}

export const storage = new DatabaseStorage();
