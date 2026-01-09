import { query } from "./_generated/server";
import { v } from "convex/values";
import { requireRole } from "./lib/auth";

/**
 * List audit logs (admin only)
 */
export const listAuditLogs = query({
    args: {
        entityType: v.optional(v.string()),
        entityId: v.optional(v.string()),
        actorUserId: v.optional(v.id("users")),
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        await requireRole(ctx, ["ADMIN"]);

        let query: any = ctx.db.query("auditLogs");

        if (args.entityType && args.entityId) {
            query = query.withIndex("by_entity", (q: any) =>
                q.eq("entityType", args.entityType!).eq("entityId", args.entityId!)
            );
        } else if (args.actorUserId) {
            query = query.withIndex("by_actor", (q: any) =>
                q.eq("actorUserId", args.actorUserId!)
            );
        } else {
            query = query.withIndex("by_created_at");
        }

        const logs = await query.order("desc").take(args.limit || 100);

        // Enrich with user info
        const enriched = await Promise.all(
            logs.map(async (log: any) => {
                const actor = log.actorUserId ? ((await ctx.db.get(log.actorUserId)) as any) : null;
                return {
                    ...log,
                    actorName: actor?.name || actor?.email || "System",
                    actorEmail: actor?.email,
                };
            })
        );

        return enriched;
    },
});

/**
 * Get audit logs for a specific complaint
 */
export const getComplaintAuditLogs = query({
    args: {
        complaintId: v.id("complaints"),
    },
    handler: async (ctx, args) => {
        await requireRole(ctx, ["STAFF", "ADMIN"]);

        const logs = await ctx.db
            .query("auditLogs")
            .withIndex("by_entity", (q) =>
                q.eq("entityType", "complaint").eq("entityId", args.complaintId)
            )
            .order("desc")
            .collect();

        // Enrich with user info
        const enriched = await Promise.all(
            logs.map(async (log: any) => {
                const actor = log.actorUserId ? ((await ctx.db.get(log.actorUserId)) as any) : null;
                return {
                    ...log,
                    actorName: actor?.name || actor?.email || "System",
                };
            })
        );

        return enriched;
    },
});
