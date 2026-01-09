import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireRole, getCurrentUser } from "./lib/auth";
import { createAuditLog } from "./lib/audit";

/**
 * Get current user profile
 */
export const getCurrentUserProfile = query({
    args: {},
    handler: async (ctx) => {
        const user = await getCurrentUser(ctx);
        if (!user) return null;

        const department = user.departmentId
            ? await ctx.db.get(user.departmentId)
            : null;

        return {
            ...user,
            department,
        };
    },
});

/**
 * List all users (admin/staff only)
 */
export const listUsers = query({
    args: {},
    handler: async (ctx) => {
        await requireRole(ctx, ["STAFF", "ADMIN"]);
        const users = await ctx.db.query("users").collect();

        // Enrich with department info
        const enriched = await Promise.all(
            users.map(async (user) => {
                const department = user.departmentId
                    ? await ctx.db.get(user.departmentId)
                    : null;
                return {
                    ...user,
                    departmentName: department?.name,
                };
            })
        );

        return enriched;
    },
});

/**
 * Update user role (admin only)
 */
export const updateUserRole = mutation({
    args: {
        userId: v.id("users"),
        role: v.union(
            v.literal("PUBLIC"),
            v.literal("USER"),
            v.literal("STAFF"),
            v.literal("ADMIN")
        ),
    },
    handler: async (ctx, args) => {
        const admin = await requireRole(ctx, ["ADMIN"]);

        const user = await ctx.db.get(args.userId);
        if (!user) {
            throw new Error("User not found");
        }

        const oldRole = user.role;

        await ctx.db.patch(args.userId, {
            role: args.role,
        });

        await createAuditLog(ctx, {
            actorUserId: admin._id,
            action: "UPDATE_USER_ROLE",
            entityType: "user",
            entityId: args.userId,
            beforeSnapshot: { role: oldRole },
            afterSnapshot: { role: args.role },
        });

        return { success: true };
    },
});

/**
 * Assign user to department (admin only)
 */
export const assignUserToDepartment = mutation({
    args: {
        userId: v.id("users"),
        departmentId: v.optional(v.id("departments")),
    },
    handler: async (ctx, args) => {
        const admin = await requireRole(ctx, ["ADMIN"]);

        const user = await ctx.db.get(args.userId);
        if (!user) {
            throw new Error("User not found");
        }

        if (args.departmentId) {
            const department = await ctx.db.get(args.departmentId);
            if (!department) {
                throw new Error("Department not found");
            }
        }

        await ctx.db.patch(args.userId, {
            departmentId: args.departmentId,
        });

        await createAuditLog(ctx, {
            actorUserId: admin._id,
            action: "ASSIGN_USER_TO_DEPARTMENT",
            entityType: "user",
            entityId: args.userId,
            afterSnapshot: { departmentId: args.departmentId },
        });

        return { success: true };
    },
});

/**
 * Create or update user on sign in
 */
export const upsertUser = mutation({
    args: {
        email: v.string(),
        name: v.optional(v.string()),
        image: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query("users")
            .withIndex("email", (q) => q.eq("email", args.email))
            .first();

        if (existing) {
            // Update existing user
            await ctx.db.patch(existing._id, {
                name: args.name || existing.name,
                image: args.image || existing.image,
            });
            return existing._id;
        }

        // Create new user with USER role by default
        const userId = await ctx.db.insert("users", {
            email: args.email,
            name: args.name,
            image: args.image,
            role: "USER",
            createdAt: Date.now(),
        });

        return userId;
    },
});
