import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useAnalysisResult, getReportUrl } from "@/hooks/use-analysis";
import { useSubmitFeedback } from "@/hooks/use-feedback";
import { useAuth } from "@/hooks/use-auth";
import { ScoreGauge } from "@/components/ScoreGuage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Download, Share2, ThumbsUp, ThumbsDown, ArrowLeft, CheckCircle2, AlertTriangle, AlertOctagon } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

export default function AnalysisResult() {
  const { id } = useParams();
  const [_, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackComment, setFeedbackComment] = useState("");
  
  const { data: analysis, isLoading, error } = useAnalysisResult(Number(id));
  const feedbackMutation = useSubmitFeedback();

  if (isLoading) return <LoadingSkeleton />;
  if (error || !analysis) return <ErrorState message={error?.message} />;

  const handleSubmitFeedback = async (isAccurate: boolean) => {
    if (!user) {
      toast({ title: "Login Required", description: "Please login to submit feedback.", variant: "destructive" });
      return;
    }

    try {
      await feedbackMutation.mutateAsync({
        analysisId: analysis.id,
        isAccurate,
        comments: feedbackComment,
      });
      toast({ title: "Feedback Submitted", description: "Thank you for helping us improve.", variant: "default" });
      setFeedbackOpen(false);
    } catch (e) {
      toast({ title: "Error", description: "Failed to submit feedback.", variant: "destructive" });
    }
  };

  const getSeverityColor = (severity: string) => {
    switch(severity) {
      case "high": return "text-[hsl(var(--neon-red))] bg-[hsl(var(--neon-red))/0.1] border-[hsl(var(--neon-red))/0.2]";
      case "medium": return "text-[hsl(var(--neon-blue))] bg-[hsl(var(--neon-blue))/0.1] border-[hsl(var(--neon-blue))/0.2]";
      default: return "text-white bg-white/10 border-white/20";
    }
  };

  // Safe access to JSONB fields
  const breakdown = analysis.credibilityBreakdown as any;
  const entities = (analysis.entities as any[]) || [];
  const evidence = (analysis.evidence as any[]) || [];

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 max-w-7xl mx-auto">
      
      {/* Header Actions */}
      <div className="flex justify-between items-center mb-8">
        <Button variant="ghost" onClick={() => setLocation("/")} className="hover:bg-white/5">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Analyzer
        </Button>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            className="border-white/10 hover:bg-white/5"
            onClick={() => window.open(getReportUrl(analysis.id), '_blank')}
          >
            <Download className="mr-2 h-4 w-4" /> Transparency Report
          </Button>
          <Button 
            variant="default"
            className="bg-[hsl(var(--neon-blue))] text-black hover:bg-[hsl(var(--neon-blue))/90]"
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              toast({ title: "Link Copied", description: "Analysis link copied to clipboard." });
            }}
          >
            <Share2 className="mr-2 h-4 w-4" /> Share Result
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Main Score Column */}
        <motion.div 
          className="lg:col-span-4"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="glass-panel p-8 flex flex-col items-center text-center h-full relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[hsl(var(--neon-blue))/0.05] pointer-events-none" />
            
            <h2 className="text-xl font-display font-bold text-muted-foreground mb-8">Overall Credibility</h2>
            
            <ScoreGauge score={analysis.score} size={280} />
            
            <div className="mt-8 space-y-2">
              <Badge variant="outline" className={`text-lg px-4 py-1 uppercase tracking-widest ${
                analysis.category === "Credible" ? "border-[hsl(var(--neon-green))] text-[hsl(var(--neon-green))]" :
                analysis.category === "Misinformation" ? "border-[hsl(var(--neon-red))] text-[hsl(var(--neon-red))]" :
                "border-[hsl(var(--neon-blue))] text-[hsl(var(--neon-blue))]"
              }`}>
                {analysis.category}
              </Badge>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto pt-4">
                Analysis complete. This content has been flagged as 
                <span className="font-bold text-white"> {analysis.category}</span> based on source verification and semantic analysis.
              </p>
            </div>

            <Separator className="my-8 bg-white/10" />

            <div className="w-full">
              <h3 className="text-sm font-mono text-muted-foreground mb-4 uppercase">Verification Breakdown</h3>
              <div className="space-y-4">
                <ScoreRow label="Source Reliability" score={breakdown.sourceCredibility} />
                <ScoreRow label="Content Logic" score={breakdown.contentAnalysis} />
                <ScoreRow label="Entity Verification" score={breakdown.entityVerification} />
              </div>
            </div>

            <div className="mt-auto pt-8 w-full">
              <Dialog open={feedbackOpen} onOpenChange={setFeedbackOpen}>
                <DialogTrigger asChild>
                  <Button variant="ghost" className="w-full text-muted-foreground hover:text-white">
                    Is this analysis accurate?
                  </Button>
                </DialogTrigger>
                <DialogContent className="glass-panel border-white/10 text-white">
                  <DialogHeader>
                    <DialogTitle>Provide Feedback</DialogTitle>
                    <DialogDescription>Help us fine-tune our detection algorithms.</DialogDescription>
                  </DialogHeader>
                  <Textarea 
                    placeholder="Any additional comments? (Optional)"
                    className="bg-black/50 border-white/10 my-4"
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                  />
                  <DialogFooter className="gap-2 sm:gap-0">
                    <Button 
                      variant="outline" 
                      className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                      onClick={() => handleSubmitFeedback(false)}
                    >
                      <ThumbsDown className="mr-2 h-4 w-4" /> Inaccurate
                    </Button>
                    <Button 
                      className="bg-[hsl(var(--neon-green))] text-black hover:bg-[hsl(var(--neon-green))/90]"
                      onClick={() => handleSubmitFeedback(true)}
                    >
                      <ThumbsUp className="mr-2 h-4 w-4" /> Accurate
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </Card>
        </motion.div>

        {/* Details Column */}
        <motion.div 
          className="lg:col-span-8 space-y-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {/* Evidence Card */}
          <Card className="glass-panel p-6 border-l-4 border-l-[hsl(var(--neon-blue))]">
            <h3 className="font-display font-bold text-lg mb-4 flex items-center">
              <AlertTriangle className="mr-2 h-5 w-5 text-[hsl(var(--neon-blue))]" />
              Evidence Highlights
            </h3>
            <div className="space-y-3">
              {evidence.length > 0 ? evidence.map((item: any, i: number) => (
                <div key={i} className={`p-4 rounded-lg border flex items-start gap-4 ${getSeverityColor(item.severity)}`}>
                  <AlertOctagon className="h-5 w-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-sm uppercase tracking-wide mb-1">{item.reason}</p>
                    <p className="opacity-90">"{item.text}"</p>
                  </div>
                </div>
              )) : (
                <div className="p-8 text-center text-muted-foreground border border-dashed border-white/10 rounded-lg">
                  No critical issues detected.
                </div>
              )}
            </div>
          </Card>

          {/* Entities Card */}
          <Card className="glass-panel p-6">
            <h3 className="font-display font-bold text-lg mb-4 flex items-center">
              <CheckCircle2 className="mr-2 h-5 w-5 text-[hsl(var(--neon-green))]" />
              Entity Analysis
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {entities.map((entity: any, i: number) => (
                <div key={i} className="bg-white/5 p-4 rounded-lg border border-white/5 hover:border-white/20 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-[hsl(var(--primary))]">{entity.text}</span>
                    {entity.verified && <CheckCircle2 className="h-4 w-4 text-[hsl(var(--neon-green))]" />}
                  </div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">{entity.label}</div>
                  <p className="text-sm text-gray-400">{entity.description || "Identified entity in text."}</p>
                </div>
              ))}
              {entities.length === 0 && (
                <div className="col-span-2 text-center text-muted-foreground py-8">
                  No verified entities found in the content.
                </div>
              )}
            </div>
          </Card>

          {/* Content Preview */}
          <Card className="glass-panel p-6 opacity-70">
             <h3 className="font-display font-bold text-lg mb-4 text-muted-foreground">Content Snippet</h3>
             <p className="font-mono text-sm text-gray-400 line-clamp-4">
               {analysis.content}
             </p>
          </Card>

        </motion.div>
      </div>
    </div>
  );
}

function ScoreRow({ label, score }: { label: string, score: number }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-gray-400">{label}</span>
      <div className="flex items-center gap-3 w-1/2">
        <div className="h-2 flex-1 bg-white/10 rounded-full overflow-hidden">
          <div 
            className="h-full bg-[hsl(var(--neon-blue))]" 
            style={{ width: `${score}%` }}
          />
        </div>
        <span className="text-xs font-mono w-8 text-right">{score}%</span>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="min-h-screen pt-24 px-4 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-4">
        <Skeleton className="h-[600px] w-full rounded-2xl bg-white/5" />
      </div>
      <div className="lg:col-span-8 space-y-6">
        <Skeleton className="h-[200px] w-full rounded-2xl bg-white/5" />
        <Skeleton className="h-[300px] w-full rounded-2xl bg-white/5" />
      </div>
    </div>
  );
}

function ErrorState({ message }: { message?: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center flex-col pt-20">
      <h2 className="text-3xl font-display font-bold text-[hsl(var(--neon-red))] mb-4">Error Loading Analysis</h2>
      <p className="text-muted-foreground mb-8">{message || "The requested analysis could not be found."}</p>
      <Button asChild>
        <a href="/">Return Home</a>
      </Button>
    </div>
  );
}
