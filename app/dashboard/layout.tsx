"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Shield, LayoutDashboard, FileText, Users, Settings, LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = useQuery(api.users.getCurrentUserProfile);
    const router = useRouter();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Show loading state while checking auth
    if (user === undefined) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    // Redirect to home if not authenticated or not staff/admin
    if (!user || (user.role !== "STAFF" && user.role !== "ADMIN")) {
        return (
            <div className="min-h-screen flex items-center justify-center px-4">
                <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
                    <Shield className="h-16 w-16 text-red-600 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
                    <p className="text-gray-600 mb-6">
                        You need staff or admin privileges to access the dashboard.
                    </p>
                    <Link href="/">
                        <Button>Return to Home</Button>
                    </Link>
                </div>
            </div>
        );
    }

    const navigation = [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { name: "Complaints", href: "/dashboard/tickets", icon: FileText },
        ...(user.role === "ADMIN"
            ? [
                { name: "Users", href: "/dashboard/users", icon: Users },
                { name: "Audit Logs", href: "/dashboard/audit", icon: Shield },
                { name: "Settings", href: "/dashboard/settings", icon: Settings },
            ]
            : []),
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Top Navigation */}
            <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center space-x-3">
                            <Shield className="h-8 w-8 text-blue-600" />
                            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                Complaints Portal
                            </span>
                            <span className="hidden sm:inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded">
                                {user.role}
                            </span>
                        </div>

                        <div className="flex items-center space-x-4">
                            <div className="hidden md:block text-sm text-gray-700">
                                <span className="font-medium">{user.name || user.email}</span>
                                {user.department && (
                                    <span className="text-gray-500 ml-2">• {user.department.name}</span>
                                )}
                            </div>
                            <Link href="/">
                                <Button variant="ghost" size="sm">
                                    <LogOut className="h-4 w-4 mr-2" />
                                    Exit Dashboard
                                </Button>
                            </Link>
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="md:hidden"
                            >
                                <Menu className="h-6 w-6" />
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Sidebar */}
                    <aside className={`md:w-64 ${mobileMenuOpen ? "block" : "hidden md:block"}`}>
                        <nav className="space-y-1">
                            {navigation.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors"
                                >
                                    <item.icon className="h-5 w-5" />
                                    <span className="font-medium">{item.name}</span>
                                </Link>
                            ))}
                        </nav>
                    </aside>

                    {/* Main Content */}
                    <main className="flex-1">{children}</main>
                </div>
            </div>
        </div>
    );
}
