"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { AlertCircle, CheckCircle, Clock, FileText, MapPin } from "lucide-react";

export default function TicketPage() {
    const params = useParams();
    const trackingCode = params.code as string;

    const complaint = useQuery(
        api.complaints.getComplaintByTrackingCode,
        trackingCode ? { trackingCode } : "skip"
    );

    if (complaint === undefined) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (complaint === null) {
        return (
            <div className="min-h-screen py-12">
                <div className="max-w-2xl mx-auto px-4">
                    <Card className="border-red-200 bg-red-50/50">
                        <CardHeader>
                            <div className="flex items-center space-x-2 text-red-600">
                                <AlertCircle className="h-8 w-8" />
                                <CardTitle className="text-2xl text-red-900">
                                    Complaint Not Found
                                </CardTitle>
                            </div>
                            <CardDescription className="text-red-700">
                                The tracking code you entered does not match any complaint in our system
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p className="text-sm text-gray-700">
                                Please check that you entered the correct tracking code. Tracking codes are case-sensitive and must be exactly 32 characters.
                            </p>
                            <div className="flex gap-4">
                                <Link href="/track" className="flex-1">
                                    <Button variant="outline" className="w-full">
                                        Try Again
                                    </Button>
                                </Link>
                                <Link href="/submit" className="flex-1">
                                    <Button className="w-full">Submit New Complaint</Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "NEW":
                return <Clock className="h-5 w-5" />;
            case "IN_REVIEW":
                return <FileText className="h-5 w-5" />;
            case "RESOLVED":
                return <CheckCircle className="h-5 w-5" />;
            default:
                return <AlertCircle className="h-5 w-5" />;
        }
    };

    return (
        <div className="min-h-screen py-12">
            <div className="max-w-4xl mx-auto px-4">
                <div className="mb-8">
                    <Link href="/track">
                        <Button variant="ghost" className="mb-4">
                            ← Track Another Complaint
                        </Button>
                    </Link>
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">Complaint Status</h1>
                    <p className="text-gray-600">
                        Tracking Code: <code className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{trackingCode}</code>
                    </p>
                </div>

                {/* Status Overview */}
                <Card className="mb-6">
                    <CardHeader>
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <CardTitle className="text-2xl mb-2">{complaint.title}</CardTitle>
                                <div className="flex flex-wrap gap-2 mb-4">
                                    <Badge variant="status" status={complaint.status}>
                                        {complaint.status.replace("_", " ")}
                                    </Badge>
                                    <Badge variant="priority" priority={complaint.priority}>
                                        {complaint.priority}
                                    </Badge>
                                    <Badge>
                                        {complaint.category}
                                    </Badge>
                                    {complaint.department && (
                                        <Badge>
                                            {complaint.department}
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-gray-500">Submitted:</span>
                                <p className="font-medium">{formatDate(complaint.createdAt)}</p>
                            </div>
                            <div>
                                <span className="text-gray-500">Last Updated:</span>
                                <p className="font-medium">{formatDate(complaint.lastUpdatedAt)}</p>
                            </div>
                        </div>
                        {complaint.location && (
                            <div className="flex items-center space-x-2 text-sm text-gray-600 mt-2">
                                <MapPin className="h-4 w-4" />
                                <span>{complaint.location}</span>
                            </div>
                        )}
                    </CardHeader>
                </Card>

                {/* Timeline */}
                <Card>
                    <CardHeader>
                        <CardTitle>Timeline</CardTitle>
                        <CardDescription>
                            History of updates and status changes
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {complaint.updates && complaint.updates.length > 0 ? (
                            <div className="space-y-4">
                                {complaint.updates.map((update, index) => (
                                    <div key={index} className="flex space-x-4">
                                        <div className="flex flex-col items-center">
                                            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-600">
                                                {getStatusIcon(update.type)}
                                            </div>
                                            {index < complaint.updates.length - 1 && (
                                                <div className="w-0.5 h-full bg-gray-200 mt-2"></div>
                                            )}
                                        </div>
                                        <div className="flex-1 pb-8">
                                            <div className="flex items-center justify-between mb-1">
                                                <h4 className="font-semibold text-gray-900">
                                                    {update.type.replace("_", " ")}
                                                </h4>
                                                <span className="text-sm text-gray-500">
                                                    {formatDate(update.createdAt)}
                                                </span>
                                            </div>
                                            {update.message && (
                                                <p className="text-gray-700 text-sm">{update.message}</p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500 text-center py-8">
                                No updates yet. Your complaint is being reviewed.
                            </p>
                        )}
                    </CardContent>
                </Card>

                {/* Help Section */}
                <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
                    <h3 className="font-semibold text-blue-900 mb-2">Need Help?</h3>
                    <p className="text-sm text-blue-800 mb-4">
                        If you have questions about your complaint or need to provide additional information, please keep your tracking code handy for reference.
                    </p>
                    <Link href="/submit">
                        <Button variant="outline" size="sm">
                            Submit Another Complaint
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
