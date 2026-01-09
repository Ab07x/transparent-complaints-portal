"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { Filter } from "lucide-react";

export default function TicketsPage() {
    const [statusFilter, setStatusFilter] = useState<string>("");

    const complaints = useQuery(
        api.complaints.listComplaints,
        statusFilter ? { status: statusFilter } : {}
    );

    if (complaints === undefined) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Complaints</h1>
                    <p className="text-gray-600">Manage and review all complaints</p>
                </div>
                <Link href="/submit">
                    <Button>New Complaint</Button>
                </Link>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center space-x-2">
                            <Filter className="h-5 w-5" />
                            <span>Filters</span>
                        </CardTitle>
                        {statusFilter && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setStatusFilter("")}
                            >
                                Clear Filters
                            </Button>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Status
                            </label>
                            <Select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="">All Statuses</option>
                                <option value="NEW">New</option>
                                <option value="IN_REVIEW">In Review</option>
                                <option value="NEEDS_INFO">Needs Info</option>
                                <option value="RESOLVED">Resolved</option>
                                <option value="REJECTED">Rejected</option>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Complaints List */}
            <Card>
                <CardHeader>
                    <CardTitle>
                        {statusFilter
                            ? `${statusFilter.replace("_", " ")} Complaints`
                            : "All Complaints"}{" "}
                        ({complaints.length})
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {complaints.length === 0 ? (
                        <p className="text-gray-500 text-center py-12">
                            No complaints found matching your filters
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {complaints.map((complaint) => (
                                <Link
                                    key={complaint._id}
                                    href={`/dashboard/tickets/${complaint._id}`}
                                    className="block p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50/50 transition-all"
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-gray-900 mb-1">
                                                {complaint.title}
                                            </h3>
                                            <p className="text-sm text-gray-600 line-clamp-2">
                                                {complaint.description}
                                            </p>
                                        </div>
                                        <div className="flex flex-col gap-2 ml-4">
                                            <Badge variant="status" status={complaint.status}>
                                                {complaint.status.replace("_", " ")}
                                            </Badge>
                                            <Badge variant="priority" priority={complaint.priority}>
                                                {complaint.priority}
                                            </Badge>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                                        <Badge>{complaint.category}</Badge>
                                        <span>{complaint.departmentName}</span>
                                        <span>•</span>
                                        <span>{formatDate(complaint.createdAt)}</span>
                                        {complaint.assignedToName && (
                                            <>
                                                <span>•</span>
                                                <span className="text-blue-600 font-medium">
                                                    Assigned to {complaint.assignedToName}
                                                </span>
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
