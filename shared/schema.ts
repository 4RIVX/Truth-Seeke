import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth"; // Import auth models to link relations

// Export auth models so they are available to the app
export * from "./models/auth";
export * from "./models/chat";

// === TABLE DEFINITIONS ===

export const analysisResults = pgTable("analysis_results", {
  id: serial("id").primaryKey(),
  userId: text("user_id").references(() => users.id), // Link to Replit Auth user
  content: text("content"), // The text analyzed
  sourceUrl: text("source_url"), // The URL analyzed (optional)
  score: integer("score").notNull(), // Overall credibility score (0-100)
  category: text("category").notNull(), // e.g., "Credible", "Uncertain", "Misinformation"
  
  // JSONB fields for structured data
  credibilityBreakdown: jsonb("credibility_breakdown").$type<{
    sourceCredibility: number;
    contentAnalysis: number;
    entityVerification: number;
  }>().notNull(),
  
  entities: jsonb("entities").$type<Array<{
    text: string;
    label: string;
    description?: string;
    verified?: boolean;
  }>>(),
  
  evidence: jsonb("evidence").$type<Array<{
    text: string;
    reason: string;
    severity: "low" | "medium" | "high";
  }>>(),

  createdAt: timestamp("created_at").defaultNow(),
});

export const feedback = pgTable("feedback", {
  id: serial("id").primaryKey(),
  analysisId: integer("analysis_id").references(() => analysisResults.id),
  userId: text("user_id").references(() => users.id),
  isAccurate: boolean("is_accurate").notNull(),
  comments: text("comments"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === SCHEMAS ===

export const insertAnalysisSchema = createInsertSchema(analysisResults).omit({ 
  id: true, 
  createdAt: true, 
  userId: true 
});

export const insertFeedbackSchema = createInsertSchema(feedback).omit({ 
  id: true, 
  createdAt: true, 
  userId: true 
});

// === TYPES ===

export type AnalysisResult = typeof analysisResults.$inferSelect;
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;

export type Feedback = typeof feedback.$inferSelect;
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;

// Input for the analysis endpoint (can be text or URL)
export const analyzeInputSchema = z.object({
  text: z.string().optional(),
  url: z.string().url().optional(),
}).refine(data => data.text || data.url, {
  message: "Either text or URL must be provided"
});

export type AnalyzeInput = z.infer<typeof analyzeInputSchema>;
