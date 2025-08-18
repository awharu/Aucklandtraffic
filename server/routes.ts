import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { aucklandTransportService } from "./services/auckland-transport";
import { setupAuth, isAuthenticated } from "./replitAuth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);
  
  // Initialize database data
  await storage.initializeMotorways();
  
  // Initialize data on startup
  await aucklandTransportService.refreshAllData();

  // Cameras endpoints
  app.get("/api/cameras", async (req, res) => {
    try {
      const { motorway } = req.query;
      
      let cameras;
      if (motorway && typeof motorway === 'string') {
        cameras = await storage.getCamerasByMotorway(motorway);
      } else {
        cameras = await storage.getCameras();
      }
      
      res.json(cameras);
    } catch (error) {
      console.error('Error fetching cameras:', error);
      res.status(500).json({ error: "Failed to fetch cameras" });
    }
  });

  app.get("/api/cameras/:id", async (req, res) => {
    try {
      const camera = await storage.getCamera(req.params.id);
      
      if (!camera) {
        return res.status(404).json({ error: "Camera not found" });
      }
      
      res.json(camera);
    } catch (error) {
      console.error('Error fetching camera:', error);
      res.status(500).json({ error: "Failed to fetch camera" });
    }
  });

  // Alerts endpoints
  app.get("/api/alerts", async (req, res) => {
    try {
      const { motorway } = req.query;
      
      let alerts;
      if (motorway && typeof motorway === 'string') {
        alerts = await storage.getAlertsByMotorway(motorway);
      } else {
        alerts = await storage.getActiveAlerts();
      }
      
      res.json(alerts);
    } catch (error) {
      console.error('Error fetching alerts:', error);
      res.status(500).json({ error: "Failed to fetch alerts" });
    }
  });

  // Motorway status endpoints
  app.get("/api/motorways", async (req, res) => {
    try {
      const motorways = await storage.getMotorwayStatuses();
      res.json(motorways);
    } catch (error) {
      console.error('Error fetching motorway status:', error);
      res.status(500).json({ error: "Failed to fetch motorway status" });
    }
  });

  app.get("/api/motorways/:code", async (req, res) => {
    try {
      const motorway = await storage.getMotorwayStatus(req.params.code);
      
      if (!motorway) {
        return res.status(404).json({ error: "Motorway not found" });
      }
      
      res.json(motorway);
    } catch (error) {
      console.error('Error fetching motorway:', error);
      res.status(500).json({ error: "Failed to fetch motorway" });
    }
  });

  // Data refresh endpoint
  app.post("/api/refresh", async (req, res) => {
    try {
      await aucklandTransportService.refreshAllData();
      res.json({ success: true, message: "Data refreshed successfully" });
    } catch (error) {
      console.error('Error refreshing data:', error);
      res.status(500).json({ error: "Failed to refresh data" });
    }
  });

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User preferences routes
  app.get('/api/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const preferences = await storage.getUserPreferences(userId);
      res.json(preferences || {
        favoriteMotorways: [],
        favoriteCamera: null,
        autoRefresh: true,
        refreshInterval: 30,
        alertNotifications: true,
        theme: "light"
      });
    } catch (error) {
      console.error("Error fetching preferences:", error);
      res.status(500).json({ message: "Failed to fetch preferences" });
    }
  });

  app.post('/api/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const preferences = await storage.upsertUserPreferences(userId, req.body);
      res.json(preferences);
    } catch (error) {
      console.error("Error updating preferences:", error);
      res.status(500).json({ message: "Failed to update preferences" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
