import { db } from "./db";
import { analysisResults, feedback } from "@shared/schema";
import { storage } from "./storage";

async function seed() {
  console.log("Seeding database...");

  const existing = await storage.getAllAnalysis(1);
  if (existing.length > 0) {
    console.log("Database already seeded.");
    process.exit(0);
  }

  // Seed 1: Fake News Example
  await storage.createAnalysis({
    content: "Breaking: Government announces mandatory microchipping for all citizens by 2026. Source: obscure-blog.com",
    sourceUrl: "https://obscure-blog.com/microchip-mandate",
    score: 12,
    category: "Misinformation",
    credibilityBreakdown: {
      sourceCredibility: 10,
      contentAnalysis: 15,
      entityVerification: 11
    },
    entities: [
      { text: "Government", label: "ORG", description: "Generic reference", verified: true },
      { text: "2026", label: "DATE", description: "Future date", verified: true }
    ],
    evidence: [
      { text: "mandatory microchipping", reason: "Common conspiracy theory with no official backing.", severity: "high" },
      { text: "obscure-blog.com", reason: "Domain not recognized as a credible news source.", severity: "high" }
    ]
  });

  // Seed 2: Credible News Example
  await storage.createAnalysis({
    content: "NASA's James Webb Space Telescope captures new image of the Pillars of Creation.",
    sourceUrl: "https://nasa.gov/webb-pillars",
    score: 98,
    category: "Credible",
    credibilityBreakdown: {
      sourceCredibility: 100,
      contentAnalysis: 95,
      entityVerification: 99
    },
    entities: [
      { text: "NASA", label: "ORG", description: "National Aeronautics and Space Administration", verified: true },
      { text: "James Webb Space Telescope", label: "PRODUCT", description: "Space telescope", verified: true }
    ],
    evidence: []
  });

  // Seed 3: Uncertain Example
  await storage.createAnalysis({
    content: "Scientists claim new supplement reverses aging by 20 years in mice trials.",
    sourceUrl: "https://health-insider-daily.com/anti-aging-breakthrough",
    score: 45,
    category: "Uncertain",
    credibilityBreakdown: {
      sourceCredibility: 40,
      contentAnalysis: 50,
      entityVerification: 45
    },
    entities: [
      { text: "Scientists", label: "PERSON", description: "Unspecified researchers", verified: false }
    ],
    evidence: [
      { text: "reverses aging by 20 years", reason: "Sensationalist claim; human applicability unproven.", severity: "medium" }
    ]
  });

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
