import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { X, Camera } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface CameraModalProps {
  cameraId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function CameraModal({ cameraId, isOpen, onClose }: CameraModalProps) {
  const { data: camera } = useQuery({
    queryKey: ["/api", "cameras", cameraId],
    queryFn: () => (cameraId ? api.cameras.getById(cameraId) : null),
    enabled: !!cameraId,
  });

  if (!camera) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full h-[90vh] p-0 bg-black" data-testid="modal-camera-detail">
        <div className="h-full flex flex-col">
          <div className="flex items-center justify-between p-4 text-white">
            <div>
              <h3 className="font-medium" data-testid="text-modal-camera-name">
                {camera.name}
              </h3>
              <p className="text-sm opacity-75" data-testid="text-modal-camera-location">
                {camera.location}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={onClose}
              data-testid="button-close-modal"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          
          <div className="flex-1 flex items-center justify-center relative">
            {camera.imageUrl ? (
              <img
                src={camera.imageUrl}
                alt={`Traffic camera: ${camera.name}`}
                className="max-w-full max-h-full object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling;
                  if (fallback) {
                    fallback.classList.remove('hidden');
                  }
                }}
                data-testid="image-modal-camera-feed"
              />
            ) : null}
            <div className={`text-white text-center ${camera.imageUrl ? 'hidden' : ''}`}>
              <Camera className="h-24 w-24 mx-auto mb-4" />
              <p className="text-xl mb-2" data-testid="text-modal-camera-feed-title">
                Camera Feed Unavailable
              </p>
              <p className="text-sm opacity-75" data-testid="text-modal-camera-feed-subtitle">
                Unable to load camera image
              </p>
              {camera.status === "offline" && (
                <p className="text-error mt-4" data-testid="text-modal-camera-offline">
                  Camera is currently offline
                </p>
              )}
            </div>
          </div>
          
          <div className="p-4 text-white text-center">
            <p className="text-sm opacity-75" data-testid="text-modal-camera-last-update">
              Last updated: {formatDistanceToNow(new Date(camera.lastUpdated || new Date()))} ago
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
