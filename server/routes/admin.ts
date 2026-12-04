import { type Express, type Request, type Response } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { getDashboardData, getIndustryInsights, getRecentMarketNews } from "../services/dashboardService.js";
import {
  getKPIs as getKPIsData,
  getPriceIntelligenceData,
  getAuctionMetrics,
  getProcurementStats,
  getArbitrageSummary,
} from "../services/adminAnalytics.js";
import {
  getUserGrowthData,
  getRevenueAnalyticsData,
  getActivityAnalyticsData,
  getMarketShareData,
} from "../services/analyticsService.js";
import { getPerformanceSummary } from "../utils/monitoring.js";

/** Integer query param clamped to [min, max]; falls back to `fallback`. */
function intParam(value: unknown, fallback: number, min: number, max: number): number {
  const n = Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

/**
 * GET /api/admin/dashboard
 * Get complete dashboard data
 */
export const getDashboard = asyncHandler(async (req: Request, res: Response) => {
  const data = await getDashboardData();
  res.json({ data });
});

/**
 * GET /api/admin/dashboard/kpis
 * Get real-time KPIs
 */
export const getKPIsRoute = asyncHandler(async (req: Request, res: Response) => {
  const kpis = await getKPIsData();
  res.json({ data: kpis });
});

/**
 * GET /api/admin/dashboard/prices
 * Get price intelligence data
 */
export const getPriceData = asyncHandler(async (req: Request, res: Response) => {
  const days = parseInt(req.query.days as string) || 90;
  const data = await getPriceIntelligenceData(days);
  res.json({ data });
});

/**
 * GET /api/admin/dashboard/auctions
 * Get auction metrics
 */
export const getAuctionData = asyncHandler(async (req: Request, res: Response) => {
  const data = await getAuctionMetrics();
  res.json({ data });
});

/**
 * GET /api/admin/dashboard/procurement
 * Get procurement statistics
 */
export const getProcurementData = asyncHandler(async (req: Request, res: Response) => {
  const data = await getProcurementStats();
  res.json({ data });
});

/**
 * GET /api/admin/dashboard/arbitrage
 * Get arbitrage opportunities summary
 */
export const getArbitrageData = asyncHandler(async (req: Request, res: Response) => {
  const data = await getArbitrageSummary();
  res.json({ data });
});

/**
 * GET /api/admin/dashboard/insights
 * Get industry insights
 */
export const getInsights = asyncHandler(async (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 10;
  const insights = await getIndustryInsights(limit);
  res.json({ data: insights });
});

/**
 * GET /api/admin/dashboard/news
 * Get recent market news
 */
export const getNews = asyncHandler(async (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 5;
  const news = await getRecentMarketNews(limit);
  res.json({ data: news });
});

/**
 * Register admin routes
 */
/**
 * GET /api/admin/analytics/user-growth?days=30
 */
export const getUserGrowth = asyncHandler(async (req: Request, res: Response) => {
  res.json({ data: await getUserGrowthData(intParam(req.query.days, 30, 1, 365)) });
});

/**
 * GET /api/admin/analytics/revenue?days=30
 */
export const getRevenueAnalytics = asyncHandler(async (req: Request, res: Response) => {
  res.json({ data: await getRevenueAnalyticsData(intParam(req.query.days, 30, 1, 365)) });
});

/**
 * GET /api/admin/analytics/activity?hours=24
 */
export const getActivityAnalytics = asyncHandler(async (req: Request, res: Response) => {
  res.json({ data: await getActivityAnalyticsData(intParam(req.query.hours, 24, 1, 168)) });
});

/**
 * GET /api/admin/analytics/market-share
 */
export const getMarketShare = asyncHandler(async (_req: Request, res: Response) => {
  res.json({ data: await getMarketShareData() });
});

/**
 * GET /api/admin/analytics/performance
 */
export const getPerformanceMetrics = asyncHandler(async (_req: Request, res: Response) => {
  res.json({ data: getPerformanceSummary() });
});

export function registerAdminRoutes(app: Express) {
  app.get("/api/admin/dashboard", requireAuth, requireRole("admin"), getDashboard);
  app.get("/api/admin/dashboard/kpis", requireAuth, requireRole("admin"), getKPIsRoute);
  app.get("/api/admin/dashboard/prices", requireAuth, requireRole("admin"), getPriceData);
  app.get("/api/admin/dashboard/auctions", requireAuth, requireRole("admin"), getAuctionData);
  app.get("/api/admin/dashboard/procurement", requireAuth, requireRole("admin"), getProcurementData);
  app.get("/api/admin/dashboard/arbitrage", requireAuth, requireRole("admin"), getArbitrageData);
  app.get("/api/admin/dashboard/insights", requireAuth, requireRole("admin"), getInsights);
  app.get("/api/admin/dashboard/news", requireAuth, requireRole("admin"), getNews);
  
  // Enhanced analytics routes
  app.get("/api/admin/analytics/user-growth", requireAuth, requireRole("admin"), getUserGrowth);
  app.get("/api/admin/analytics/revenue", requireAuth, requireRole("admin"), getRevenueAnalytics);
  app.get("/api/admin/analytics/activity", requireAuth, requireRole("admin"), getActivityAnalytics);
  app.get("/api/admin/analytics/market-share", requireAuth, requireRole("admin"), getMarketShare);
  app.get("/api/admin/analytics/performance", requireAuth, requireRole("admin"), getPerformanceMetrics);
}



