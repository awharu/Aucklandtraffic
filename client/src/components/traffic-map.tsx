import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { Camera, MapPin } from "lucide-react";
import type { Camera as CameraType } from "@shared/schema";

interface TrafficMapProps {
  selectedMotorway: string;
  onCameraSelect: (cameraId: string) => void;
}

export default function TrafficMap({
  selectedMotorway,
  onCameraSelect,
}: TrafficMapProps) {
  const { data: cameras } = useQuery({
    queryKey: ["/api", "cameras", selectedMotorway],
    queryFn: () =>
      selectedMotorway
        ? api.cameras.getByMotorway(selectedMotorway)
        : api.cameras.getAll(),
  });

  const filteredCameras = cameras?.slice(0, 6) || [];

  return (
    <Card className="bg-white rounded-xl material-shadow-lg overflow-hidden">
      <CardHeader className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium flex items-center" data-testid="text-map-title">
            <MapPin className="mr-2 text-primary" />
            Live Traffic Map
          </CardTitle>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-success rounded-full mr-2" />
              <span data-testid="text-legend-open">Open</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-warning rounded-full mr-2" />
              <span data-testid="text-legend-incidents">Incidents</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-error rounded-full mr-2" />
              <span data-testid="text-legend-closed">Closed</span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {/* Map Container */}
        <div className="h-96 bg-gray-100 relative" data-testid="map-container">
          {/* Auckland city center view */}
          <div className="absolute inset-0 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <MapPin className="h-16 w-16 mx-auto mb-2 text-primary" />
              <p className="text-lg font-medium" data-testid="text-map-placeholder-title">
                Interactive Auckland Traffic Map
              </p>
              <p className="text-sm" data-testid="text-map-placeholder-subtitle">
                Real-time motorway status and camera locations
              </p>
            </div>
          </div>

          {/* Camera Markers */}
          {filteredCameras.map((camera: CameraType, index: number) => {
            const positions = [
              { top: "20%", left: "20%" },
              { top: "32%", right: "24%" },
              { bottom: "20%", left: "32%" },
              { top: "45%", right: "30%" },
              { bottom: "35%", left: "50%" },
              { top: "65%", right: "15%" },
            ];

            const position = positions[index] || positions[0];

            return (
              <Button
                key={camera.id}
                variant="ghost"
                size="icon"
                className="absolute w-8 h-8 bg-primary hover:bg-primary-dark rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform text-white"
                style={position}
                onClick={() => onCameraSelect(camera.id)}
                data-testid={`button-camera-marker-${camera.id}`}
              >
                <Camera className="h-4 w-4" />
              </Button>
            );
          })}

          {/* Road Status Lines */}
          <div className="absolute top-16 left-16 w-32 h-1 bg-success rounded" />
          <div className="absolute top-28 right-20 w-24 h-1 bg-warning rounded" />
          <div className="absolute bottom-16 left-28 w-28 h-1 bg-error rounded" />
        </div>
      </CardContent>
    </Card>
  );
}
