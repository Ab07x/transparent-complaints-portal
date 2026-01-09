"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { AlertCircle, CheckCircle, Clock, TrendingUp, FileText } from "lucide-react";

export default function DashboardPage() {
    const stats = useQuery(api.complaints.getStatistics);
    const recentComplaints = useQuery(api.complaints.listComplaints, { limit: 10 });

    if (stats === undefined || recentComplaints === undefined) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    const statCards = [
        {
            title: "Total Complaints",
            value: stats.total,
            icon: FileText,
            color: "text-blue-600",
            bgColor: "bg-blue-100",
        },
        {
            title: "New",
            value: stats.new,
            icon: Clock,
            color: "text-yellow-600",
            bgColor: "bg-yellow-100",
        },
        {
            title: "In Review",
            value: stats.inReview,
            icon: TrendingUp,
            color: "text-purple-600",
            bgColor: "bg-purple-100",
        },
        {
            title: "Resolved",
            value: stats.resolved,
            icon: CheckCircle,
            color: "text-green-600",
            bgColor: "bg-green-100",
        },
        {
            title: "Urgent",
            value: stats.urgent,
            icon: AlertCircle,
            color: "text-red-600",
            bgColor: "bg-red-100",
        },
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
                <p className="text-gray-600">Overview of complaints and system activity</p>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {statCards.map((stat) => (
                    <Card key={stat.title} className="hover:shadow-lg transition-shadow">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                                </div>
                                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Recent Complaints */}
            <Card>
                <CardHeader>
                    <CardTitle>Recent Complaints</CardTitle>
                </CardHeader>
                <CardContent>
                    {recentComplaints.length === 0 ? (
                        <p className="text-gray-500 text-center py-8">No complaints yet</p>
                    ) : (
                        <div className="space-y-4">
                            {recentComplaints.map((complaint) => (
                                <Link
                                    key={complaint._id}
                                    href={`/dashboard/tickets/${complaint._id}`}
                                    className="block p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50/50 transition-all"
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <h3 className="font-semibold text-gray-900 flex-1">
                                            {complaint.title}
                                        </h3>
                                        <div className="flex gap-2 ml-4">
                                            <Badge variant="status" status={complaint.status}>
                                                {complaint.status.replace("_", " ")}
                                            </Badge>
                                            <Badge variant="priority" priority={complaint.priority}>
                                                {complaint.priority}
                                            </Badge>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm text-gray-600">
                                        <span>{complaint.category}</span>
                                        <span>•</span>
                                        <span>{complaint.departmentName}</span>
                                        <span>•</span>
                                        <span>{formatDate(complaint.createdAt)}</span>
                                        {complaint.assignedToName && (
                                            <>
                                                <span>•</span>
                                                <span>Assigned to {complaint.assignedToName}</span>
                                            </>
                                        )}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
