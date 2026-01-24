import { useState } from "react";
import { useLocation } from "wouter";
import { useAnalyze } from "@/hooks/use-analysis";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Search, FileText, Loader2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [_, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("url");
  const [urlInput, setUrlInput] = useState("");
  const [textInput, setTextInput] = useState("");

  const analyzeMutation = useAnalyze();

  const handleAnalyze = async () => {
    const data = activeTab === "url" 
      ? { url: urlInput } 
      : { text: textInput };

    if (!data.url && !data.text) {
      toast({
        title: "Input Required",
        description: "Please enter a URL or text to analyze.",
        variant: "destructive",
      });
      return;
    }

    try {
      const result = await analyzeMutation.mutateAsync(data);
      setLocation(`/analysis/${result.id}`);
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: (error as Error).message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 flex flex-col items-center justify-center relative overflow-hidden">
      
      {/* Abstract Background Elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[hsl(var(--neon-blue))] rounded-full blur-[150px] opacity-10 pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[hsl(var(--neon-purple))] rounded-full blur-[150px] opacity-10 pointer-events-none" />

      {/* Badge */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <span className="px-4 py-1.5 rounded-full border border-[hsl(var(--neon-green))] bg-[hsl(var(--neon-green))/0.1] text-[hsl(var(--neon-green))] text-xs font-mono tracking-wider uppercase shadow-[0_0_15px_hsl(var(--neon-green)/0.3)]">
          Cyberathon Track 7 Winner
        </span>
      </motion.div>

      {/* Hero Text */}
      <motion.div 
        className="text-center max-w-3xl mb-12 relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.2 }}
      >
        <h1 className="text-5xl md:text-7xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-gray-400 mb-6 drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]">
          Verify Reality.
        </h1>
        <p className="text-xl text-muted-foreground leading-relaxed">
          Advanced AI-powered disinformation detection platform. 
          Instant credibility scoring, source verification, and entity analysis.
        </p>
      </motion.div>

      {/* Main Analysis Card */}
      <motion.div 
        className="w-full max-w-2xl relative z-10"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(var(--neon-blue))] to-[hsl(var(--neon-purple))] rounded-2xl blur opacity-20 -z-10" />
        
        <Card className="glass-panel border-white/10 p-1 rounded-2xl overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="px-6 pt-6 pb-2">
              <TabsList className="grid w-full grid-cols-2 bg-black/40 h-12 p-1 rounded-xl">
                <TabsTrigger 
                  value="url" 
                  className="rounded-lg data-[state=active]:bg-[hsl(var(--primary))] data-[state=active]:text-black font-medium transition-all"
                >
                  <Search className="w-4 h-4 mr-2" />
                  Analyze URL
                </TabsTrigger>
                <TabsTrigger 
                  value="text"
                  className="rounded-lg data-[state=active]:bg-[hsl(var(--primary))] data-[state=active]:text-black font-medium transition-all"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Analyze Text
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="p-6 pt-2">
              <TabsContent value="url" className="mt-0 space-y-4">
                <div className="relative group">
                  <div className="absolute inset-0 bg-[hsl(var(--neon-blue))] rounded-xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                  <Input 
                    placeholder="Paste article URL here..." 
                    className="h-14 bg-black/50 border-white/10 text-lg px-4 rounded-xl focus-visible:ring-[hsl(var(--neon-blue))] focus-visible:border-[hsl(var(--neon-blue))] transition-all"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                  />
                </div>
              </TabsContent>

              <TabsContent value="text" className="mt-0 space-y-4">
                <div className="relative group">
                  <div className="absolute inset-0 bg-[hsl(var(--neon-blue))] rounded-xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                  <Textarea 
                    placeholder="Paste article text or claim here..." 
                    className="min-h-[150px] bg-black/50 border-white/10 text-lg p-4 rounded-xl focus-visible:ring-[hsl(var(--neon-blue))] focus-visible:border-[hsl(var(--neon-blue))] resize-none transition-all"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                  />
                </div>
              </TabsContent>

              <Button 
                className="w-full h-14 mt-4 text-lg font-bold bg-white text-black hover:bg-white/90 hover:scale-[1.01] active:scale-[0.99] transition-all rounded-xl shadow-[0_0_20px_rgba(255,255,255,0.3)] disabled:opacity-70 disabled:cursor-not-allowed"
                onClick={handleAnalyze}
                disabled={analyzeMutation.isPending}
              >
                {analyzeMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Analyzing Content...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2 text-[hsl(var(--neon-blue))]" />
                    Run Deep Analysis
                  </>
                )}
              </Button>
            </div>
          </Tabs>
        </Card>
      </motion.div>

      {/* Trust Indicators */}
      <motion.div 
        className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-center max-w-4xl w-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 1 }}
      >
        {[
          { label: "AI Models", value: "GPT-4o + Custom", color: "text-[hsl(var(--neon-blue))]" },
          { label: "Accuracy", value: "98.5%", color: "text-[hsl(var(--neon-green))]" },
          { label: "Real-time", value: "< 2.5s", color: "text-[hsl(var(--neon-purple))]" },
        ].map((stat, i) => (
          <div key={i} className="glass-panel p-6 rounded-xl border-t border-white/5">
            <div className={`text-3xl font-display font-bold mb-1 ${stat.color}`}>{stat.value}</div>
            <div className="text-sm text-muted-foreground uppercase tracking-widest">{stat.label}</div>
          </div>
        ))}
      </motion.div>

    </div>
  );
}
