import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

export interface CardProps extends HTMLAttributes<HTMLDivElement> { }

export function Card({ className, ...props }: CardProps) {
    return (
        <div
            className={cn(
                "rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow",
                className
            )}
            {...props}
        />
    );
}

export function CardHeader({ className, ...props }: CardProps) {
    return (
        <div
            className={cn("flex flex-col space-y-1.5 p-6 border-b", className)}
            {...props}
        />
    );
}

export function CardTitle({ className, ...props }: CardProps) {
    return (
        <h3
            className={cn("text-xl font-semibold text-gray-900", className)}
            {...props}
        />
    );
}

export function CardDescription({ className, ...props }: CardProps) {
    return (
        <p className={cn("text-sm text-gray-500", className)} {...props} />
    );
}

export function CardContent({ className, ...props }: CardProps) {
    return <div className={cn("p-6 pt-0", className)} {...props} />;
}

export function CardFooter({ className, ...props }: CardProps) {
    return (
        <div
            className={cn("flex items-center p-6 pt-0", className)}
            {...props}
        />
    );
}
