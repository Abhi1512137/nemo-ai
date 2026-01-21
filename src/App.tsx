import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { PerformanceOptimizer } from "@/utils/performanceOptimization";

// Pages
import Index from "./pages/Index";
import { Analysis } from "./pages/Analysis";
import { Overview } from "./pages/Overview";
import { Research } from "./pages/Research";
import { Evidence } from "./pages/Evidence";
import { Ethics } from "./pages/Ethics";
import NotFound from "./pages/NotFound";

// Feature Components
import { ASHAMode } from "@/components/ASHAMode";
import { GuidedPhotoCapture } from "@/components/GuidedPhotoCapture";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    // Pre-warm performance optimizations without blocking UI
    PerformanceOptimizer.optimizeForMedicalProcessing().catch(() => {});
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Navigation />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/analysis" element={<Analysis />} />
            <Route path="/asha" element={<ASHAMode />} />
            <Route path="/guided-capture" element={<GuidedPhotoCapture onPhotosComplete={(photos) => console.log('Captured:', photos)} />} />
            <Route path="/overview" element={<Overview />} />
            <Route path="/research" element={<Research />} />
            <Route path="/evidence" element={<Evidence />} />
            <Route path="/ethics" element={<Ethics />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
