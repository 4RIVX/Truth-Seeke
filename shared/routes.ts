import { z } from 'zod';
import { analyzeInputSchema, analysisResults, feedback, insertFeedbackSchema } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  analysis: {
    analyze: {
      method: 'POST' as const,
      path: '/api/analyze',
      input: analyzeInputSchema,
      responses: {
        200: z.custom<typeof analysisResults.$inferSelect>(), // Returns the created analysis result
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
    history: {
      method: 'GET' as const,
      path: '/api/history',
      responses: {
        200: z.array(z.custom<typeof analysisResults.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/analysis/:id',
      responses: {
        200: z.custom<typeof analysisResults.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    stats: {
      method: 'GET' as const,
      path: '/api/dashboard/stats',
      responses: {
        200: z.object({
          totalScans: z.number(),
          avgScore: z.number(),
          fakeNewsDetected: z.number(),
          recentActivity: z.array(z.custom<typeof analysisResults.$inferSelect>()),
        }),
        401: errorSchemas.unauthorized,
      },
    },
    generateReport: {
      method: 'GET' as const,
      path: '/api/analysis/:id/report',
      responses: {
        200: z.any(), // Returns PDF blob/stream
        404: errorSchemas.notFound,
      }
    }
  },
  feedback: {
    submit: {
      method: 'POST' as const,
      path: '/api/feedback',
      input: insertFeedbackSchema,
      responses: {
        201: z.custom<typeof feedback.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

// ============================================
// TYPE EXPORTS
// ============================================
export type AnalyzeInput = z.infer<typeof api.analysis.analyze.input>;
export type AnalysisResponse = z.infer<typeof api.analysis.analyze.responses[200]>;
export type DashboardStatsResponse = z.infer<typeof api.analysis.stats.responses[200]>;
