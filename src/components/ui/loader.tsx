import * as React from "react";
import { cn } from "@/lib/utils";

interface LoaderProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Loader({ size = "md", className }: LoaderProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-20 h-20"
  };

  return (
    <div className={cn("relative flex items-center justify-center", sizeClasses[size], className)}>
      {/* Outer rotating ring */}
      <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin" />
      
      {/* Middle pulsing ring */}
      <div className="absolute inset-1 rounded-full border-2 border-primary/30 animate-pulse" />
      
      {/* Inner counter-rotating ring */}
      <div 
        className="absolute inset-2 rounded-full border-2 border-transparent border-b-primary/60" 
        style={{ animation: 'spin 1.5s linear infinite reverse' }}
      />
      
      {/* Center dot */}
      <div className="w-2 h-2 bg-primary rounded-full animate-ping" />
    </div>
  );
}

interface GlobalLoaderProps {
  isLoading: boolean;
  text?: string;
}

export function GlobalLoader({ isLoading, text = "Loading..." }: GlobalLoaderProps) {
  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-in fade-in-0 duration-300">
      <div className="flex flex-col items-center gap-6 rounded-xl bg-card p-8 shadow-2xl border animate-in zoom-in-95 duration-300">
        <Loader size="lg" />
        <div className="text-center">
          <p className="text-lg font-medium text-foreground animate-pulse">{text}</p>
          <div className="flex justify-center gap-1 mt-2">
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    </div>
  );
}