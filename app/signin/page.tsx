"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Shield, Mail, ArrowRight, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function SignInPage() {
    const { signIn } = useAuthActions();
    const [step, setStep] = useState<"email" | "code">("email");
    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSendCode = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");
        try {
            await signIn("resend", { email });
            setStep("code");
        } catch (err) {
            setError("Failed to send code. Please try again.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyCode = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");
        try {
            await signIn("resend", { email, code });
            // Redirect happens automatically
        } catch (err) {
            setError("Invalid code. Please try again.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-8">
                <Link href="/" className="inline-flex items-center space-x-2 justify-center">
                    <Shield className="h-10 w-10 text-blue-600" />
                    <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        Complaints Portal
                    </span>
                </Link>
                <h2 className="mt-6 text-3xl font-bold text-gray-900">
                    Sign in to your account
                </h2>
                <p className="mt-2 text-gray-600">
                    Access the dashboard to manage complaints
                </p>
            </div>

            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <Card className="shadow-xl">
                    <CardHeader>
                        <CardTitle>{step === "email" ? "Enter your email" : "Verify your email"}</CardTitle>
                        <CardDescription>
                            {step === "email"
                                ? "We'll send you a verification code to sign in"
                                : `Enter the code sent to ${email}`}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {error && (
                            <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm mb-4">
                                {error}
                            </div>
                        )}

                        {step === "email" ? (
                            <form onSubmit={handleSendCode} className="space-y-4">
                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                                        Email address
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="name@organization.com"
                                            className="pl-10"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            required
                                            autoFocus
                                        />
                                    </div>
                                </div>
                                <Button type="submit" className="w-full" disabled={isLoading}>
                                    {isLoading ? "Sending code..." : "Send Code"}
                                    {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
                                </Button>
                            </form>
                        ) : (
                            <form onSubmit={handleVerifyCode} className="space-y-4">
                                <div>
                                    <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-1">
                                        Verification Code
                                    </label>
                                    <div className="relative">
                                        <CheckCircle className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                                        <Input
                                            id="code"
                                            type="text"
                                            placeholder="123456"
                                            className="pl-10 tracking-widest text-lg"
                                            value={code}
                                            onChange={(e) => setCode(e.target.value)}
                                            required
                                            autoFocus
                                            maxLength={8}
                                        />
                                    </div>
                                </div>
                                <Button type="submit" className="w-full" disabled={isLoading}>
                                    {isLoading ? "Verifying..." : "Verify & Sign In"}
                                </Button>
                                <button
                                    type="button"
                                    onClick={() => setStep("email")}
                                    className="w-full text-sm text-gray-500 hover:text-gray-700 mt-4"
                                >
                                    Change email address
                                </button>
                            </form>
                        )}
                    </CardContent>
                    <CardFooter className="bg-gray-50 border-t p-4 text-center text-xs text-gray-500">
                        By signing in, you agree to our Terms of Service and Privacy Policy.
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
