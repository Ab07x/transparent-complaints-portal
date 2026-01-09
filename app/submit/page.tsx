"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Shield, CheckCircle, AlertCircle } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

export default function SubmitComplaintPage() {
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "",
        departmentId: "" as Id<"departments"> | "",
        location: "",
        isAnonymous: false,
        contactEmail: "",
        contactPhone: "",
    });

    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [trackingCode, setTrackingCode] = useState("");
    const [error, setError] = useState("");

    const departments = useQuery(api.departments.listDepartments);
    const createComplaint = useMutation(api.complaints.createComplaint);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            // Basic validation
            if (!formData.title || !formData.description || !formData.category || !formData.departmentId) {
                throw new Error("Please fill in all required fields");
            }

            // Generate a simple client identifier (in production, use IP or session)
            const clientIdentifier = `client_${Date.now()}_${Math.random()}`;

            const result = await createComplaint({
                title: formData.title,
                description: formData.description,
                category: formData.category,
                departmentId: formData.departmentId as Id<"departments">,
                location: formData.location || undefined,
                isAnonymous: formData.isAnonymous,
                contactEmail: formData.isAnonymous ? undefined : formData.contactEmail || undefined,
                contactPhone: formData.isAnonymous ? undefined : formData.contactPhone || undefined,
                clientIdentifier,
            });

            setTrackingCode(result.trackingCode);
            setSubmitted(true);
        } catch (err: any) {
            setError(err.message || "Failed to submit complaint");
        } finally {
            setSubmitting(false);
        }
    };

    if (submitted) {
        return (
            <div className="min-h-screen py-12">
                <div className="max-w-2xl mx-auto px-4">
                    <Card className="border-green-200 bg-green-50/50">
                        <CardHeader>
                            <div className="flex items-center space-x-2 text-green-600">
                                <CheckCircle className="h-8 w-8" />
                                <CardTitle className="text-2xl text-green-900">
                                    Complaint Submitted Successfully
                                </CardTitle>
                            </div>
                            <CardDescription className="text-green-700">
                                Your complaint has been received and will be reviewed shortly
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="bg-white rounded-lg p-6 border-2 border-green-200">
                                <h3 className="font-semibold text-lg mb-2">Your Tracking Code</h3>
                                <div className="bg-gray-50 p-4 rounded-lg border-2 border-dashed border-gray-300 mb-4">
                                    <code className="text-2xl font-mono font-bold text-blue-600 break-all">
                                        {trackingCode}
                                    </code>
                                </div>
                                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                                    <p className="text-sm text-yellow-800 font-medium">
                                        ⚠️ Important: Save this tracking code! This is the only way to track your complaint.
                                        {formData.isAnonymous && " Since you submitted anonymously, we cannot recover this code if lost."}
                                    </p>
                                </div>
                            </div>

                            {!formData.isAnonymous && formData.contactEmail && (
                                <p className="text-sm text-gray-600">
                                    A confirmation email has been sent to <strong>{formData.contactEmail}</strong> with your tracking code and a link to track your complaint.
                                </p>
                            )}

                            <div className="flex gap-4">
                                <Link href={`/ticket/${trackingCode}`} className="flex-1">
                                    <Button className="w-full">View Complaint Status</Button>
                                </Link>
                                <Link href="/" className="flex-1">
                                    <Button variant="outline" className="w-full">
                                        Return Home
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen py-12">
            <div className="max-w-3xl mx-auto px-4">
                <div className="mb-8">
                    <Link href="/">
                        <Button variant="ghost" className="mb-4">
                            ← Back to Home
                        </Button>
                    </Link>
                    <div className="flex items-center space-x-3 mb-4">
                        <Shield className="h-10 w-10 text-blue-600" />
                        <h1 className="text-4xl font-bold text-gray-900">Submit a Complaint</h1>
                    </div>
                    <p className="text-gray-600 text-lg">
                        Your complaint will be reviewed by the appropriate department. You can choose to remain anonymous or provide contact information for updates.
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Complaint Details</CardTitle>
                        <CardDescription>
                            Please provide as much detail as possible to help us address your concern
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {error && (
                                <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded flex items-start space-x-2">
                                    <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                                    <p className="text-sm text-red-800">{error}</p>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Title <span className="text-red-500">*</span>
                                </label>
                                <Input
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="Brief summary of your complaint"
                                    required
                                    minLength={5}
                                    maxLength={200}
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    {formData.title.length}/200 characters
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description <span className="text-red-500">*</span>
                                </label>
                                <Textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Provide detailed information about your complaint..."
                                    required
                                    minLength={20}
                                    maxLength={5000}
                                    rows={6}
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    {formData.description.length}/5000 characters (minimum 20)
                                </p>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Category <span className="text-red-500">*</span>
                                    </label>
                                    <Select
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        required
                                    >
                                        <option value="">Select a category</option>
                                        <option value="Harassment">Harassment</option>
                                        <option value="Discrimination">Discrimination</option>
                                        <option value="Financial Misconduct">Financial Misconduct</option>
                                        <option value="Safety Violation">Safety Violation</option>
                                        <option value="Policy Violation">Policy Violation</option>
                                        <option value="Service Quality">Service Quality</option>
                                        <option value="Other">Other</option>
                                    </Select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Department <span className="text-red-500">*</span>
                                    </label>
                                    <Select
                                        value={formData.departmentId}
                                        onChange={(e) => setFormData({ ...formData, departmentId: e.target.value as Id<"departments"> })}
                                        required
                                    >
                                        <option value="">Select a department</option>
                                        {departments?.map((dept) => (
                                            <option key={dept._id} value={dept._id}>
                                                {dept.name}
                                            </option>
                                        ))}
                                    </Select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Location (Optional)
                                </label>
                                <Input
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    placeholder="Where did this occur?"
                                />
                            </div>

                            <div className="border-t pt-6">
                                <div className="flex items-center space-x-2 mb-4">
                                    <input
                                        type="checkbox"
                                        id="anonymous"
                                        checked={formData.isAnonymous}
                                        onChange={(e) => setFormData({ ...formData, isAnonymous: e.target.checked })}
                                        className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                                    />
                                    <label htmlFor="anonymous" className="text-sm font-medium text-gray-700">
                                        Submit anonymously
                                    </label>
                                </div>

                                {!formData.isAnonymous && (
                                    <div className="space-y-4 pl-6 border-l-2 border-blue-200">
                                        <p className="text-sm text-gray-600">
                                            Providing contact information allows us to send you updates and request additional information if needed.
                                        </p>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Email Address
                                            </label>
                                            <Input
                                                type="email"
                                                value={formData.contactEmail}
                                                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                                                placeholder="your.email@example.com"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Phone Number (Optional)
                                            </label>
                                            <Input
                                                type="tel"
                                                value={formData.contactPhone}
                                                onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                                                placeholder="+1 (555) 000-0000"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-4 pt-4">
                                <Button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1"
                                    size="lg"
                                >
                                    {submitting ? "Submitting..." : "Submit Complaint"}
                                </Button>
                                <Link href="/" className="flex-1">
                                    <Button type="button" variant="outline" className="w-full" size="lg">
                                        Cancel
                                    </Button>
                                </Link>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
