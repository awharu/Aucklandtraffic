import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Save, LogOut, User as UserIcon, Bell, Palette, RefreshCw } from "lucide-react";
import { Link } from "wouter";
import RouteAlertSettings from "@/components/route-alert-settings";
import type { UserPreferences, User } from "@shared/schema";

export default function Settings() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const typedUser = user as User | undefined;
  const [preferences, setPreferences] = useState<Partial<UserPreferences>>({
    autoRefresh: true,
    refreshInterval: 30,
    alertNotifications: true,
    theme: "light",
    favoriteMotorways: [],
    favoriteCamera: null,
  });

  // Check authentication
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  // Fetch user preferences
  const { data: savedPreferences } = useQuery({
    queryKey: ["/api/preferences"],
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (savedPreferences) {
      setPreferences(savedPreferences);
    }
  }, [savedPreferences]);

  // Save preferences mutation
  const savePreferencesMutation = useMutation({
    mutationFn: async (prefs: Partial<UserPreferences>) => {
      const response = await fetch("/api/preferences", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(prefs),
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`${response.status}: ${text}`);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/preferences"] });
      toast({
        title: "Settings saved",
        description: "Your preferences have been updated successfully.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    savePreferencesMutation.mutate(preferences);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-3xl font-bold">Settings</h1>
          </div>
          <Button
            variant="outline"
            onClick={() => window.location.href = "/api/logout"}
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>

        {/* User Profile Card */}
        <Card className="mb-6" data-testid="card-profile">
          <CardHeader>
            <div className="flex items-center gap-4">
              <UserIcon className="w-5 h-5 text-muted-foreground" />
              <CardTitle>Profile Information</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Avatar className="w-16 h-16">
                <AvatarImage 
                  src={typedUser?.profileImageUrl || ""} 
                  alt={typedUser?.firstName || "User"} 
                  style={{ objectFit: "cover" }}
                />
                <AvatarFallback>
                  {typedUser?.firstName?.[0] || typedUser?.email?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-lg" data-testid="text-username">
                  {typedUser?.firstName && typedUser?.lastName 
                    ? `${typedUser.firstName} ${typedUser.lastName}`
                    : typedUser?.firstName || "User"}
                </p>
                <p className="text-sm text-muted-foreground" data-testid="text-email">
                  {typedUser?.email || "No email provided"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card className="mb-6" data-testid="card-notifications">
          <CardHeader>
            <div className="flex items-center gap-4">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <div>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Configure alert and update preferences</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="alert-notifications" className="flex flex-col gap-1">
                <span>Traffic Alert Notifications</span>
                <span className="text-sm text-muted-foreground font-normal">
                  Show notifications for traffic incidents and alerts
                </span>
              </Label>
              <Switch
                id="alert-notifications"
                checked={preferences.alertNotifications}
                onCheckedChange={(checked) =>
                  setPreferences({ ...preferences, alertNotifications: checked })
                }
                data-testid="switch-alert-notifications"
              />
            </div>
          </CardContent>
        </Card>

        {/* Display Settings */}
        <Card className="mb-6" data-testid="card-display">
          <CardHeader>
            <div className="flex items-center gap-4">
              <Palette className="w-5 h-5 text-muted-foreground" />
              <div>
                <CardTitle>Display</CardTitle>
                <CardDescription>Customize the appearance</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="theme" className="flex flex-col gap-1">
                <span>Theme</span>
                <span className="text-sm text-muted-foreground font-normal">
                  Choose your preferred color scheme
                </span>
              </Label>
              <Select
                value={preferences.theme}
                onValueChange={(value) =>
                  setPreferences({ ...preferences, theme: value })
                }
              >
                <SelectTrigger className="w-32" data-testid="select-theme">
                  <SelectValue placeholder="Select theme" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Auto-refresh Settings */}
        <Card className="mb-6" data-testid="card-refresh">
          <CardHeader>
            <div className="flex items-center gap-4">
              <RefreshCw className="w-5 h-5 text-muted-foreground" />
              <div>
                <CardTitle>Auto Refresh</CardTitle>
                <CardDescription>Configure automatic data updates</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="auto-refresh" className="flex flex-col gap-1">
                <span>Enable Auto Refresh</span>
                <span className="text-sm text-muted-foreground font-normal">
                  Automatically update traffic data
                </span>
              </Label>
              <Switch
                id="auto-refresh"
                checked={preferences.autoRefresh}
                onCheckedChange={(checked) =>
                  setPreferences({ ...preferences, autoRefresh: checked })
                }
                data-testid="switch-auto-refresh"
              />
            </div>
            {preferences.autoRefresh && (
              <>
                <Separator />
                <div className="flex items-center justify-between">
                  <Label htmlFor="refresh-interval" className="flex flex-col gap-1">
                    <span>Refresh Interval</span>
                    <span className="text-sm text-muted-foreground font-normal">
                      How often to update data
                    </span>
                  </Label>
                  <Select
                    value={String(preferences.refreshInterval)}
                    onValueChange={(value) =>
                      setPreferences({ ...preferences, refreshInterval: parseInt(value) })
                    }
                  >
                    <SelectTrigger className="w-32" data-testid="select-refresh-interval">
                      <SelectValue placeholder="Select interval" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 seconds</SelectItem>
                      <SelectItem value="30">30 seconds</SelectItem>
                      <SelectItem value="60">1 minute</SelectItem>
                      <SelectItem value="120">2 minutes</SelectItem>
                      <SelectItem value="300">5 minutes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Route Alert Settings */}
        <RouteAlertSettings />

        {/* Save Button */}
        <div className="flex justify-end mt-6">
          <Button
            onClick={handleSave}
            disabled={savePreferencesMutation.isPending}
            data-testid="button-save-settings"
          >
            <Save className="w-4 h-4 mr-2" />
            {savePreferencesMutation.isPending ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </div>
    </div>
  );
}