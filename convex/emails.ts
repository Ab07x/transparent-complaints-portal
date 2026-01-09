import { action, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

/**
 * Send an email (action - can make external API calls)
 */
export const sendEmail = action({
    args: {
        to: v.string(),
        subject: v.string(),
        body: v.string(),
    },
    handler: async (ctx, args) => {
        const isDev = process.env.NODE_ENV !== "production";

        if (isDev) {
            // Development mode - log to console and save to emailOutbox
            console.log("📧 [DEV EMAIL]");
            console.log(`To: ${args.to}`);
            console.log(`Subject: ${args.subject}`);
            console.log(`Body:\n${args.body}`);
            console.log("---");

            await ctx.runMutation(internal.emails.saveToOutbox, {
                to: args.to,
                subject: args.subject,
                body: args.body,
                status: "SENT",
            });

            return { success: true, mode: "dev" };
        }

        // Production mode - use Resend
        const resendApiKey = process.env.RESEND_API_KEY;
        if (!resendApiKey) {
            console.error("RESEND_API_KEY not configured");
            await ctx.runMutation(internal.emails.saveToOutbox, {
                to: args.to,
                subject: args.subject,
                body: args.body,
                status: "FAILED",
            });
            return { success: false, error: "Email service not configured" };
        }

        try {
            const response = await fetch("https://api.resend.com/emails", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${resendApiKey}`,
                },
                body: JSON.stringify({
                    from: process.env.AUTH_EMAIL_FROM || "onboarding@resend.dev",
                    to: args.to,
                    subject: args.subject,
                    html: args.body,
                }),
            });

            if (!response.ok) {
                throw new Error(`Resend API error: ${response.statusText}`);
            }

            await ctx.runMutation(internal.emails.saveToOutbox, {
                to: args.to,
                subject: args.subject,
                body: args.body,
                status: "SENT",
            });

            return { success: true, mode: "production" };
        } catch (error) {
            console.error("Failed to send email:", error);
            await ctx.runMutation(internal.emails.saveToOutbox, {
                to: args.to,
                subject: args.subject,
                body: args.body,
                status: "FAILED",
            });
            return { success: false, error: String(error) };
        }
    },
});

/**
 * Internal mutation to save email to outbox
 */
export const saveToOutbox = internalMutation({
    args: {
        to: v.string(),
        subject: v.string(),
        body: v.string(),
        status: v.union(v.literal("SENT"), v.literal("FAILED")),
    },
    handler: async (ctx, args) => {
        await ctx.db.insert("emailOutbox", {
            createdAt: Date.now(),
            to: args.to,
            subject: args.subject,
            body: args.body,
            status: args.status,
            sentAt: args.status === "SENT" ? Date.now() : undefined,
        });
    },
});

/**
 * Email templates
 */
export function getNewComplaintEmail(args: {
    trackingCode?: string;
    title: string;
    category: string;
    department: string;
}): { subject: string; body: string } {
    return {
        subject: `New Complaint Submitted: ${args.title}`,
        body: `
      <h2>New Complaint Received</h2>
      <p><strong>Title:</strong> ${args.title}</p>
      <p><strong>Category:</strong> ${args.category}</p>
      <p><strong>Department:</strong> ${args.department}</p>
      ${args.trackingCode ? `<p><strong>Tracking Code:</strong> ${args.trackingCode}</p>` : ""}
      <p>Please log in to the portal to review and respond to this complaint.</p>
    `,
    };
}

export function getComplaintConfirmationEmail(args: {
    trackingCode: string;
    title: string;
    trackingUrl: string;
}): { subject: string; body: string } {
    return {
        subject: `Complaint Received: ${args.title}`,
        body: `
      <h2>Thank you for your submission</h2>
      <p>We have received your complaint and will review it shortly.</p>
      <p><strong>Title:</strong> ${args.title}</p>
      <p><strong>Tracking Code:</strong> ${args.trackingCode}</p>
      <p>You can track the status of your complaint using this link:</p>
      <p><a href="${args.trackingUrl}">${args.trackingUrl}</a></p>
    `,
    };
}

export function getStatusUpdateEmail(args: {
    title: string;
    oldStatus: string;
    newStatus: string;
    trackingUrl: string;
}): { subject: string; body: string } {
    return {
        subject: `Complaint Status Updated: ${args.title}`,
        body: `
      <h2>Your Complaint Status Has Been Updated</h2>
      <p><strong>Title:</strong> ${args.title}</p>
      <p><strong>Previous Status:</strong> ${args.oldStatus}</p>
      <p><strong>New Status:</strong> ${args.newStatus}</p>
      <p>View the full details:</p>
      <p><a href="${args.trackingUrl}">${args.trackingUrl}</a></p>
    `,
    };
}
