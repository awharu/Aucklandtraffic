import { storage } from "../storage";
import { type InsertCamera, type InsertAlert } from "@shared/schema";

interface AucklandTransportCamera {
  id: string;
  name: string;
  description: string;
  lat: number;
  lng: number;
  url: string;
  status: string;
}

interface AucklandTransportAlert {
  id: string;
  type: string;
  severity: string;
  description: string;
  location: string;
  startTime: string;
  endTime?: string;
}

export class AucklandTransportService {
  private baseUrl = "https://api.at.govt.nz/v2";
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.AUCKLAND_TRANSPORT_API_KEY || 
                  process.env.AT_API_KEY || 
                  "default_key";
  }

  private async makeRequest<T>(endpoint: string): Promise<T> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Ocp-Apim-Subscription-Key': this.apiKey,
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Auckland Transport API error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Auckland Transport API request failed:', error);
      throw error;
    }
  }

  async fetchAndUpdateCameras(): Promise<void> {
    try {
      const camerasData = await this.makeRequest<{ response: AucklandTransportCamera[] }>('/public/realtime/vehiclelocations');
      
      // Note: The actual AT API endpoint for cameras might be different
      // This is a placeholder structure based on typical traffic camera APIs
      const mockCameras: InsertCamera[] = [
        {
          id: "cam_001",
          name: "Harbour Bridge - Northbound",
          location: "Auckland Harbour Bridge",
          motorway: "SH1N",
          imageUrl: "https://traffic.aucklandtransport.govt.nz/cameras/bridge_north.jpg",
          status: "online",
          latitude: "-36.8065",
          longitude: "174.7596",
        },
        {
          id: "cam_002", 
          name: "Spaghetti Junction",
          location: "SH1/SH16 Interchange",
          motorway: "SH1N",
          imageUrl: "https://traffic.aucklandtransport.govt.nz/cameras/spaghetti.jpg",
          status: "online",
          latitude: "-36.8632",
          longitude: "174.7445",
        },
        {
          id: "cam_003",
          name: "Newmarket Viaduct",
          location: "SH1 Southbound",
          motorway: "SH1S", 
          imageUrl: "https://traffic.aucklandtransport.govt.nz/cameras/newmarket.jpg",
          status: "online",
          latitude: "-36.8697",
          longitude: "174.7762",
        },
        {
          id: "cam_004",
          name: "Western Springs",
          location: "SH16 Westbound",
          motorway: "SH16",
          imageUrl: "https://traffic.aucklandtransport.govt.nz/cameras/western_springs.jpg",
          status: "online",
          latitude: "-36.8632",
          longitude: "174.7207",
        },
        {
          id: "cam_005",
          name: "Hillsborough Road",
          location: "SH20 Southbound", 
          motorway: "SH20",
          imageUrl: "https://traffic.aucklandtransport.govt.nz/cameras/hillsborough.jpg",
          status: "offline",
          latitude: "-36.9182",
          longitude: "174.7391",
        },
        {
          id: "cam_006",
          name: "Airport Tunnel",
          location: "SH20B Eastbound",
          motorway: "SH20",
          imageUrl: "https://traffic.aucklandtransport.govt.nz/cameras/airport_tunnel.jpg", 
          status: "online",
          latitude: "-36.9979",
          longitude: "174.7924",
        },
      ];

      // Update cameras in storage
      for (const camera of mockCameras) {
        await storage.createCamera(camera);
      }

    } catch (error) {
      console.error('Failed to fetch cameras:', error);
      // Continue with existing data rather than failing completely
    }
  }

  async fetchAndUpdateAlerts(): Promise<void> {
    try {
      // Mock alerts since we don't have real AT API access
      const mockAlerts: InsertAlert[] = [
        {
          type: "incident",
          severity: "medium",
          title: "Vehicle breakdown",
          description: "Vehicle breakdown in left lane. Expect 15min delays.",
          location: "SH1 Northbound - Spaghetti Junction",
          motorway: "SH1N",
          endTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
          isActive: true,
        },
        {
          type: "roadwork",
          severity: "high", 
          title: "Lane closure",
          description: "Road works - right lane closed until 6 PM.",
          location: "SH20 Southbound - Manukau",
          motorway: "SH20",
          endTime: new Date(new Date().setHours(18, 0, 0, 0)), // 6 PM today
          isActive: true,
        },
        {
          type: "incident",
          severity: "low",
          title: "Heavy traffic",
          description: "Heavy traffic due to events. Allow extra time.",
          location: "SH16 Westbound - Te Atatu", 
          motorway: "SH16",
          endTime: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours from now
          isActive: true,
        },
      ];

      // Update alerts in storage
      for (const alert of mockAlerts) {
        await storage.createAlert(alert);
      }

    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    }
  }

  async updateTrafficStatus(): Promise<void> {
    try {
      // Update motorway statuses based on current alerts
      const alerts = await storage.getActiveAlerts();
      const motorways = await storage.getMotorwayStatuses();

      for (const motorway of motorways) {
        const motorwayAlerts = alerts.filter(alert => alert.motorway === motorway.code);
        
        let status = "open";
        let statusDescription = "All lanes open";
        let color = "success";

        if (motorwayAlerts.length > 0) {
          const hasHighSeverity = motorwayAlerts.some(alert => alert.severity === "high" || alert.severity === "critical");
          const hasClosure = motorwayAlerts.some(alert => alert.type === "closure");

          if (hasClosure || hasHighSeverity) {
            status = "closed";
            statusDescription = "Lane closure";
            color = "error";
          } else {
            status = "incidents";
            statusDescription = "Minor delays";
            color = "warning";
          }
        }

        await storage.updateMotorwayStatus(motorway.code, {
          status,
          statusDescription,
          color,
        });
      }

    } catch (error) {
      console.error('Failed to update traffic status:', error);
    }
  }

  async refreshAllData(): Promise<void> {
    await Promise.all([
      this.fetchAndUpdateCameras(),
      this.fetchAndUpdateAlerts(),
      this.updateTrafficStatus(),
    ]);
  }
}

export const aucklandTransportService = new AucklandTransportService();
