import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireRole, getCurrentUser } from "./lib/auth";
import { createAuditLog } from "./lib/audit";

/**
 * List all active departments (public)
 * Returns a list of active departments
 */
export const listDepartments = query({
    args: {},
    handler: async (ctx) => {
        const departments = await ctx.db
            .query("departments")
            .withIndex("by_active", (q) => q.eq("active", true))
            .collect();
        return departments;
    },
});

/**
 * List all departments including inactive (admin only)
 */
export const listAllDepartments = query({
    args: {},
    handler: async (ctx) => {
        await requireRole(ctx, ["ADMIN"]);
        return await ctx.db.query("departments").collect();
    },
});

/**
 * Create a new department (admin only)
 */
export const createDepartment = mutation({
    args: {
        name: v.string(),
        inboxEmail: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const user = await requireRole(ctx, ["ADMIN"]);

        const departmentId = await ctx.db.insert("departments", {
            name: args.name,
            inboxEmail: args.inboxEmail,
            active: true,
            createdAt: Date.now(),
        });

        await createAuditLog(ctx, {
            actorUserId: user._id,
            action: "CREATE_DEPARTMENT",
            entityType: "department",
            entityId: departmentId,
            afterSnapshot: { name: args.name },
        });

        return departmentId;
    },
});

/**
 * Update department (admin only)
 */
export const updateDepartment = mutation({
    args: {
        departmentId: v.id("departments"),
        name: v.optional(v.string()),
        inboxEmail: v.optional(v.string()),
        active: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const user = await requireRole(ctx, ["ADMIN"]);

        const department = await ctx.db.get(args.departmentId);
        if (!department) {
            throw new Error("Department not found");
        }

        const updates: any = {};
        if (args.name !== undefined) updates.name = args.name;
        if (args.inboxEmail !== undefined) updates.inboxEmail = args.inboxEmail;
        if (args.active !== undefined) updates.active = args.active;

        await ctx.db.patch(args.departmentId, updates);

        await createAuditLog(ctx, {
            actorUserId: user._id,
            action: "UPDATE_DEPARTMENT",
            entityType: "department",
            entityId: args.departmentId,
            beforeSnapshot: department,
            afterSnapshot: { ...department, ...updates },
        });

        return { success: true };
    },
});
