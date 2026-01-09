import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,
  // Users table - stores all authenticated users
  users: defineTable({
    name: v.optional(v.string()),
    email: v.string(),
    emailVerified: v.optional(v.number()),
    image: v.optional(v.string()),
    role: v.union(
      v.literal("PUBLIC"),
      v.literal("USER"),
      v.literal("STAFF"),
      v.literal("ADMIN")
    ),
    departmentId: v.optional(v.id("departments")),
    createdAt: v.number(),
  })
    .index("email", ["email"])
    .index("by_role", ["role"])
    .index("by_department", ["departmentId"]),

  // Departments table
  departments: defineTable({
    name: v.string(),
    inboxEmail: v.optional(v.string()),
    active: v.boolean(),
    createdAt: v.number(),
  }).index("by_active", ["active"]),

  // Complaints table - main ticket records
  complaints: defineTable({
    trackingCodeHash: v.string(), // SHA-256 hash of the tracking code
    createdAt: v.number(),
    createdByUserId: v.optional(v.id("users")),
    isAnonymous: v.boolean(),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    title: v.string(),
    description: v.string(),
    category: v.string(),
    departmentId: v.id("departments"),
    status: v.union(
      v.literal("NEW"),
      v.literal("IN_REVIEW"),
      v.literal("NEEDS_INFO"),
      v.literal("RESOLVED"),
      v.literal("REJECTED")
    ),
    priority: v.union(
      v.literal("LOW"),
      v.literal("MEDIUM"),
      v.literal("HIGH"),
      v.literal("URGENT")
    ),
    assignedToUserId: v.optional(v.id("users")),
    lastUpdatedAt: v.number(),
    location: v.optional(v.string()),
  })
    .index("by_tracking_code_hash", ["trackingCodeHash"])
    .index("by_status", ["status"])
    .index("by_department", ["departmentId"])
    .index("by_created_at", ["createdAt"])
    .index("by_assigned_to", ["assignedToUserId"])
    .index("by_status_and_created", ["status", "createdAt"]),

  // Complaint updates - timeline of changes
  complaintUpdates: defineTable({
    complaintId: v.id("complaints"),
    createdAt: v.number(),
    actorUserId: v.optional(v.id("users")),
    type: v.union(
      v.literal("CREATED"),
      v.literal("STATUS_CHANGE"),
      v.literal("PRIORITY_CHANGE"),
      v.literal("ASSIGNED"),
      v.literal("NOTE_ADDED"),
      v.literal("INFO_REQUESTED")
    ),
    publicMessage: v.optional(v.string()),
    internalNote: v.optional(v.string()),
    statusFrom: v.optional(v.string()),
    statusTo: v.optional(v.string()),
    priorityFrom: v.optional(v.string()),
    priorityTo: v.optional(v.string()),
  }).index("by_complaint", ["complaintId", "createdAt"]),

  // Attachments metadata
  attachments: defineTable({
    complaintId: v.id("complaints"),
    storageId: v.string(), // Convex storage ID
    filename: v.string(),
    mimeType: v.string(),
    size: v.number(),
    createdAt: v.number(),
    uploadedByUserId: v.optional(v.id("users")),
  }).index("by_complaint", ["complaintId"]),

  // Audit logs - immutable record of all privileged actions
  auditLogs: defineTable({
    createdAt: v.number(),
    actorUserId: v.optional(v.id("users")),
    action: v.string(),
    entityType: v.string(),
    entityId: v.string(),
    beforeSnapshot: v.optional(v.string()), // JSON string
    afterSnapshot: v.optional(v.string()), // JSON string
    ipAddress: v.optional(v.string()),
    userAgent: v.optional(v.string()),
  })
    .index("by_created_at", ["createdAt"])
    .index("by_actor", ["actorUserId"])
    .index("by_entity", ["entityType", "entityId"]),

  // Email outbox for dev/mock emails
  emailOutbox: defineTable({
    createdAt: v.number(),
    to: v.string(),
    subject: v.string(),
    body: v.string(),
    status: v.union(v.literal("PENDING"), v.literal("SENT"), v.literal("FAILED")),
    sentAt: v.optional(v.number()),
    error: v.optional(v.string()),
  }).index("by_status", ["status"]),

  // Rate limiting table
  rateLimits: defineTable({
    identifier: v.string(), // IP address or session ID
    action: v.string(), // e.g., "submit_complaint"
    attempts: v.number(),
    windowStart: v.number(),
    lastAttempt: v.number(),
  }).index("by_identifier_action", ["identifier", "action"]),
});
