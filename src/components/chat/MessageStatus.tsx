import { Check, CheckCheck, Clock, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface MessageStatusProps {
  status: "QUEUED" | "UPLOADING" | "SENT" | "DELIVERED" | "READ" | "FAILED" | "CANCELLED";
  className?: string;
}

export function MessageStatus({ status, className }: MessageStatusProps) {
  const size = 14;

  switch (status) {
    case "QUEUED":
    case "UPLOADING":
      return <Clock size={size} className={cn("text-[var(--text-muted)]", className)} />;
    case "SENT":
      return <Check size={size} className={cn("text-[var(--text-muted)]", className)} />;
    case "DELIVERED":
      return <CheckCheck size={size} className={cn("text-[var(--text-muted)]", className)} />;
    case "READ":
      return <CheckCheck size={size} className={cn("text-[#53bdeb]", className)} />;
    case "FAILED":
    case "CANCELLED":
      return <AlertCircle size={size} className={cn("text-[var(--error)]", className)} />;
    default:
      return null;
  }
}
