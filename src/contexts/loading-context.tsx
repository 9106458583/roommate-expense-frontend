import * as React from "react";
import { GlobalLoader } from "@/components/ui/loader";

interface LoadingContextType {
  isLoading: boolean;
  setLoading: (loading: boolean, text?: string) => void;
  loadingText: string;
}

const LoadingContext = React.createContext<LoadingContextType | undefined>(undefined);

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = React.useState(false);
  const [loadingText, setLoadingText] = React.useState("Loading...");

  const setLoading = React.useCallback((loading: boolean, text = "Loading...") => {
    setIsLoading(loading);
    setLoadingText(text);
  }, []);

  return (
    <LoadingContext.Provider value={{ isLoading, setLoading, loadingText }}>
      {children}
      <GlobalLoader isLoading={isLoading} text={loadingText} />
    </LoadingContext.Provider>
  );
}

export function useLoading() {
  const context = React.useContext(LoadingContext);
  if (!context) {
    throw new Error("useLoading must be used within a LoadingProvider");
  }
  return context;
}