import { MutationCtx } from "../_generated/server";

const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour
const MAX_SUBMISSIONS_PER_WINDOW = 5;

/**
 * Check if an action is rate limited
 * Returns true if allowed, false if rate limited
 */
export async function checkRateLimit(
    ctx: MutationCtx,
    identifier: string,
    action: string
): Promise<boolean> {
    const now = Date.now();
    const windowStart = now - RATE_LIMIT_WINDOW;

    // Find existing rate limit record
    const existing = await ctx.db
        .query("rateLimits")
        .withIndex("by_identifier_action", (q) =>
            q.eq("identifier", identifier).eq("action", action)
        )
        .first();

    if (!existing) {
        // First attempt - create new record
        await ctx.db.insert("rateLimits", {
            identifier,
            action,
            attempts: 1,
            windowStart: now,
            lastAttempt: now,
        });
        return true;
    }

    // Check if we're in a new window
    if (existing.windowStart < windowStart) {
        // New window - reset counter
        await ctx.db.patch(existing._id, {
            attempts: 1,
            windowStart: now,
            lastAttempt: now,
        });
        return true;
    }

    // Within same window - check limit
    if (existing.attempts >= MAX_SUBMISSIONS_PER_WINDOW) {
        return false; // Rate limited
    }

    // Increment counter
    await ctx.db.patch(existing._id, {
        attempts: existing.attempts + 1,
        lastAttempt: now,
    });

    return true;
}

/**
 * Clean up old rate limit records (can be called periodically)
 */
export async function cleanupRateLimits(ctx: MutationCtx) {
    const cutoff = Date.now() - RATE_LIMIT_WINDOW * 2;
    const oldRecords = await ctx.db
        .query("rateLimits")
        .filter((q) => q.lt(q.field("windowStart"), cutoff))
        .collect();

    for (const record of oldRecords) {
        await ctx.db.delete(record._id);
    }
}
