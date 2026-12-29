import { AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const variants = {
  info: { Icon: Info, box: "bg-brand-soft", icon: "text-brand", action: "bg-brand" },
  danger: { Icon: AlertCircle, box: "bg-danger-soft", icon: "text-danger", action: "bg-danger" },
};

interface Props {
  variant: keyof typeof variants;
  children: React.ReactNode;
  actionText?: string;
  className?: string;
}

export function Callout({ variant, children, actionText, className }: Props) {
  const { Icon, box, icon, action } = variants[variant];

  return (
    <div className={cn("relative my-2 flex max-w-2xl items-center rounded-lg border p-4", box, className)}>
      {!actionText && <Icon className={cn("h-5 w-5 shrink-0", icon)} />}
      <div className="ml-3 text-sm">{children}</div>
      {actionText && (
        <span className={cn("absolute -right-2 -top-2 rounded-md p-2 text-sm font-medium text-white", action)}>
          {actionText}
        </span>
      )}
    </div>
  );
}
