"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { Id } from "@/convex/_generated/dataModel";
import { AlertCircle, CheckCircle, Clock, FileText, MapPin, User } from "lucide-react";

export default function TicketDetailPage() {
    const params = useParams();
    const complaintId = params.id as Id<"complaints">;

    const complaint = useQuery(
        api.complaints.getComplaintById,
        complaintId ? { complaintId } : "skip"
    );
    const users = useQuery(api.users.listUsers);

    const updateStatus = useMutation(api.complaints.updateComplaintStatus);
    const updatePriority = useMutation(api.complaints.updatePriority);
    const assignComplaint = useMutation(api.complaints.assignComplaint);
    const addNote = useMutation(api.complaints.addNote);

    const [newStatus, setNewStatus] = useState("");
    const [newPriority, setNewPriority] = useState("");
    const [assignedTo, setAssignedTo] = useState("");
    const [publicMessage, setPublicMessage] = useState("");
    const [internalNote, setInternalNote] = useState("");
    const [loading, setLoading] = useState(false);

    if (complaint === undefined || users === undefined) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!complaint) {
        return (
            <div className="text-center py-12">
                <AlertCircle className="h-16 w-16 text-red-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Complaint Not Found</h2>
                <p className="text-gray-600 mb-6">
                    This complaint does not exist or you don't have permission to view it.
                </p>
                <Link href="/dashboard/tickets">
                    <Button>Back to Complaints</Button>
                </Link>
            </div>
        );
    }

    const handleUpdateStatus = async () => {
        if (!newStatus) return;
        setLoading(true);
        try {
            await updateStatus({
                complaintId,
                newStatus: newStatus as any,
                publicMessage: publicMessage || undefined,
                internalNote: internalNote || undefined,
            });
            setNewStatus("");
            setPublicMessage("");
            setInternalNote("");
        } catch (error) {
            console.error("Failed to update status:", error);
            alert("Failed to update status");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdatePriority = async () => {
        if (!newPriority) return;
        setLoading(true);
        try {
            await updatePriority({
                complaintId,
                newPriority: newPriority as any,
            });
            setNewPriority("");
        } catch (error) {
            console.error("Failed to update priority:", error);
            alert("Failed to update priority");
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async () => {
        if (!assignedTo) return;
        setLoading(true);
        try {
            await assignComplaint({
                complaintId,
                assignedToUserId: assignedTo as Id<"users">,
            });
            setAssignedTo("");
        } catch (error) {
            console.error("Failed to assign:", error);
            alert("Failed to assign complaint");
        } finally {
            setLoading(false);
        }
    };

    const handleAddNote = async () => {
        if (!publicMessage && !internalNote) return;
        setLoading(true);
        try {
            await addNote({
                complaintId,
                publicMessage: publicMessage || undefined,
                internalNote: internalNote || undefined,
            });
            setPublicMessage("");
            setInternalNote("");
        } catch (error) {
            console.error("Failed to add note:", error);
            alert("Failed to add note");
        } finally {
            setLoading(false);
        }
    };

    const staffUsers = users.filter((u) => u.role === "STAFF" || u.role === "ADMIN");

    return (
        <div className="space-y-6">
            <div>
                <Link href="/dashboard/tickets">
                    <Button variant="ghost" className="mb-4">
                        ← Back to Complaints
                    </Button>
                </Link>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{complaint.title}</h1>
                <div className="flex flex-wrap gap-2">
                    <Badge variant="status" status={complaint.status}>
                        {complaint.status.replace("_", " ")}
                    </Badge>
                    <Badge variant="priority" priority={complaint.priority}>
                        {complaint.priority}
                    </Badge>
                    <Badge>{complaint.category}</Badge>
                    {complaint.department && <Badge>{complaint.department.name}</Badge>}
                    {complaint.isAnonymous && (
                        <Badge className="bg-purple-100 text-purple-700 border-purple-200">
                            Anonymous
                        </Badge>
                    )}
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Complaint Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Complaint Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                                <p className="text-gray-700 whitespace-pre-wrap">{complaint.description}</p>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4 pt-4 border-t">
                                <div>
                                    <span className="text-sm text-gray-500">Submitted</span>
                                    <p className="font-medium">{formatDate(complaint.createdAt)}</p>
                                </div>
                                <div>
                                    <span className="text-sm text-gray-500">Last Updated</span>
                                    <p className="font-medium">{formatDate(complaint.lastUpdatedAt)}</p>
                                </div>
                            </div>

                            {complaint.location && (
                                <div className="flex items-center space-x-2 text-sm pt-2 border-t">
                                    <MapPin className="h-4 w-4 text-gray-500" />
                                    <span className="text-gray-700">{complaint.location}</span>
                                </div>
                            )}

                            {!complaint.isAnonymous && (
                                <div className="pt-4 border-t">
                                    <h3 className="font-semibold text-gray-900 mb-2">Contact Information</h3>
                                    <div className="space-y-1 text-sm">
                                        {complaint.contactEmail && (
                                            <p className="text-gray-700">Email: {complaint.contactEmail}</p>
                                        )}
                                        {complaint.contactPhone && (
                                            <p className="text-gray-700">Phone: {complaint.contactPhone}</p>
                                        )}
                                        {complaint.createdBy && (
                                            <p className="text-gray-700">
                                                User: {complaint.createdBy.name || complaint.createdBy.email}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Timeline */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Timeline</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {complaint.updates && complaint.updates.length > 0 ? (
                                <div className="space-y-4">
                                    {complaint.updates.map((update, index) => (
                                        <div key={update._id} className="flex space-x-4">
                                            <div className="flex flex-col items-center">
                                                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-600">
                                                    <FileText className="h-5 w-5" />
                                                </div>
                                                {index < complaint.updates.length - 1 && (
                                                    <div className="w-0.5 flex-1 bg-gray-200 mt-2"></div>
                                                )}
                                            </div>
                                            <div className="flex-1 pb-6">
                                                <div className="flex items-center justify-between mb-1">
                                                    <h4 className="font-semibold text-gray-900">
                                                        {update.type.replace("_", " ")}
                                                    </h4>
                                                    <span className="text-sm text-gray-500">
                                                        {formatDate(update.createdAt)}
                                                    </span>
                                                </div>
                                                {update.publicMessage && (
                                                    <p className="text-gray-700 text-sm mb-2 bg-blue-50 p-2 rounded">
                                                        <strong>Public:</strong> {update.publicMessage}
                                                    </p>
                                                )}
                                                {update.internalNote && (
                                                    <p className="text-gray-700 text-sm bg-yellow-50 p-2 rounded">
                                                        <strong>Internal:</strong> {update.internalNote}
                                                    </p>
                                                )}
                                                {update.statusFrom && update.statusTo && (
                                                    <p className="text-sm text-gray-600">
                                                        Status: {update.statusFrom} → {update.statusTo}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 text-center py-8">No updates yet</p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Actions Sidebar */}
                <div className="space-y-6">
                    {/* Assignment */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Assignment</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {complaint.assignedTo && (
                                <div className="flex items-center space-x-2 text-sm bg-blue-50 p-3 rounded">
                                    <User className="h-4 w-4 text-blue-600" />
                                    <span className="text-gray-700">
                                        Assigned to: <strong>{complaint.assignedTo.name || complaint.assignedTo.email}</strong>
                                    </span>
                                </div>
                            )}
                            <Select
                                value={assignedTo}
                                onChange={(e) => setAssignedTo(e.target.value)}
                            >
                                <option value="">Assign to...</option>
                                {staffUsers.map((user) => (
                                    <option key={user._id} value={user._id}>
                                        {user.name || user.email}
                                    </option>
                                ))}
                            </Select>
                            <Button
                                onClick={handleAssign}
                                disabled={!assignedTo || loading}
                                className="w-full"
                                size="sm"
                            >
                                Assign
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Update Status */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Update Status</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Select
                                value={newStatus}
                                onChange={(e) => setNewStatus(e.target.value)}
                            >
                                <option value="">Select new status...</option>
                                <option value="NEW">New</option>
                                <option value="IN_REVIEW">In Review</option>
                                <option value="NEEDS_INFO">Needs Info</option>
                                <option value="RESOLVED">Resolved</option>
                                <option value="REJECTED">Rejected</option>
                            </Select>
                            <Textarea
                                placeholder="Public message (visible to complainant)..."
                                value={publicMessage}
                                onChange={(e) => setPublicMessage(e.target.value)}
                                rows={3}
                            />
                            <Textarea
                                placeholder="Internal note (staff only)..."
                                value={internalNote}
                                onChange={(e) => setInternalNote(e.target.value)}
                                rows={3}
                            />
                            <Button
                                onClick={handleUpdateStatus}
                                disabled={!newStatus || loading}
                                className="w-full"
                            >
                                Update Status
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Update Priority */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Update Priority</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Select
                                value={newPriority}
                                onChange={(e) => setNewPriority(e.target.value)}
                            >
                                <option value="">Select priority...</option>
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                                <option value="URGENT">Urgent</option>
                            </Select>
                            <Button
                                onClick={handleUpdatePriority}
                                disabled={!newPriority || loading}
                                className="w-full"
                                size="sm"
                            >
                                Update Priority
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Add Note */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Add Note</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Textarea
                                placeholder="Public message..."
                                value={publicMessage}
                                onChange={(e) => setPublicMessage(e.target.value)}
                                rows={2}
                            />
                            <Textarea
                                placeholder="Internal note..."
                                value={internalNote}
                                onChange={(e) => setInternalNote(e.target.value)}
                                rows={2}
                            />
                            <Button
                                onClick={handleAddNote}
                                disabled={(!publicMessage && !internalNote) || loading}
                                className="w-full"
                                size="sm"
                                variant="outline"
                            >
                                Add Note
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
