import { useState } from "react";
import Header from "../components/header";
import MotorwayStatus from "../components/motorway-status";
import TrafficMap from "../components/traffic-map";
import AlertsPanel from "../components/alerts-panel";
import CameraGrid from "../components/camera-grid";
import CameraModal from "../components/camera-modal";
import MobileNav from "../components/mobile-nav";
import { useIsMobile } from "@/hooks/use-mobile";

export default function Home() {
  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);
  const [selectedMotorway, setSelectedMotorway] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [activeView, setActiveView] = useState<"map" | "cameras" | "alerts">("map");
  const isMobile = useIsMobile();

  const handleCameraSelect = (cameraId: string) => {
    setSelectedCamera(cameraId);
  };

  const handleMotorwaySelect = (motorway: string) => {
    setSelectedMotorway(motorway);
  };

  return (
    <div className="min-h-screen bg-background-main">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        showSearch={showSearch}
        onToggleSearch={() => setShowSearch(!showSearch)}
        data-testid="app-header"
      />
      
      <MotorwayStatus
        selectedMotorway={selectedMotorway}
        onMotorwaySelect={handleMotorwaySelect}
        data-testid="motorway-status"
      />

      <div className="container mx-auto px-4 py-4">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Map and content area */}
          <div className="lg:col-span-2">
            {(!isMobile || activeView === "map") && (
              <TrafficMap
                selectedMotorway={selectedMotorway}
                onCameraSelect={handleCameraSelect}
                data-testid="traffic-map"
              />
            )}
            
            {(!isMobile || activeView === "cameras") && (
              <div className={isMobile ? "" : "mt-8"}>
                <CameraGrid
                  selectedMotorway={selectedMotorway}
                  searchQuery={searchQuery}
                  onCameraSelect={handleCameraSelect}
                  data-testid="camera-grid"
                />
              </div>
            )}
          </div>

          {/* Alerts panel */}
          {(!isMobile || activeView === "alerts") && (
            <div className="space-y-6">
              <AlertsPanel
                selectedMotorway={selectedMotorway}
                onCameraSelect={handleCameraSelect}
                data-testid="alerts-panel"
              />
            </div>
          )}
        </div>
      </div>

      {/* Mobile navigation */}
      {isMobile && (
        <MobileNav
          activeView={activeView}
          onViewChange={setActiveView}
          data-testid="mobile-nav"
        />
      )}

      {/* Camera modal */}
      <CameraModal
        cameraId={selectedCamera}
        isOpen={!!selectedCamera}
        onClose={() => setSelectedCamera(null)}
        data-testid="camera-modal"
      />
    </div>
  );
}
