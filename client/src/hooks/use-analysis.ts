import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type AnalyzeInput, type AnalysisResponse, type DashboardStatsResponse } from "@shared/routes";
import { apiRequest } from "@/lib/queryClient";

// POST /api/analyze
export function useAnalyze() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: AnalyzeInput) => {
      // Validate input before sending using the shared schema (optional but good practice)
      // The backend validates too, but frontend validation provides immediate feedback if we had forms
      // Here we just pass data to apiRequest
      const res = await apiRequest("POST", api.analysis.analyze.path, data);
      return api.analysis.analyze.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      // Invalidate history and stats
      queryClient.invalidateQueries({ queryKey: [api.analysis.history.path] });
      queryClient.invalidateQueries({ queryKey: [api.analysis.stats.path] });
      // Pre-populate the cache for the individual get query
      queryClient.setQueryData([api.analysis.get.path, data.id], data);
    },
  });
}

// GET /api/analysis/:id
export function useAnalysisResult(id: number) {
  return useQuery({
    queryKey: [api.analysis.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.analysis.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch analysis");
      return api.analysis.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

// GET /api/history
export function useAnalysisHistory() {
  return useQuery({
    queryKey: [api.analysis.history.path],
    queryFn: async () => {
      const res = await fetch(api.analysis.history.path, { credentials: "include" });
      if (res.status === 401) return null; // Handle unauthorized gracefully
      if (!res.ok) throw new Error("Failed to fetch history");
      return api.analysis.history.responses[200].parse(await res.json());
    },
  });
}

// GET /api/dashboard/stats
export function useDashboardStats() {
  return useQuery({
    queryKey: [api.analysis.stats.path],
    queryFn: async () => {
      const res = await fetch(api.analysis.stats.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.analysis.stats.responses[200].parse(await res.json());
    },
  });
}

// Helper to get report URL
export function getReportUrl(id: number) {
  return buildUrl(api.analysis.generateReport.path, { id });
}
