import { ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatDate(timestamp: number): string {
    return new Date(timestamp).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function getStatusColor(status: string): string {
    const colors: Record<string, string> = {
        NEW: "bg-blue-100 text-blue-800 border-blue-200",
        IN_REVIEW: "bg-yellow-100 text-yellow-800 border-yellow-200",
        NEEDS_INFO: "bg-orange-100 text-orange-800 border-orange-200",
        RESOLVED: "bg-green-100 text-green-800 border-green-200",
        REJECTED: "bg-red-100 text-red-800 border-red-200",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-200";
}

export function getPriorityColor(priority: string): string {
    const colors: Record<string, string> = {
        LOW: "bg-gray-100 text-gray-700 border-gray-200",
        MEDIUM: "bg-blue-100 text-blue-700 border-blue-200",
        HIGH: "bg-orange-100 text-orange-700 border-orange-200",
        URGENT: "bg-red-100 text-red-700 border-red-200",
    };
    return colors[priority] || "bg-gray-100 text-gray-700 border-gray-200";
}
