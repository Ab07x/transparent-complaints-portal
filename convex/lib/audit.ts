import { MutationCtx } from "../_generated/server";
import { Id } from "../_generated/dataModel";

/**
 * Create an audit log entry
 * This is an internal function - never exposed to clients
 */
export async function createAuditLog(
    ctx: MutationCtx,
    args: {
        actorUserId?: Id<"users">;
        action: string;
        entityType: string;
        entityId: string;
        beforeSnapshot?: any;
        afterSnapshot?: any;
        ipAddress?: string;
        userAgent?: string;
    }
) {
    await ctx.db.insert("auditLogs", {
        createdAt: Date.now(),
        actorUserId: args.actorUserId,
        action: args.action,
        entityType: args.entityType,
        entityId: args.entityId,
        beforeSnapshot: args.beforeSnapshot
            ? JSON.stringify(args.beforeSnapshot)
            : undefined,
        afterSnapshot: args.afterSnapshot
            ? JSON.stringify(args.afterSnapshot)
            : undefined,
        ipAddress: args.ipAddress,
        userAgent: args.userAgent,
    });
}

/**
 * Create a redacted snapshot for audit logs
 * Removes sensitive fields like contact info for anonymous complaints
 */
export function createSnapshot(data: any, redactSensitive: boolean = false) {
    if (!data) return undefined;

    const snapshot = { ...data };

    if (redactSensitive) {
        delete snapshot.contactEmail;
        delete snapshot.contactPhone;
        delete snapshot.trackingCodeHash;
    }

    return snapshot;
}
