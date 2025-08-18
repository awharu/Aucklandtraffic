import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Camera, AlertTriangle, Settings } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

interface MobileNavProps {
  activeView: "map" | "cameras" | "alerts";
  onViewChange: (view: "map" | "cameras" | "alerts") => void;
}

export default function MobileNav({ activeView, onViewChange }: MobileNavProps) {
  const { data: alerts } = useQuery({
    queryKey: ["/api", "alerts"],
    queryFn: api.alerts.getAll,
  });

  const alertCount = alerts?.length || 0;

  const navItems = [
    {
      id: "map" as const,
      label: "Map",
      icon: MapPin,
      testId: "button-nav-map",
    },
    {
      id: "cameras" as const,
      label: "Cameras", 
      icon: Camera,
      testId: "button-nav-cameras",
    },
    {
      id: "alerts" as const,
      label: "Alerts",
      icon: AlertTriangle,
      badge: alertCount,
      testId: "button-nav-alerts",
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 material-shadow-lg">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => (
          <Button
            key={item.id}
            variant="ghost"
            className={`flex flex-col items-center py-2 px-4 relative ${
              activeView === item.id ? "text-primary" : "text-gray-600"
            }`}
            onClick={() => onViewChange(item.id)}
            data-testid={item.testId}
          >
            <item.icon className="h-5 w-5" />
            <span className="text-xs mt-1">{item.label}</span>
            {item.badge && item.badge > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                data-testid={`badge-alert-count`}
              >
                {item.badge}
              </Badge>
            )}
          </Button>
        ))}
        <Button
          variant="ghost"
          className="flex flex-col items-center py-2 px-4 text-gray-600"
          data-testid="button-nav-settings"
        >
          <Settings className="h-5 w-5" />
          <span className="text-xs mt-1">Settings</span>
        </Button>
      </div>
    </nav>
  );
}
