import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

// Pages
import Home from "@/pages/Home";
import AnalysisResult from "@/pages/AnalysisResult";
import Dashboard from "@/pages/Dashboard";
import History from "@/pages/History";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/analysis/:id" component={AnalysisResult} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/history" component={History} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="flex flex-col min-h-screen bg-background text-foreground font-sans selection:bg-[hsl(var(--neon-blue))] selection:text-black">
          <Navbar />
          <main className="flex-grow relative z-0">
            {/* Ambient Background Glow */}
            <div className="fixed inset-0 pointer-events-none z-[-1]">
              <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-[hsl(var(--neon-blue))/0.05] to-transparent" />
            </div>
            <Router />
          </main>
          <Footer />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
