import { Auth } from "convex/server";
import { QueryCtx, MutationCtx } from "../_generated/server";
import { Id } from "../_generated/dataModel";

export type UserRole = "PUBLIC" | "USER" | "STAFF" | "ADMIN";

/**
 * Get the current authenticated user
 */
export async function getCurrentUser(ctx: QueryCtx | MutationCtx) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
        return null;
    }

    const user = await ctx.db
        .query("users")
        .withIndex("email", (q) => q.eq("email", identity.email!))
        .first();

    return user;
}

/**
 * Require authentication - throws if not authenticated
 */
export async function requireAuth(ctx: QueryCtx | MutationCtx) {
    const user = await getCurrentUser(ctx);
    if (!user) {
        throw new Error("Authentication required");
    }
    return user;
}

/**
 * Require specific role - throws if user doesn't have required role
 */
export async function requireRole(
    ctx: QueryCtx | MutationCtx,
    allowedRoles: UserRole[]
) {
    const user = await requireAuth(ctx);
    if (!allowedRoles.includes(user.role)) {
        throw new Error(
            `Insufficient permissions. Required: ${allowedRoles.join(", ")}`
        );
    }
    return user;
}

/**
 * Check if user has specific role
 */
export async function hasRole(
    ctx: QueryCtx | MutationCtx,
    roles: UserRole[]
): Promise<boolean> {
    const user = await getCurrentUser(ctx);
    if (!user) return false;
    return roles.includes(user.role);
}

/**
 * Check if user is staff or admin
 */
export async function isStaffOrAdmin(
    ctx: QueryCtx | MutationCtx
): Promise<boolean> {
    return hasRole(ctx, ["STAFF", "ADMIN"]);
}

/**
 * Check if user is admin
 */
export async function isAdmin(ctx: QueryCtx | MutationCtx): Promise<boolean> {
    return hasRole(ctx, ["ADMIN"]);
}

/**
 * Check if user can access complaint
 * - Public/anonymous: only via tracking code
 * - User: own complaints
 * - Staff: complaints in their department
 * - Admin: all complaints
 */
export async function canAccessComplaint(
    ctx: QueryCtx | MutationCtx,
    complaintId: Id<"complaints">
): Promise<boolean> {
    const user = await getCurrentUser(ctx);
    const complaint = await ctx.db.get(complaintId);

    if (!complaint) return false;

    // Admin can access everything
    if (user?.role === "ADMIN") return true;

    // Staff can access complaints in their department
    if (user?.role === "STAFF" && user.departmentId === complaint.departmentId) {
        return true;
    }

    // Users can access their own complaints
    if (user && complaint.createdByUserId === user._id) {
        return true;
    }

    return false;
}
