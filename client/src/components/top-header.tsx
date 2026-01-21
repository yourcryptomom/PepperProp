import { Link, useLocation } from "wouter";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { DemoModeBadge } from "@/components/demo-mode-badge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppStore } from "@/lib/store";
import { LogIn, Play, User, LogOut, Wifi, WifiOff } from "lucide-react";

export function TopHeader() {
  const [, setLocation] = useLocation();
  const { demoMode, currentUser, setCurrentUser, wsConnected, setTourActive } = useAppStore();
  
  const handleLogout = () => {
    setCurrentUser(null);
    setLocation("/");
  };
  
  return (
    <header className="flex items-center justify-between gap-4 h-14 px-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center gap-4">
        <SidebarTrigger data-testid="button-sidebar-toggle" />
        <DemoModeBadge />
      </div>
      
      <div className="flex items-center gap-3">
        <Badge
          variant={wsConnected ? "default" : "secondary"}
          className="gap-1.5"
          data-testid="badge-connection-status"
        >
          {wsConnected ? (
            <Wifi className="h-3 w-3" />
          ) : (
            <WifiOff className="h-3 w-3" />
          )}
          {wsConnected ? "Connected" : "Disconnected"}
        </Badge>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => setTourActive(true)}
          data-testid="button-start-tour"
        >
          <Play className="h-4 w-4 mr-1" />
          Tour
        </Button>
        
        <ThemeToggle />
        
        {currentUser || demoMode ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" data-testid="button-user-menu">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                    {demoMode ? "D" : currentUser?.username?.charAt(0).toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <div className="px-2 py-1.5 text-sm">
                <p className="font-medium">{demoMode ? "Demo User" : currentUser?.username}</p>
                <p className="text-muted-foreground text-xs">
                  {demoMode ? "demo@propfi.io" : currentUser?.email}
                </p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/account" data-testid="link-account-menu">
                  <User className="h-4 w-4 mr-2" />
                  Account
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} data-testid="button-logout">
                <LogOut className="h-4 w-4 mr-2" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button asChild size="sm" data-testid="button-login-header">
            <Link href="/login">
              <LogIn className="h-4 w-4 mr-1" />
              Login
            </Link>
          </Button>
        )}
      </div>
    </header>
  );
}
