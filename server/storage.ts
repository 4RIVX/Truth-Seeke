import { db } from "./db";
import { 
  analysisResults, feedback, 
  type InsertAnalysis, type AnalysisResult,
  type InsertFeedback, type Feedback
} from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Analysis Operations
  createAnalysis(analysis: InsertAnalysis): Promise<AnalysisResult>;
  getAnalysis(id: number): Promise<AnalysisResult | undefined>;
  getUserHistory(userId: string): Promise<AnalysisResult[]>;
  getAllAnalysis(limit?: number): Promise<AnalysisResult[]>; // For dashboard
  
  // Feedback Operations
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  
  // Dashboard Stats
  getDashboardStats(): Promise<{
    totalScans: number;
    avgScore: number;
    fakeNewsDetected: number; // Count of items with low scores
  }>;
}

export class DatabaseStorage implements IStorage {
  async createAnalysis(analysis: InsertAnalysis): Promise<AnalysisResult> {
    const [result] = await db
      .insert(analysisResults)
      .values(analysis)
      .returning();
    return result;
  }

  async getAnalysis(id: number): Promise<AnalysisResult | undefined> {
    const [result] = await db
      .select()
      .from(analysisResults)
      .where(eq(analysisResults.id, id));
    return result;
  }

  async getUserHistory(userId: string): Promise<AnalysisResult[]> {
    return await db
      .select()
      .from(analysisResults)
      .where(eq(analysisResults.userId, userId))
      .orderBy(desc(analysisResults.createdAt));
  }

  async getAllAnalysis(limit: number = 50): Promise<AnalysisResult[]> {
    return await db
      .select()
      .from(analysisResults)
      .orderBy(desc(analysisResults.createdAt))
      .limit(limit);
  }

  async createFeedback(data: InsertFeedback): Promise<Feedback> {
    const [result] = await db
      .insert(feedback)
      .values(data)
      .returning();
    return result;
  }

  async getDashboardStats() {
    const [stats] = await db
      .select({
        totalScans: sql<number>`count(*)`,
        avgScore: sql<number>`avg(${analysisResults.score})`,
        fakeNewsDetected: sql<number>`sum(case when ${analysisResults.score} < 50 then 1 else 0 end)`
      })
      .from(analysisResults);
      
    return {
      totalScans: Number(stats?.totalScans || 0),
      avgScore: Math.round(Number(stats?.avgScore || 0)),
      fakeNewsDetected: Number(stats?.fakeNewsDetected || 0)
    };
  }
}

export const storage = new DatabaseStorage();
