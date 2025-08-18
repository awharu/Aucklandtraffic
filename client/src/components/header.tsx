import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RefreshCw, Search, Settings, LogOut, User } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "wouter";
import type { User as UserType } from "@shared/schema";

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  showSearch: boolean;
  onToggleSearch: () => void;
}

export default function Header({
  searchQuery,
  onSearchChange,
  showSearch,
  onToggleSearch,
}: HeaderProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();
  const typedUser = user as UserType | undefined;

  const refreshMutation = useMutation({
    mutationFn: api.refresh,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api"] });
      toast({
        title: "Data refreshed",
        description: "Traffic data has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Refresh failed",
        description: "Failed to refresh traffic data. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleRefresh = () => {
    refreshMutation.mutate();
  };

  return (
    <header className="bg-primary text-white material-shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-3">
          <div className="flex items-center space-x-3">
            <span className="material-icons text-2xl" data-testid="header-icon">traffic</span>
            <h1 className="text-xl font-medium" data-testid="header-title">Auckland Traffic</h1>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-primary-dark"
              onClick={onToggleSearch}
              data-testid="button-toggle-search"
            >
              <Search className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-primary-dark"
              onClick={handleRefresh}
              disabled={refreshMutation.isPending}
              data-testid="button-refresh"
            >
              <RefreshCw
                className={`h-5 w-5 ${refreshMutation.isPending ? "animate-spin" : ""}`}
              />
            </Button>
            
            {/* User Profile Dropdown */}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-8 w-8 rounded-full"
                    data-testid="button-user-menu"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage 
                        src={typedUser?.profileImageUrl || ""} 
                        alt={typedUser?.firstName || "User"}
                        style={{ objectFit: "cover" }}
                      />
                      <AvatarFallback className="bg-primary-dark">
                        {typedUser?.firstName?.[0] || typedUser?.email?.[0] || "U"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {typedUser?.firstName && typedUser?.lastName 
                          ? `${typedUser.firstName} ${typedUser.lastName}`
                          : typedUser?.firstName || "User"}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {typedUser?.email || "No email"}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <Link href="/settings">
                    <DropdownMenuItem data-testid="menu-item-settings">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Settings</span>
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => window.location.href = "/api/logout"}
                    data-testid="menu-item-logout"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sign Out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-primary-dark"
                onClick={() => window.location.href = "/api/login"}
                data-testid="button-login"
              >
                <User className="h-5 w-5" />
              </Button>
            )}
          </div>
        </div>

        {/* Search Bar */}
        {showSearch && (
          <div className="pb-3">
            <div className="flex items-center bg-white/20 rounded-lg px-3 py-2">
              <Search className="h-4 w-4 text-white/70 mr-2" />
              <Input
                type="text"
                placeholder="Search roads, cameras, or areas..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="flex-1 bg-transparent text-white placeholder-white/70 outline-none border-none focus:ring-0"
                data-testid="input-search"
              />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
