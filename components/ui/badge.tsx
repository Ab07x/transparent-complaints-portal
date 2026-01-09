import { cn, getStatusColor, getPriorityColor } from "@/lib/utils";

interface BadgeProps {
    children: React.ReactNode;
    variant?: "status" | "priority" | "default";
    status?: string;
    priority?: string;
    className?: string;
}

export function Badge({
    children,
    variant = "default",
    status,
    priority,
    className,
}: BadgeProps) {
    let colorClass = "bg-gray-100 text-gray-700 border-gray-200";

    if (variant === "status" && status) {
        colorClass = getStatusColor(status);
    } else if (variant === "priority" && priority) {
        colorClass = getPriorityColor(priority);
    }

    return (
        <span
            className={cn(
                "inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border",
                colorClass,
                className
            )}
        >
            {children}
        </span>
    );
}
