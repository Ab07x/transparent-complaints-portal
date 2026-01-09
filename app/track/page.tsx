"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Search, Shield } from "lucide-react";

export default function TrackComplaintPage() {
    const [trackingCode, setTrackingCode] = useState("");
    const router = useRouter();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (trackingCode.trim()) {
            router.push(`/ticket/${trackingCode.trim().toUpperCase()}`);
        }
    };

    return (
        <div className="min-h-screen py-12">
            <div className="max-w-2xl mx-auto px-4">
                <div className="mb-8">
                    <Link href="/">
                        <Button variant="ghost" className="mb-4">
                            ← Back to Home
                        </Button>
                    </Link>
                    <div className="flex items-center space-x-3 mb-4">
                        <Search className="h-10 w-10 text-blue-600" />
                        <h1 className="text-4xl font-bold text-gray-900">Track Your Complaint</h1>
                    </div>
                    <p className="text-gray-600 text-lg">
                        Enter your tracking code to view the current status and timeline of your complaint.
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Enter Tracking Code</CardTitle>
                        <CardDescription>
                            Your tracking code is a 32-character code provided when you submitted your complaint
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <Input
                                    value={trackingCode}
                                    onChange={(e) => setTrackingCode(e.target.value.toUpperCase())}
                                    placeholder="Enter your 32-character tracking code"
                                    className="font-mono text-lg"
                                    maxLength={32}
                                    required
                                />
                                <p className="text-xs text-gray-500 mt-2">
                                    Example: A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6
                                </p>
                            </div>

                            <Button type="submit" className="w-full" size="lg">
                                Track Complaint
                            </Button>
                        </form>

                        <div className="mt-6 pt-6 border-t">
                            <h3 className="font-semibold text-sm text-gray-700 mb-2">
                                Don't have a tracking code?
                            </h3>
                            <p className="text-sm text-gray-600 mb-4">
                                If you submitted your complaint with an email address, check your inbox for the confirmation email containing your tracking code.
                            </p>
                            <Link href="/submit">
                                <Button variant="outline" className="w-full">
                                    Submit a New Complaint
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>

                <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
                    <div className="flex items-start space-x-3">
                        <Shield className="h-6 w-6 text-blue-600 mt-0.5" />
                        <div>
                            <h3 className="font-semibold text-blue-900 mb-2">Privacy & Security</h3>
                            <p className="text-sm text-blue-800">
                                Your tracking code is the only way to access your complaint details. Keep it secure and do not share it with anyone you don't trust.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
