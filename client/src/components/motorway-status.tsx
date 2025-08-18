import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import type { MotorwayStatus } from "@shared/schema";

interface MotorwayStatusProps {
  selectedMotorway: string;
  onMotorwaySelect: (motorway: string) => void;
}

export default function MotorwayStatusComponent({
  selectedMotorway,
  onMotorwaySelect,
}: MotorwayStatusProps) {
  const { data: motorways, isLoading } = useQuery({
    queryKey: ["/api", "motorways"],
    queryFn: api.motorways.getAll,
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "status-indicator-success";
      case "incidents":
        return "status-indicator-warning";
      case "closed":
        return "status-indicator-error";
      default:
        return "status-indicator-success";
    }
  };

  const getBorderClass = (status: string) => {
    switch (status) {
      case "open":
        return "road-open";
      case "incidents":
        return "road-incident";
      case "closed":
        return "road-closed";
      default:
        return "road-open";
    }
  };

  if (isLoading) {
    return (
      <section className="bg-white material-shadow">
        <div className="container mx-auto px-4 py-4">
          <h2 className="text-lg font-medium mb-3 flex items-center">
            <span className="material-icons mr-2 text-primary">map</span>
            Motorway Status
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-lg" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white material-shadow">
      <div className="container mx-auto px-4 py-4">
        <h2 className="text-lg font-medium mb-3 flex items-center" data-testid="text-motorway-status-title">
          <span className="material-icons mr-2 text-primary">map</span>
          Motorway Status
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {motorways?.map((motorway: MotorwayStatus) => (
            <Card
              key={motorway.id}
              className={`${getBorderClass(motorway.status)} bg-surface rounded-lg p-3 material-shadow cursor-pointer hover:shadow-lg transition-shadow ${
                selectedMotorway === motorway.code ? "ring-2 ring-primary" : ""
              }`}
              onClick={() =>
                onMotorwaySelect(selectedMotorway === motorway.code ? "" : motorway.code)
              }
              data-testid={`card-motorway-${motorway.code}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm" data-testid={`text-motorway-name-${motorway.code}`}>
                  {motorway.name}
                </span>
                <div
                  className={`w-3 h-3 rounded-full ${getStatusColor(motorway.status)}`}
                  data-testid={`indicator-motorway-status-${motorway.code}`}
                />
              </div>
              <p className="text-xs text-gray-600 mt-1" data-testid={`text-motorway-description-${motorway.code}`}>
                {motorway.statusDescription}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
