import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { Camera, Grid3X3, List } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Camera as CameraType } from "@shared/schema";

interface CameraGridProps {
  selectedMotorway: string;
  searchQuery: string;
  onCameraSelect: (cameraId: string) => void;
}

export default function CameraGrid({
  selectedMotorway,
  searchQuery,
  onCameraSelect,
}: CameraGridProps) {
  const [filterMotorway, setFilterMotorway] = useState(selectedMotorway || "all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { data: cameras, isLoading } = useQuery({
    queryKey: ["/api", "cameras", filterMotorway],
    queryFn: () =>
      filterMotorway && filterMotorway !== "all"
        ? api.cameras.getByMotorway(filterMotorway)
        : api.cameras.getAll(),
  });

  const filteredCameras = cameras?.filter((camera: CameraType) => {
    if (!searchQuery) return true;
    return (
      camera.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      camera.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      camera.motorway.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "status-indicator-success";
      case "offline":
        return "status-indicator-error";
      default:
        return "status-indicator-warning";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "online":
        return "LIVE";
      case "offline":
        return "OFFLINE";
      default:
        return "MAINTENANCE";
    }
  };

  if (isLoading) {
    return (
      <Card className="bg-white rounded-xl material-shadow-lg overflow-hidden">
        <CardHeader className="p-4 border-b border-gray-200">
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="aspect-video rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white rounded-xl material-shadow-lg overflow-hidden">
      <CardHeader className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium flex items-center" data-testid="text-cameras-grid-title">
            <Camera className="mr-2 text-primary" />
            Traffic Cameras
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Select
              value={filterMotorway}
              onValueChange={setFilterMotorway}
              data-testid="select-motorway-filter"
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Motorways" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Motorways</SelectItem>
                <SelectItem value="SH1N">SH1 - Northern</SelectItem>
                <SelectItem value="SH1S">SH1 - Southern</SelectItem>
                <SelectItem value="SH16">SH16 - Northwestern</SelectItem>
                <SelectItem value="SH20">SH20 - Southwestern</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
              className="flex items-center space-x-1"
              data-testid="button-toggle-view"
            >
              {viewMode === "grid" ? <List className="h-4 w-4" /> : <Grid3X3 className="h-4 w-4" />}
              <span>{viewMode === "grid" ? "List" : "Grid"}</span>
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4">
        {filteredCameras?.length === 0 ? (
          <div className="text-center py-8 text-gray-500" data-testid="text-no-cameras">
            No cameras found matching your criteria
          </div>
        ) : (
          <div className={viewMode === "grid" ? "grid md:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-4"}>
            {filteredCameras?.map((camera: CameraType) => (
              <div
                key={camera.id}
                className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                data-testid={`card-camera-${camera.id}`}
              >
                {/* Camera feed placeholder */}
                <div className="aspect-video bg-gray-900 relative overflow-hidden">
                  {camera.imageUrl ? (
                    <img
                      src={camera.imageUrl}
                      alt={`Traffic camera: ${camera.name}`}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const fallback = target.nextElementSibling;
                        if (fallback) {
                          fallback.classList.remove('hidden');
                        }
                      }}
                      data-testid={`image-camera-feed-${camera.id}`}
                    />
                  ) : null}
                  <div className={`absolute inset-0 flex items-center justify-center text-white ${camera.imageUrl ? 'hidden' : ''}`}>
                    <div className="text-center">
                      <Camera className="h-12 w-12 mx-auto mb-2" />
                      <p className="text-sm" data-testid={`text-camera-feed-${camera.id}`}>Camera Feed Unavailable</p>
                    </div>
                  </div>
                  {/* Status indicator */}
                  <div className="absolute top-2 right-2 flex items-center space-x-1 bg-black/50 text-white text-xs px-2 py-1 rounded">
                    <div
                      className={`w-2 h-2 rounded-full ${getStatusColor(camera.status)}`}
                      data-testid={`indicator-camera-feed-status-${camera.id}`}
                    />
                    <span data-testid={`text-camera-feed-status-${camera.id}`}>
                      {getStatusText(camera.status)}
                    </span>
                  </div>
                </div>

                <div className="p-3">
                  <h4 className="font-medium text-sm mb-1" data-testid={`text-camera-title-${camera.id}`}>
                    {camera.name}
                  </h4>
                  <p className="text-xs text-gray-600 mb-2" data-testid={`text-camera-motorway-${camera.id}`}>
                    {camera.location}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500" data-testid={`text-camera-updated-${camera.id}`}>
                      Updated {formatDistanceToNow(new Date(camera.lastUpdated || new Date()))} ago
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-primary hover:text-primary-dark text-sm font-medium h-auto p-0"
                      onClick={() => onCameraSelect(camera.id)}
                      disabled={camera.status === "offline"}
                      data-testid={`button-view-camera-${camera.id}`}
                    >
                      {camera.status === "offline" ? "Unavailable" : "View Full"}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredCameras && filteredCameras.length > 0 && (
          <div className="mt-6 text-center">
            <Button
              className="bg-primary hover:bg-primary-dark text-white px-6 py-2"
              data-testid="button-load-more"
            >
              Load More Cameras
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
