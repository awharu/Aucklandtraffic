import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Bell, BellOff, Plus, Trash2, Edit2, Check, X, TestTube } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { RouteAlertPreference, MotorwayStatus } from "@shared/schema";

export default function RouteAlertSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [editingRoute, setEditingRoute] = useState<string | null>(null);
  const [newRoute, setNewRoute] = useState({
    routeName: "",
    motorways: [] as string[],
    severityFilter: ["medium", "high", "critical"],
    enabled: true,
  });

  // Check if push notifications are supported
  useEffect(() => {
    if ("serviceWorker" in navigator && "PushManager" in window) {
      setIsSupported(true);
      checkSubscription();
    }
  }, []);

  // Check current subscription status
  const checkSubscription = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      setIsSubscribed(!!subscription);
    } catch (error) {
      console.error("Error checking subscription:", error);
    }
  };

  // Get VAPID public key
  const { data: vapidKey } = useQuery({
    queryKey: ["/api/push/vapid-key"],
    enabled: isSupported,
  });

  // Get user's route preferences
  const { data: routes = [], isLoading } = useQuery<RouteAlertPreference[]>({
    queryKey: ["/api/route-alerts"],
  });

  // Get available motorways
  const { data: motorways = [] } = useQuery<MotorwayStatus[]>({
    queryKey: ["/api/motorways"],
  });

  // Subscribe to push notifications
  const subscribeMutation = useMutation({
    mutationFn: async () => {
      if (!vapidKey?.publicKey) {
        throw new Error("VAPID key not available");
      }

      const registration = await navigator.serviceWorker.ready;
      
      // Request notification permission
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        throw new Error("Notification permission denied");
      }

      // Subscribe to push notifications
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey.publicKey),
      });

      // Send subscription to server
      const subscriptionData = subscription.toJSON();
      await apiRequest("/api/push/subscribe", {
        method: "POST",
        body: JSON.stringify({
          endpoint: subscriptionData.endpoint,
          p256dh: subscriptionData.keys?.p256dh,
          auth: subscriptionData.keys?.auth,
        }),
      });

      return subscription;
    },
    onSuccess: () => {
      setIsSubscribed(true);
      toast({
        title: "Success",
        description: "Push notifications enabled successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Unsubscribe from push notifications
  const unsubscribeMutation = useMutation({
    mutationFn: async () => {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      
      if (subscription) {
        await subscription.unsubscribe();
        await apiRequest("/api/push/unsubscribe", {
          method: "DELETE",
          body: JSON.stringify({
            endpoint: subscription.endpoint,
          }),
        });
      }
    },
    onSuccess: () => {
      setIsSubscribed(false);
      toast({
        title: "Success",
        description: "Push notifications disabled",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to unsubscribe",
        variant: "destructive",
      });
    },
  });

  // Send test notification
  const testNotificationMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("/api/push/test", {
        method: "POST",
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Test notification sent",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send test notification",
        variant: "destructive",
      });
    },
  });

  // Create route preference
  const createRouteMutation = useMutation({
    mutationFn: async (route: typeof newRoute) => {
      return await apiRequest("/api/route-alerts", {
        method: "POST",
        body: JSON.stringify(route),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/route-alerts"] });
      setNewRoute({
        routeName: "",
        motorways: [],
        severityFilter: ["medium", "high", "critical"],
        enabled: true,
      });
      toast({
        title: "Success",
        description: "Route alert created",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create route alert",
        variant: "destructive",
      });
    },
  });

  // Update route preference
  const updateRouteMutation = useMutation({
    mutationFn: async ({ id, ...data }: Partial<RouteAlertPreference> & { id: string }) => {
      return await apiRequest(`/api/route-alerts/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/route-alerts"] });
      setEditingRoute(null);
      toast({
        title: "Success",
        description: "Route alert updated",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update route alert",
        variant: "destructive",
      });
    },
  });

  // Delete route preference
  const deleteRouteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest(`/api/route-alerts/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/route-alerts"] });
      toast({
        title: "Success",
        description: "Route alert deleted",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete route alert",
        variant: "destructive",
      });
    },
  });

  // Helper function to convert base64 to Uint8Array
  function urlBase64ToUint8Array(base64String: string) {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding)
      .replace(/\-/g, "+")
      .replace(/_/g, "/");

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  if (!isSupported) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Push Notifications</CardTitle>
          <CardDescription>
            Push notifications are not supported in your browser
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Push Notification Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {isSubscribed ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
            Push Notifications
          </CardTitle>
          <CardDescription>
            Receive alerts when there are traffic incidents on your selected routes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="push-enabled">Enable push notifications</Label>
            <Switch
              id="push-enabled"
              checked={isSubscribed}
              onCheckedChange={(checked) => {
                if (checked) {
                  subscribeMutation.mutate();
                } else {
                  unsubscribeMutation.mutate();
                }
              }}
              disabled={subscribeMutation.isPending || unsubscribeMutation.isPending}
              data-testid="switch-push-notifications"
            />
          </div>

          {isSubscribed && (
            <Button
              variant="outline"
              onClick={() => testNotificationMutation.mutate()}
              disabled={testNotificationMutation.isPending}
              className="w-full"
              data-testid="button-test-notification"
            >
              <TestTube className="h-4 w-4 mr-2" />
              Send Test Notification
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Route Alerts */}
      <Card>
        <CardHeader>
          <CardTitle>Route Alerts</CardTitle>
          <CardDescription>
            Configure which routes you want to receive alerts for
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Existing Routes */}
          {routes.map((route) => (
            <div
              key={route.id}
              className="p-4 border rounded-lg space-y-3"
              data-testid={`card-route-${route.id}`}
            >
              {editingRoute === route.id ? (
                <div className="space-y-3">
                  <Input
                    value={route.routeName}
                    onChange={(e) => {
                      const updatedRoutes = routes.map((r) =>
                        r.id === route.id ? { ...r, routeName: e.target.value } : r
                      );
                      queryClient.setQueryData(["/api/route-alerts"], updatedRoutes);
                    }}
                    placeholder="Route name"
                    data-testid={`input-edit-route-name-${route.id}`}
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        updateRouteMutation.mutate({
                          id: route.id,
                          routeName: route.routeName,
                          motorways: route.motorways,
                          severityFilter: route.severityFilter,
                          enabled: route.enabled,
                        });
                      }}
                      data-testid={`button-save-route-${route.id}`}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingRoute(null)}
                      data-testid={`button-cancel-edit-${route.id}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">{route.routeName}</h4>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={route.enabled}
                        onCheckedChange={(enabled) => {
                          updateRouteMutation.mutate({
                            id: route.id,
                            enabled,
                          });
                        }}
                        data-testid={`switch-route-enabled-${route.id}`}
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingRoute(route.id)}
                        data-testid={`button-edit-route-${route.id}`}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteRouteMutation.mutate(route.id)}
                        data-testid={`button-delete-route-${route.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {route.motorways.map((m) => (
                      <Badge key={m} variant="secondary" data-testid={`badge-motorway-${m}`}>
                        {m}
                      </Badge>
                    ))}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Severity: {route.severityFilter?.join(", ")}
                  </div>
                </>
              )}
            </div>
          ))}

          {/* Add New Route */}
          <div className="border-t pt-4 space-y-3">
            <h4 className="font-medium">Add New Route</h4>
            <Input
              value={newRoute.routeName}
              onChange={(e) => setNewRoute({ ...newRoute, routeName: e.target.value })}
              placeholder="Route name (e.g., Morning Commute)"
              data-testid="input-new-route-name"
            />
            <div className="space-y-2">
              <Label>Select motorways</Label>
              <div className="flex flex-wrap gap-2">
                {motorways.map((m) => (
                  <Button
                    key={m.code}
                    size="sm"
                    variant={newRoute.motorways.includes(m.code) ? "default" : "outline"}
                    onClick={() => {
                      const motorways = newRoute.motorways.includes(m.code)
                        ? newRoute.motorways.filter((code) => code !== m.code)
                        : [...newRoute.motorways, m.code];
                      setNewRoute({ ...newRoute, motorways });
                    }}
                    data-testid={`button-select-motorway-${m.code}`}
                  >
                    {m.code}
                  </Button>
                ))}
              </div>
            </div>
            <Button
              onClick={() => {
                if (newRoute.routeName && newRoute.motorways.length > 0) {
                  createRouteMutation.mutate(newRoute);
                }
              }}
              disabled={!newRoute.routeName || newRoute.motorways.length === 0 || createRouteMutation.isPending}
              className="w-full"
              data-testid="button-create-route"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Route Alert
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}