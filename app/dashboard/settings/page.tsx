"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Settings as SettingsIcon, Plus } from "lucide-react";

export default function SettingsPage() {
    const departments = useQuery(api.departments.listAllDepartments);
    const users = useQuery(api.users.listUsers);

    const createDepartment = useMutation(api.departments.createDepartment);
    const updateDepartment = useMutation(api.departments.updateDepartment);
    const updateUserRole = useMutation(api.users.updateUserRole);

    const [newDeptName, setNewDeptName] = useState("");
    const [newDeptEmail, setNewDeptEmail] = useState("");
    const [loading, setLoading] = useState(false);

    const handleCreateDepartment = async () => {
        if (!newDeptName) return;
        setLoading(true);
        try {
            await createDepartment({
                name: newDeptName,
                inboxEmail: newDeptEmail || undefined,
            });
            setNewDeptName("");
            setNewDeptEmail("");
        } catch (error) {
            console.error("Failed to create department:", error);
            alert("Failed to create department");
        } finally {
            setLoading(false);
        }
    };

    const handleToggleDepartment = async (deptId: any, currentActive: boolean) => {
        setLoading(true);
        try {
            await updateDepartment({
                departmentId: deptId,
                active: !currentActive,
            });
        } catch (error) {
            console.error("Failed to update department:", error);
            alert("Failed to update department");
        } finally {
            setLoading(false);
        }
    };

    if (departments === undefined || users === undefined) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center space-x-3">
                <SettingsIcon className="h-8 w-8 text-blue-600" />
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
                    <p className="text-gray-600">Manage departments and system configuration</p>
                </div>
            </div>

            {/* Departments */}
            <Card>
                <CardHeader>
                    <CardTitle>Departments</CardTitle>
                    <CardDescription>
                        Manage departments that handle complaints
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Create New Department */}
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <h3 className="font-semibold text-blue-900 mb-3 flex items-center">
                            <Plus className="h-5 w-5 mr-2" />
                            Add New Department
                        </h3>
                        <div className="grid md:grid-cols-3 gap-3">
                            <Input
                                placeholder="Department name"
                                value={newDeptName}
                                onChange={(e) => setNewDeptName(e.target.value)}
                            />
                            <Input
                                type="email"
                                placeholder="Inbox email (optional)"
                                value={newDeptEmail}
                                onChange={(e) => setNewDeptEmail(e.target.value)}
                            />
                            <Button
                                onClick={handleCreateDepartment}
                                disabled={!newDeptName || loading}
                            >
                                Create Department
                            </Button>
                        </div>
                    </div>

                    {/* Existing Departments */}
                    <div className="space-y-3">
                        {departments.map((dept) => (
                            <div
                                key={dept._id}
                                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                            >
                                <div className="flex-1">
                                    <div className="flex items-center space-x-2 mb-1">
                                        <h3 className="font-semibold text-gray-900">{dept.name}</h3>
                                        <Badge variant={dept.active ? "default" : "status"} status={dept.active ? undefined : "REJECTED"}>
                                            {dept.active ? "Active" : "Inactive"}
                                        </Badge>
                                    </div>
                                    {dept.inboxEmail && (
                                        <p className="text-sm text-gray-600">
                                            Inbox: {dept.inboxEmail}
                                        </p>
                                    )}
                                </div>
                                <Button
                                    variant={dept.active ? "outline" : "primary"}
                                    size="sm"
                                    onClick={() => handleToggleDepartment(dept._id, dept.active)}
                                    disabled={loading}
                                >
                                    {dept.active ? "Deactivate" : "Activate"}
                                </Button>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Users */}
            <Card>
                <CardHeader>
                    <CardTitle>Users ({users.length})</CardTitle>
                    <CardDescription>
                        View all users in the system
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        {users.map((user) => (
                            <div
                                key={user._id}
                                className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                            >
                                <div className="flex-1">
                                    <p className="font-medium text-gray-900">
                                        {user.name || user.email}
                                    </p>
                                    <p className="text-sm text-gray-600">
                                        {user.email}
                                        {user.departmentName && ` • ${user.departmentName}`}
                                    </p>
                                </div>
                                <Badge>{user.role}</Badge>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* System Info */}
            <Card>
                <CardHeader>
                    <CardTitle>System Information</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Total Users:</span>
                            <span className="font-medium">{users.length}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Active Departments:</span>
                            <span className="font-medium">
                                {departments.filter((d) => d.active).length}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Total Departments:</span>
                            <span className="font-medium">{departments.length}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
