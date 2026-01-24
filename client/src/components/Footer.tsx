import { Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-black/40 backdrop-blur-sm py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <p className="text-muted-foreground font-mono text-sm flex items-center justify-center gap-2">
          <span>Built with</span>
          <Heart className="w-4 h-4 text-red-500 fill-red-500 animate-pulse" />
          <span>in Coimbatore, India</span>
        </p>
        <p className="mt-2 text-xs text-muted-foreground/50">
          © {new Date().getFullYear()} TruthGuard Pro. Cyberathon Track 7 Winner.
        </p>
      </div>
    </footer>
  );
}
