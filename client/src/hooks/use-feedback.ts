import { useMutation } from "@tanstack/react-query";
import { api, type InsertFeedback } from "@shared/routes";
import { apiRequest } from "@/lib/queryClient";

export function useSubmitFeedback() {
  return useMutation({
    mutationFn: async (data: InsertFeedback) => {
      const res = await apiRequest("POST", api.feedback.submit.path, data);
      return api.feedback.submit.responses[201].parse(await res.json());
    },
  });
}
