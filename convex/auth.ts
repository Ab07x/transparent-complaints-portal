import GitHub from "@auth/core/providers/github";
import Google from "@auth/core/providers/google";
import Resend from "@auth/core/providers/resend";
import { convexAuth } from "@convex-dev/auth/server";

export const { auth, signIn, signOut, store } = convexAuth({
    providers: [
        Resend({
            from: process.env.AUTH_EMAIL_FROM || "onboarding@resend.dev",
        }),
        // Optional: Add OAuth providers if needed
        // GitHub,
        // Google,
    ],
});
