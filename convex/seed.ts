import { internalMutation } from "./_generated/server";
import { v } from "convex/values";

/**
 * Seed the database with initial data
 * Run with: npx convex run seed:seedDatabase --admin-email "admin@example.com"
 */
export const seedDatabase = internalMutation({
    args: {
        adminEmail: v.string(),
    },
    handler: async (ctx, args) => {
        // Check if already seeded
        const existingDepts = await ctx.db.query("departments").first();
        if (existingDepts) {
            console.log("Database already seeded");
            return { message: "Database already seeded" };
        }

        // Create departments
        const departments = [
            {
                name: "Human Resources",
                inboxEmail: "hr@example.com",
                active: true,
                createdAt: Date.now(),
            },
            {
                name: "Finance",
                inboxEmail: "finance@example.com",
                active: true,
                createdAt: Date.now(),
            },
            {
                name: "IT Support",
                inboxEmail: "it@example.com",
                active: true,
                createdAt: Date.now(),
            },
            {
                name: "Operations",
                inboxEmail: "ops@example.com",
                active: true,
                createdAt: Date.now(),
            },
            {
                name: "Compliance",
                inboxEmail: "compliance@example.com",
                active: true,
                createdAt: Date.now(),
            },
        ];

        const deptIds = [];
        for (const dept of departments) {
            const id = await ctx.db.insert("departments", dept);
            deptIds.push(id);
            console.log(`Created department: ${dept.name}`);
        }

        // Create admin user
        const adminUser = await ctx.db.insert("users", {
            email: args.adminEmail,
            name: "System Administrator",
            role: "ADMIN",
            createdAt: Date.now(),
        });
        console.log(`Created admin user: ${args.adminEmail}`);

        // Create a sample staff user
        const staffUser = await ctx.db.insert("users", {
            email: "staff@example.com",
            name: "Staff Member",
            role: "STAFF",
            departmentId: deptIds[0], // Assign to HR
            createdAt: Date.now(),
        });
        console.log("Created sample staff user: staff@example.com");

        return {
            message: "Database seeded successfully",
            departmentsCreated: departments.length,
            adminEmail: args.adminEmail,
        };
    },
});
