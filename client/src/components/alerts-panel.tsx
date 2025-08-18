import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { AlertTriangle, X, Camera } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Alert, Camera as CameraType } from "@shared/schema";

interface AlertsPanelProps {
  selectedMotorway: string;
  onCameraSelect: (cameraId: string) => void;
}

export default function AlertsPanel({
  selectedMotorway,
  onCameraSelect,
}: AlertsPanelProps) {
  const { data: alerts, isLoading: alertsLoading } = useQuery({
    queryKey: ["/api", "alerts", selectedMotorway],
    queryFn: () =>
      selectedMotorway
        ? api.alerts.getByMotorway(selectedMotorway)
        : api.alerts.getAll(),
  });

  const { data: cameras } = useQuery({
    queryKey: ["/api", "cameras"],
    queryFn: api.cameras.getAll,
  });

  const popularCameras = cameras?.slice(0, 3) || [];

  const getSeverityIcon = (type: string, severity: string) => {
    if (type === "closure" || severity === "high" || severity === "critical") {
      return <X className="text-error" />;
    }
    return <AlertTriangle className="text-warning" />;
  };

  const getSeverityBorder = (type: string, severity: string) => {
    if (type === "closure" || severity === "high" || severity === "critical") {
      return "road-closed";
    }
    return "road-incident";
  };

  const getCameraStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "status-indicator-success";
      case "offline":
        return "status-indicator-error";
      default:
        return "status-indicator-warning";
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Alerts */}
      <Card className="bg-white rounded-xl material-shadow-lg overflow-hidden">
        <CardHeader className="p-4 bg-error text-white">
          <CardTitle className="font-medium flex items-center" data-testid="text-alerts-title">
            <AlertTriangle className="mr-2" />
            Live Alerts
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-3 max-h-80 overflow-y-auto">
          {alertsLoading ? (
            [...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-lg" />
            ))
          ) : alerts?.length === 0 ? (
            <div className="text-center py-4 text-gray-500" data-testid="text-no-alerts">
              No active alerts at this time
            </div>
          ) : (
            alerts?.map((alert: Alert) => (
              <div
                key={alert.id}
                className={`${getSeverityBorder(alert.type, alert.severity)} border border-gray-200 rounded-lg p-3`}
                data-testid={`card-alert-${alert.id}`}
              >
                <div className="flex items-start space-x-3">
                  {getSeverityIcon(alert.type, alert.severity)}
                  <div className="flex-1">
                    <p className="font-medium text-sm" data-testid={`text-alert-location-${alert.id}`}>
                      {alert.location}
                    </p>
                    <p className="text-xs text-gray-600 mt-1" data-testid={`text-alert-description-${alert.id}`}>
                      {alert.description}
                    </p>
                    <p className="text-xs text-gray-500 mt-1" data-testid={`text-alert-time-${alert.id}`}>
                      Updated {formatDistanceToNow(new Date(alert.lastUpdated || new Date()))} ago
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Camera Quick Access */}
      <Card className="bg-white rounded-xl material-shadow-lg overflow-hidden">
        <CardHeader className="p-4 border-b border-gray-200">
          <CardTitle className="font-medium flex items-center" data-testid="text-cameras-title">
            <Camera className="mr-2 text-primary" />
            Quick Camera Access
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-2">
          {popularCameras.map((camera: CameraType) => (
            <Button
              key={camera.id}
              variant="ghost"
              className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors border border-gray-200 justify-start h-auto"
              onClick={() => onCameraSelect(camera.id)}
              data-testid={`button-camera-${camera.id}`}
            >
              <div className="flex items-center justify-between w-full">
                <div>
                  <p className="font-medium text-sm" data-testid={`text-camera-name-${camera.id}`}>
                    {camera.name}
                  </p>
                  <p className="text-xs text-gray-600" data-testid={`text-camera-location-${camera.id}`}>
                    {camera.location}
                  </p>
                </div>
                <div className="flex items-center">
                  <div
                    className={`w-2 h-2 rounded-full mr-2 ${getCameraStatusColor(camera.status)}`}
                    data-testid={`indicator-camera-status-${camera.id}`}
                  />
                  <span className="material-icons text-gray-400">chevron_right</span>
                </div>
              </div>
            </Button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
