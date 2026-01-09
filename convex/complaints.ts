import { mutation, query, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUser, requireRole, canAccessComplaint } from "./lib/auth";
import { generateTrackingCode, hashTrackingCode, isValidTrackingCode } from "./lib/trackingCode";
import { createAuditLog } from "./lib/audit";
import { checkRateLimit } from "./lib/rateLimit";
import { api } from "./_generated/api";
import { Id } from "./_generated/dataModel";

/**
 * Submit a new complaint (public - no auth required)
 */
export const createComplaint = mutation({
    args: {
        isAnonymous: v.boolean(),
        contactEmail: v.optional(v.string()),
        contactPhone: v.optional(v.string()),
        title: v.string(),
        description: v.string(),
        category: v.string(),
        departmentId: v.id("departments"),
        location: v.optional(v.string()),
        clientIdentifier: v.string(), // IP or session ID for rate limiting
    },
    handler: async (ctx, args) => {
        // Rate limiting check
        const allowed = await checkRateLimit(
            ctx,
            args.clientIdentifier,
            "submit_complaint"
        );
        if (!allowed) {
            throw new Error(
                "Rate limit exceeded. Please try again later."
            );
        }

        // Input validation
        if (args.title.length < 5 || args.title.length > 200) {
            throw new Error("Title must be between 5 and 200 characters");
        }
        if (args.description.length < 20 || args.description.length > 5000) {
            throw new Error("Description must be between 20 and 5000 characters");
        }

        // Verify department exists
        const department = await ctx.db.get(args.departmentId);
        if (!department || !department.active) {
            throw new Error("Invalid or inactive department");
        }

        // Get current user if authenticated
        const user = await getCurrentUser(ctx);

        // Generate tracking code
        const trackingCode = generateTrackingCode();
        const trackingCodeHash = await hashTrackingCode(trackingCode);

        const now = Date.now();

        // Create complaint
        const complaintId = await ctx.db.insert("complaints", {
            trackingCodeHash,
            createdAt: now,
            createdByUserId: user?._id,
            isAnonymous: args.isAnonymous,
            contactEmail: args.isAnonymous ? undefined : args.contactEmail,
            contactPhone: args.isAnonymous ? undefined : args.contactPhone,
            title: args.title,
            description: args.description,
            category: args.category,
            departmentId: args.departmentId,
            status: "NEW",
            priority: "MEDIUM",
            lastUpdatedAt: now,
            location: args.location,
        });

        // Create initial update record
        await ctx.db.insert("complaintUpdates", {
            complaintId,
            createdAt: now,
            actorUserId: user?._id,
            type: "CREATED",
            publicMessage: "Complaint submitted successfully",
        });

        // Create audit log
        await createAuditLog(ctx, {
            actorUserId: user?._id,
            action: "CREATE_COMPLAINT",
            entityType: "complaint",
            entityId: complaintId,
            afterSnapshot: {
                title: args.title,
                category: args.category,
                status: "NEW",
                isAnonymous: args.isAnonymous,
            },
        });

        // Schedule email notifications
        if (department.inboxEmail) {
            await ctx.scheduler.runAfter(0, api.emails.sendEmail, {
                to: department.inboxEmail,
                subject: `New Complaint: ${args.title}`,
                body: `
          <h2>New Complaint Received</h2>
          <p><strong>Title:</strong> ${args.title}</p>
          <p><strong>Category:</strong> ${args.category}</p>
          <p><strong>Department:</strong> ${department.name}</p>
          <p><strong>Status:</strong> NEW</p>
          <p>Please log in to the portal to review this complaint.</p>
        `,
            });
        }

        // Send confirmation email to complainant if email provided
        if (!args.isAnonymous && args.contactEmail) {
            const trackingUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/ticket/${trackingCode}`;
            await ctx.scheduler.runAfter(0, api.emails.sendEmail, {
                to: args.contactEmail,
                subject: `Complaint Received: ${args.title}`,
                body: `
          <h2>Thank you for your submission</h2>
          <p>We have received your complaint and will review it shortly.</p>
          <p><strong>Title:</strong> ${args.title}</p>
          <p><strong>Tracking Code:</strong> ${trackingCode}</p>
          <p>Track your complaint: <a href="${trackingUrl}">${trackingUrl}</a></p>
        `,
            });
        }

        return {
            complaintId,
            trackingCode, // Only returned once - must be saved by user
        };
    },
});

/**
 * Get complaint by tracking code (public)
 */
export const getComplaintByTrackingCode = query({
    args: {
        trackingCode: v.string(),
    },
    handler: async (ctx, args) => {
        if (!isValidTrackingCode(args.trackingCode)) {
            return null;
        }

        const hash = await hashTrackingCode(args.trackingCode);
        const complaint = await ctx.db
            .query("complaints")
            .withIndex("by_tracking_code_hash", (q) => q.eq("trackingCodeHash", hash))
            .first();

        if (!complaint) {
            return null;
        }

        // Get department info
        const department = await ctx.db.get(complaint.departmentId);

        // Get public updates only
        const updates = await ctx.db
            .query("complaintUpdates")
            .withIndex("by_complaint", (q) => q.eq("complaintId", complaint._id))
            .order("desc")
            .collect();

        // Return only safe, public fields
        return {
            id: complaint._id,
            title: complaint.title,
            category: complaint.category,
            department: department?.name,
            status: complaint.status,
            priority: complaint.priority,
            createdAt: complaint.createdAt,
            lastUpdatedAt: complaint.lastUpdatedAt,
            location: complaint.location,
            updates: updates
                .filter((u) => u.publicMessage)
                .map((u) => ({
                    createdAt: u.createdAt,
                    type: u.type,
                    message: u.publicMessage,
                })),
        };
    },
});

/**
 * Get complaint by ID (requires authorization)
 */
export const getComplaintById = query({
    args: {
        complaintId: v.id("complaints"),
    },
    handler: async (ctx, args) => {
        const hasAccess = await canAccessComplaint(ctx, args.complaintId);
        if (!hasAccess) {
            throw new Error("Access denied");
        }

        const complaint = await ctx.db.get(args.complaintId);
        if (!complaint) {
            return null;
        }

        // Get related data
        const department = await ctx.db.get(complaint.departmentId);
        const assignedTo = complaint.assignedToUserId
            ? await ctx.db.get(complaint.assignedToUserId)
            : null;
        const createdBy = complaint.createdByUserId
            ? await ctx.db.get(complaint.createdByUserId)
            : null;

        // Get all updates
        const updates = await ctx.db
            .query("complaintUpdates")
            .withIndex("by_complaint", (q) => q.eq("complaintId", complaint._id))
            .order("desc")
            .collect();

        // Get attachments
        const attachments = await ctx.db
            .query("attachments")
            .withIndex("by_complaint", (q) => q.eq("complaintId", complaint._id))
            .collect();

        return {
            ...complaint,
            department,
            assignedTo,
            createdBy,
            updates,
            attachments,
        };
    },
});

/**
 * List complaints (staff/admin only)
 */
export const listComplaints = query({
    args: {
        status: v.optional(v.string()),
        departmentId: v.optional(v.id("departments")),
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const user = await requireRole(ctx, ["STAFF", "ADMIN"]);

        let query: any = ctx.db.query("complaints");

        // Apply filters
        if (args.status) {
            query = query.withIndex("by_status", (q: any) => q.eq("status", args.status));
        } else {
            query = query.withIndex("by_created_at");
        }

        let complaints = await query.order("desc").take(args.limit || 50);

        // Filter by department for staff users
        if (user.role === "STAFF" && user.departmentId) {
            complaints = complaints.filter((c: any) => c.departmentId === user.departmentId);
        } else if (args.departmentId) {
            complaints = complaints.filter((c: any) => c.departmentId === args.departmentId);
        }

        // Enrich with department info
        const enriched = await Promise.all(
            complaints.map(async (complaint: any) => {
                const department = (await ctx.db.get(complaint.departmentId)) as any;
                const assignedTo = complaint.assignedToUserId
                    ? ((await ctx.db.get(complaint.assignedToUserId)) as any)
                    : null;
                return {
                    ...complaint,
                    departmentName: department?.name,
                    assignedToName: assignedTo?.name,
                };
            })
        );

        return enriched;
    },
});

/**
 * Update complaint status (staff/admin only)
 */
export const updateComplaintStatus = mutation({
    args: {
        complaintId: v.id("complaints"),
        newStatus: v.union(
            v.literal("NEW"),
            v.literal("IN_REVIEW"),
            v.literal("NEEDS_INFO"),
            v.literal("RESOLVED"),
            v.literal("REJECTED")
        ),
        publicMessage: v.optional(v.string()),
        internalNote: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const user = await requireRole(ctx, ["STAFF", "ADMIN"]);

        // Check access
        const hasAccess = await canAccessComplaint(ctx, args.complaintId);
        if (!hasAccess) {
            throw new Error("Access denied");
        }

        const complaint = await ctx.db.get(args.complaintId);
        if (!complaint) {
            throw new Error("Complaint not found");
        }

        const oldStatus = complaint.status;
        const now = Date.now();

        // Update complaint
        await ctx.db.patch(args.complaintId, {
            status: args.newStatus,
            lastUpdatedAt: now,
        });

        // Create update record
        await ctx.db.insert("complaintUpdates", {
            complaintId: args.complaintId,
            createdAt: now,
            actorUserId: user._id,
            type: "STATUS_CHANGE",
            publicMessage: args.publicMessage,
            internalNote: args.internalNote,
            statusFrom: oldStatus,
            statusTo: args.newStatus,
        });

        // Audit log
        await createAuditLog(ctx, {
            actorUserId: user._id,
            action: "UPDATE_STATUS",
            entityType: "complaint",
            entityId: args.complaintId,
            beforeSnapshot: { status: oldStatus },
            afterSnapshot: { status: args.newStatus },
        });

        // Send notification email if contact email exists
        if (complaint.contactEmail) {
            const trackingUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/track`;
            await ctx.scheduler.runAfter(0, api.emails.sendEmail, {
                to: complaint.contactEmail,
                subject: `Complaint Status Updated: ${complaint.title}`,
                body: `
          <h2>Your Complaint Status Has Been Updated</h2>
          <p><strong>Title:</strong> ${complaint.title}</p>
          <p><strong>Previous Status:</strong> ${oldStatus}</p>
          <p><strong>New Status:</strong> ${args.newStatus}</p>
          ${args.publicMessage ? `<p><strong>Message:</strong> ${args.publicMessage}</p>` : ""}
          <p><a href="${trackingUrl}">Track your complaint</a></p>
        `,
            });
        }

        return { success: true };
    },
});

/**
 * Assign complaint to staff member (staff/admin only)
 */
export const assignComplaint = mutation({
    args: {
        complaintId: v.id("complaints"),
        assignedToUserId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const user = await requireRole(ctx, ["STAFF", "ADMIN"]);

        const hasAccess = await canAccessComplaint(ctx, args.complaintId);
        if (!hasAccess) {
            throw new Error("Access denied");
        }

        const assignee = await ctx.db.get(args.assignedToUserId);
        if (!assignee || (assignee.role !== "STAFF" && assignee.role !== "ADMIN")) {
            throw new Error("Invalid assignee");
        }

        const now = Date.now();

        await ctx.db.patch(args.complaintId, {
            assignedToUserId: args.assignedToUserId,
            lastUpdatedAt: now,
        });

        await ctx.db.insert("complaintUpdates", {
            complaintId: args.complaintId,
            createdAt: now,
            actorUserId: user._id,
            type: "ASSIGNED",
            internalNote: `Assigned to ${assignee.name || assignee.email}`,
        });

        await createAuditLog(ctx, {
            actorUserId: user._id,
            action: "ASSIGN_COMPLAINT",
            entityType: "complaint",
            entityId: args.complaintId,
            afterSnapshot: { assignedTo: assignee.email },
        });

        return { success: true };
    },
});

/**
 * Add note to complaint (staff/admin only)
 */
export const addNote = mutation({
    args: {
        complaintId: v.id("complaints"),
        publicMessage: v.optional(v.string()),
        internalNote: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const user = await requireRole(ctx, ["STAFF", "ADMIN"]);

        const hasAccess = await canAccessComplaint(ctx, args.complaintId);
        if (!hasAccess) {
            throw new Error("Access denied");
        }

        if (!args.publicMessage && !args.internalNote) {
            throw new Error("Must provide either public message or internal note");
        }

        const now = Date.now();

        await ctx.db.patch(args.complaintId, {
            lastUpdatedAt: now,
        });

        await ctx.db.insert("complaintUpdates", {
            complaintId: args.complaintId,
            createdAt: now,
            actorUserId: user._id,
            type: "NOTE_ADDED",
            publicMessage: args.publicMessage,
            internalNote: args.internalNote,
        });

        await createAuditLog(ctx, {
            actorUserId: user._id,
            action: "ADD_NOTE",
            entityType: "complaint",
            entityId: args.complaintId,
        });

        return { success: true };
    },
});

/**
 * Update complaint priority (staff/admin only)
 */
export const updatePriority = mutation({
    args: {
        complaintId: v.id("complaints"),
        newPriority: v.union(
            v.literal("LOW"),
            v.literal("MEDIUM"),
            v.literal("HIGH"),
            v.literal("URGENT")
        ),
    },
    handler: async (ctx, args) => {
        const user = await requireRole(ctx, ["STAFF", "ADMIN"]);

        const hasAccess = await canAccessComplaint(ctx, args.complaintId);
        if (!hasAccess) {
            throw new Error("Access denied");
        }

        const complaint = await ctx.db.get(args.complaintId);
        if (!complaint) {
            throw new Error("Complaint not found");
        }

        const oldPriority = complaint.priority;
        const now = Date.now();

        await ctx.db.patch(args.complaintId, {
            priority: args.newPriority,
            lastUpdatedAt: now,
        });

        await ctx.db.insert("complaintUpdates", {
            complaintId: args.complaintId,
            createdAt: now,
            actorUserId: user._id,
            type: "PRIORITY_CHANGE",
            internalNote: `Priority changed from ${oldPriority} to ${args.newPriority}`,
            priorityFrom: oldPriority,
            priorityTo: args.newPriority,
        });

        await createAuditLog(ctx, {
            actorUserId: user._id,
            action: "UPDATE_PRIORITY",
            entityType: "complaint",
            entityId: args.complaintId,
            beforeSnapshot: { priority: oldPriority },
            afterSnapshot: { priority: args.newPriority },
        });

        return { success: true };
    },
});

/**
 * Get complaint statistics (staff/admin only)
 */
export const getStatistics = query({
    args: {},
    handler: async (ctx) => {
        const user = await requireRole(ctx, ["STAFF", "ADMIN"]);

        let allComplaints = await ctx.db.query("complaints").collect();

        // Filter by department for staff
        if (user.role === "STAFF" && user.departmentId) {
            allComplaints = allComplaints.filter(
                (c) => c.departmentId === user.departmentId
            );
        }

        const stats = {
            total: allComplaints.length,
            new: allComplaints.filter((c) => c.status === "NEW").length,
            inReview: allComplaints.filter((c) => c.status === "IN_REVIEW").length,
            needsInfo: allComplaints.filter((c) => c.status === "NEEDS_INFO").length,
            resolved: allComplaints.filter((c) => c.status === "RESOLVED").length,
            rejected: allComplaints.filter((c) => c.status === "REJECTED").length,
            urgent: allComplaints.filter((c) => c.priority === "URGENT").length,
            high: allComplaints.filter((c) => c.priority === "HIGH").length,
        };

        return stats;
    },
});
