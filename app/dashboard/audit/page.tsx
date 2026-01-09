"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { Shield } from "lucide-react";

export default function AuditLogsPage() {
    const logs = useQuery(api.auditLogs.listAuditLogs, {});

    if (logs === undefined) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center space-x-3">
                <Shield className="h-8 w-8 text-blue-600" />
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Audit Logs</h1>
                    <p className="text-gray-600">Immutable record of all system actions</p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Activity ({logs.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    {logs.length === 0 ? (
                        <p className="text-gray-500 text-center py-12">No audit logs yet</p>
                    ) : (
                        <div className="space-y-3">
                            {logs.map((log) => (
                                <div
                                    key={log._id}
                                    className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-2 mb-1">
                                                <span className="font-semibold text-gray-900">
                                                    {log.action.replace("_", " ")}
                                                </span>
                                                <span className="text-sm text-gray-500">
                                                    on {log.entityType}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-600">
                                                By: <strong>{log.actorName}</strong>
                                                {log.actorEmail && ` (${log.actorEmail})`}
                                            </p>
                                        </div>
                                        <span className="text-sm text-gray-500">
                                            {formatDate(log.createdAt)}
                                        </span>
                                    </div>

                                    {(log.beforeSnapshot || log.afterSnapshot) && (
                                        <div className="mt-3 pt-3 border-t grid md:grid-cols-2 gap-4 text-xs">
                                            {log.beforeSnapshot && (
                                                <div>
                                                    <p className="font-semibold text-gray-700 mb-1">Before:</p>
                                                    <pre className="bg-red-50 p-2 rounded overflow-auto">
                                                        {JSON.stringify(JSON.parse(log.beforeSnapshot), null, 2)}
                                                    </pre>
                                                </div>
                                            )}
                                            {log.afterSnapshot && (
                                                <div>
                                                    <p className="font-semibold text-gray-700 mb-1">After:</p>
                                                    <pre className="bg-green-50 p-2 rounded overflow-auto">
                                                        {JSON.stringify(JSON.parse(log.afterSnapshot), null, 2)}
                                                    </pre>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
