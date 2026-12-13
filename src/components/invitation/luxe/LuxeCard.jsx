import { cn } from "@/lib/utils";

export default function LuxeCard({ arch = false, className, children }) {
  return <div className={cn("luxe-card", arch && "luxe-card--arch", className)}>{children}</div>;
}