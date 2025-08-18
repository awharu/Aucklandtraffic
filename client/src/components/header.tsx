import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RefreshCw, Search, Settings } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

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
              data-testid="button-settings"
            >
              <Settings className="h-5 w-5" />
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
