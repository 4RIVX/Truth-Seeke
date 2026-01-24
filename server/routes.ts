import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { insertFeedbackSchema, analyzeInputSchema } from "@shared/schema";
import { z } from "zod";
import { analyzeContent } from "./lib/analyzer";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import PDFDocument from "pdfkit";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // Setup Auth FIRST
  await setupAuth(app);
  registerAuthRoutes(app);

  // === ANALYSIS ROUTES ===

  // POST /api/analyze
  app.post(api.analysis.analyze.path, async (req, res) => {
    try {
      const input = analyzeInputSchema.parse(req.body);
      
      // Perform AI Analysis
      const analysisResult = await analyzeContent(input.text || "", input.url);
      
      // Save to DB
      const savedResult = await storage.createAnalysis({
        userId: req.user?.claims?.sub, // Optional: link to user if logged in
        content: input.text,
        sourceUrl: input.url,
        score: analysisResult.score,
        category: analysisResult.category,
        credibilityBreakdown: analysisResult.credibilityBreakdown,
        entities: analysisResult.entities,
        evidence: analysisResult.evidence,
      });

      res.json(savedResult);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error(err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // GET /api/history (Protected)
  app.get(api.analysis.history.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    
    const history = await storage.getUserHistory(req.user.claims.sub);
    res.json(history);
  });

  // GET /api/analysis/:id
  app.get(api.analysis.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const result = await storage.getAnalysis(id);
    
    if (!result) return res.status(404).json({ message: "Analysis not found" });
    res.json(result);
  });

  // GET /api/dashboard/stats (Protected)
  app.get(api.analysis.stats.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });

    const stats = await storage.getDashboardStats();
    const recentActivity = await storage.getAllAnalysis(5); // Get last 5 scans
    
    res.json({
      ...stats,
      recentActivity
    });
  });

  // GET /api/analysis/:id/report (PDF Generation)
  app.get(api.analysis.generateReport.path, async (req, res) => {
    const id = Number(req.params.id);
    const result = await storage.getAnalysis(id);
    
    if (!result) return res.status(404).json({ message: "Analysis not found" });

    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=truthguard-report-${id}.pdf`);
    
    doc.pipe(res);

    // Header
    doc.fontSize(24).text('TruthGuard Pro - Transparency Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Report ID: #${result.id}`);
    doc.text(`Date: ${new Date(result.createdAt!).toLocaleString()}`);
    doc.text(`URL: ${result.sourceUrl || 'N/A'}`);
    doc.moveDown();

    // Score
    doc.fontSize(18).text(`Credibility Score: ${result.score}/100`, { align: 'center' });
    doc.fontSize(14).text(`Verdict: ${result.category}`, { align: 'center', color: result.score > 70 ? 'green' : 'red' });
    doc.moveDown();

    // Breakdown
    doc.fontSize(16).text('Credibility Breakdown');
    doc.fontSize(12).text(`Source Credibility: ${result.credibilityBreakdown.sourceCredibility}%`);
    doc.text(`Content Analysis: ${result.credibilityBreakdown.contentAnalysis}%`);
    doc.text(`Entity Verification: ${result.credibilityBreakdown.entityVerification}%`);
    doc.moveDown();

    // Evidence
    if (result.evidence && result.evidence.length > 0) {
      doc.fontSize(16).text('Evidence Highlights');
      result.evidence.forEach(item => {
        doc.fontSize(12).text(`• [${item.severity.toUpperCase()}] ${item.reason}`);
        doc.fontSize(10).text(`  "${item.text}"`, { oblique: true });
        doc.moveDown(0.5);
      });
    }

    doc.end();
  });

  // POST /api/feedback
  app.post(api.feedback.submit.path, async (req, res) => {
    try {
      const input = insertFeedbackSchema.parse(req.body);
      const result = await storage.createFeedback({
        ...input,
        userId: req.user?.claims?.sub
      });
      res.status(201).json(result);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  return httpServer;
}
