import { Queue, Worker, type ConnectionOptions, type Processor } from "bullmq";
import { logger } from "../utils/logger.js";

/**
 * Job Queue Setup
 * Uses BullMQ for background job processing.
 *
 * BullMQ needs a Redis TCP connection. Set REDIS_URL, e.g. Upstash's
 * "rediss://default:<password>@<host>.upstash.io:6379". (The previous setup passed the
 * Upstash REST URL as a hostname, which can never connect, and with no Redis configured
 * BullMQ fell back to localhost:6379 on every server start.)
 *
 * Without REDIS_URL no queues or workers are created: each queue export is null and
 * callers run the work inline or skip it with a warning.
 */

export function redisConnectionFromUrl(url: string | undefined): ConnectionOptions | null {
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    logger.warn({ source: "queue" }, "REDIS_URL is not a valid URL; job queues disabled");
    return null;
  }
  if (parsed.protocol !== "redis:" && parsed.protocol !== "rediss:") {
    logger.warn({ source: "queue" }, "REDIS_URL must start with redis:// or rediss://; job queues disabled");
    return null;
  }
  return {
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 6379,
    username: parsed.username ? decodeURIComponent(parsed.username) : undefined,
    password: parsed.password ? decodeURIComponent(parsed.password) : undefined,
    tls: parsed.protocol === "rediss:" ? {} : undefined,
    maxRetriesPerRequest: null,
  };
}

const connection = redisConnectionFromUrl(process.env.REDIS_URL);
export const queuesEnabled = connection !== null;

if (!queuesEnabled) {
  logger.warn({ source: "queue" }, "REDIS_URL not set. Background jobs run inline or are skipped.");
}

function makeQueue(name: string): Queue | null {
  return connection ? new Queue(name, { connection }) : null;
}

function makeWorker(name: string, processor: Processor): Worker | null {
  return connection ? new Worker(name, processor, { connection }) : null;
}

// Create queues
export const emailQueue = makeQueue("emails");
export const dataSyncQueue = makeQueue("data-sync");
export const telebuyQueue = makeQueue("telebuy");
export const perplexityQueue = makeQueue("perplexity");

/**
 * Email worker
 */
export const emailWorker = makeWorker(
  "emails",
  async (job) => {
    logger.info({ source: "queue", jobId: job.id, jobName: job.name }, "Processing email job");
    // Use sendEmailSync to actually send the email (not enqueue another job)
    const { sendEmailSync } = await import("../services/emailService.js");
    await sendEmailSync(job.data);
  }
);

/**
 * Data sync worker
 */
export const dataSyncWorker = makeWorker(
  "data-sync",
  async (job) => {
    logger.info({ source: "queue", jobId: job.id, jobName: job.name }, "Processing data sync job");
    // Data sync jobs can be added here as needed
  }
);

/**
 * TELEBUY worker
 */
export const telebuyWorker = makeWorker(
  "telebuy",
  async (job) => {
    logger.info({ source: "queue", jobId: job.id, jobName: job.name }, "Processing TELEBUY job");
    if (job.name === "post-call-automation") {
      const { runPostCallAutomation } = await import("./postCallAutomation.js");
      await runPostCallAutomation(job.data.sessionId);
    }
  }
);

/**
 * Perplexity worker
 */
export const perplexityWorker = makeWorker(
  "perplexity",
  async (job) => {
    logger.info({ source: "queue", jobId: job.id, jobName: job.name }, "Processing Perplexity job");
    const { syncPriceData, syncMarketNews, detectArbitrage, generateDailyBriefingJob, analyzeMarketTrends } = await import("./perplexityDataSync.js");
    
    switch (job.name) {
      case "perplexity-price-sync":
        await syncPriceData();
        break;
      case "perplexity-news-sync":
        await syncMarketNews();
        break;
      case "perplexity-arbitrage":
        await detectArbitrage();
        break;
      case "perplexity-daily-briefing":
        await generateDailyBriefingJob();
        break;
      case "perplexity-trend-analysis":
        await analyzeMarketTrends();
        break;
      default:
        logger.warn({ jobName: job.name }, "Unknown Perplexity job name");
    }
  }
);

/**
 * Generic function to add a job to any queue
 */
export function addJob(
  jobName: string,
  _jobFunction: () => Promise<void>,
  options?: {
    repeat?: {
      every?: number; // milliseconds
      pattern?: string; // cron pattern
    };
    delay?: number; // milliseconds
  }
): void {
  // Determine which queue to use based on job name
  let queue: Queue | null;
  if (jobName.startsWith("perplexity-")) {
    queue = perplexityQueue;
  } else if (jobName.startsWith("email-")) {
    queue = emailQueue;
  } else if (jobName.startsWith("data-sync-")) {
    queue = dataSyncQueue;
  } else if (jobName.startsWith("telebuy-")) {
    queue = telebuyQueue;
  } else {
    queue = dataSyncQueue; // Default queue
  }

  if (!queue) {
    logger.warn({ jobName }, "Redis not configured, job will not be scheduled");
    return;
  }

  const jobOptions = options?.repeat?.every
    ? { repeat: { every: options.repeat.every } }
    : options?.repeat?.pattern
      ? { repeat: { pattern: options.repeat.pattern } }
      : { delay: options?.delay || 0 };

  queue.add(jobName, {}, jobOptions).catch((error: unknown) => {
    logger.error(
      { jobName, error: error instanceof Error ? error.message : "Unknown" },
      "Failed to add job to queue"
    );
  });

  logger.info({ jobName, queue: queue.name }, "Job added to queue");
}
