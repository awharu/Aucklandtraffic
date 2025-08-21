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
  type PushSubscription,
  type InsertPushSubscription,
  type RouteAlertPreference,
  type InsertRouteAlertPreference,
  type NotificationHistory,
  type InsertNotificationHistory,
  cameras,
  alerts,
  motorwayStatus,
  users,
  userPreferences,
  pushSubscriptions,
  routeAlertPreferences,
  notificationHistory
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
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
  
  // Push Subscriptions
  savePushSubscription(userId: string, subscription: InsertPushSubscription): Promise<PushSubscription>;
  getUserPushSubscriptions(userId: string): Promise<PushSubscription[]>;
  deletePushSubscription(endpoint: string): Promise<void>;
  updatePushSubscriptionLastUsed(id: string): Promise<void>;
  
  // Route Alert Preferences
  getUserRoutePreferences(userId: string): Promise<RouteAlertPreference[]>;
  getRoutePreference(id: string): Promise<RouteAlertPreference | undefined>;
  createRoutePreference(preference: InsertRouteAlertPreference): Promise<RouteAlertPreference>;
  updateRoutePreference(id: string, updates: Partial<RouteAlertPreference>): Promise<RouteAlertPreference>;
  deleteRoutePreference(id: string): Promise<void>;
  
  // Notification History
  saveNotification(notification: InsertNotificationHistory): Promise<NotificationHistory>;
  getUserNotificationHistory(userId: string, limit?: number): Promise<NotificationHistory[]>;
  markNotificationClicked(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users);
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
      .where(eq(alerts.isActive, true))
      .orderBy(desc(alerts.startTime));
  }

  async getAlertsByMotorway(motorway: string): Promise<Alert[]> {
    return await db
      .select()
      .from(alerts)
      .where(and(eq(alerts.motorway, motorway), eq(alerts.isActive, true)))
      .orderBy(desc(alerts.startTime));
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
  
  // Push Subscriptions
  async savePushSubscription(userId: string, subscription: InsertPushSubscription): Promise<PushSubscription> {
    const [sub] = await db
      .insert(pushSubscriptions)
      .values({ ...subscription, userId })
      .onConflictDoUpdate({
        target: pushSubscriptions.endpoint,
        set: {
          p256dh: subscription.p256dh,
          auth: subscription.auth,
          lastUsed: new Date(),
        },
      })
      .returning();
    return sub;
  }

  async getUserPushSubscriptions(userId: string): Promise<PushSubscription[]> {
    return await db
      .select()
      .from(pushSubscriptions)
      .where(eq(pushSubscriptions.userId, userId));
  }

  async deletePushSubscription(endpoint: string): Promise<void> {
    await db
      .delete(pushSubscriptions)
      .where(eq(pushSubscriptions.endpoint, endpoint));
  }

  async updatePushSubscriptionLastUsed(id: string): Promise<void> {
    await db
      .update(pushSubscriptions)
      .set({ lastUsed: new Date() })
      .where(eq(pushSubscriptions.id, id));
  }

  // Route Alert Preferences
  async getUserRoutePreferences(userId: string): Promise<RouteAlertPreference[]> {
    return await db
      .select()
      .from(routeAlertPreferences)
      .where(eq(routeAlertPreferences.userId, userId));
  }

  async getRoutePreference(id: string): Promise<RouteAlertPreference | undefined> {
    const [pref] = await db
      .select()
      .from(routeAlertPreferences)
      .where(eq(routeAlertPreferences.id, id));
    return pref;
  }

  async createRoutePreference(preference: InsertRouteAlertPreference): Promise<RouteAlertPreference> {
    const [pref] = await db
      .insert(routeAlertPreferences)
      .values(preference)
      .returning();
    return pref;
  }

  async updateRoutePreference(id: string, updates: Partial<RouteAlertPreference>): Promise<RouteAlertPreference> {
    const [pref] = await db
      .update(routeAlertPreferences)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(routeAlertPreferences.id, id))
      .returning();
    return pref;
  }

  async deleteRoutePreference(id: string): Promise<void> {
    await db
      .delete(routeAlertPreferences)
      .where(eq(routeAlertPreferences.id, id));
  }

  // Notification History
  async saveNotification(notification: InsertNotificationHistory): Promise<NotificationHistory> {
    const [notif] = await db
      .insert(notificationHistory)
      .values(notification)
      .returning();
    return notif;
  }

  async getUserNotificationHistory(userId: string, limit: number = 50): Promise<NotificationHistory[]> {
    return await db
      .select()
      .from(notificationHistory)
      .where(eq(notificationHistory.userId, userId))
      .orderBy(notificationHistory.sentAt)
      .limit(limit);
  }

  async markNotificationClicked(id: string): Promise<void> {
    await db
      .update(notificationHistory)
      .set({ status: "clicked", clickedAt: new Date() })
      .where(eq(notificationHistory.id, id));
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
