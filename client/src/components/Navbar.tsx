import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { ShieldCheck, User, LogOut, LayoutDashboard, History } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-black/60 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group cursor-pointer">
            <div className="relative">
              <ShieldCheck className="h-8 w-8 text-[hsl(var(--neon-blue))] transition-transform group-hover:scale-110" />
              <div className="absolute inset-0 bg-[hsl(var(--neon-blue))] blur-md opacity-40 group-hover:opacity-60 transition-opacity" />
            </div>
            <span className="font-display font-bold text-xl tracking-wider text-white group-hover:text-[hsl(var(--neon-blue))] transition-colors">
              TruthGuard<span className="text-[hsl(var(--neon-blue))]">Pro</span>
            </span>
          </Link>

          {/* Actions */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link href="/dashboard">
                  <Button 
                    variant={location === "/dashboard" ? "secondary" : "ghost"}
                    className="hidden md:flex gap-2"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </Button>
                </Link>
                <Link href="/history">
                  <Button 
                    variant={location === "/history" ? "secondary" : "ghost"}
                    className="hidden md:flex gap-2"
                  >
                    <History className="w-4 h-4" />
                    History
                  </Button>
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon" className="rounded-full border-[hsl(var(--neon-blue))] hover:bg-[hsl(var(--neon-blue))/10] hover:text-[hsl(var(--neon-blue))] transition-all">
                      <User className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 glass-panel border-white/10 text-white">
                    <DropdownMenuLabel>
                      <div className="flex flex-col">
                        <span>{user.firstName || 'User'}</span>
                        <span className="text-xs text-muted-foreground font-normal truncate">{user.email}</span>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-white/10" />
                    <Link href="/dashboard">
                      <DropdownMenuItem className="cursor-pointer hover:bg-white/10 focus:bg-white/10">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        <span>Dashboard</span>
                      </DropdownMenuItem>
                    </Link>
                    <Link href="/history">
                      <DropdownMenuItem className="cursor-pointer hover:bg-white/10 focus:bg-white/10">
                        <History className="mr-2 h-4 w-4" />
                        <span>Analysis History</span>
                      </DropdownMenuItem>
                    </Link>
                    <DropdownMenuSeparator className="bg-white/10" />
                    <DropdownMenuItem onClick={() => logout()} className="cursor-pointer text-red-400 hover:text-red-300 hover:bg-red-400/10 focus:bg-red-400/10 focus:text-red-300">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button 
                onClick={() => window.location.href = "/api/login"}
                className="bg-[hsl(var(--neon-blue))] text-black hover:bg-[hsl(var(--neon-blue))/80] hover:shadow-[0_0_20px_hsl(var(--neon-blue)/0.5)] transition-all font-bold"
              >
                Login / Sign Up
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
