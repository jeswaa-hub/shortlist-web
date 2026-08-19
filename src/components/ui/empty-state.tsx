"use client";

import Link from "next/link";
import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="w-12 h-12 rounded-xl bg-cream flex items-center justify-center mb-4">
        <Icon className="h-5 w-5 text-muted-foreground/50" />
      </div>
      <p className="text-sm font-medium text-navy mb-1">{title}</p>
      <p className="text-xs text-muted-foreground mb-4 max-w-[280px] text-center leading-relaxed">
        {description}
      </p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="inline-flex items-center gap-1.5 bg-lime text-navy hover:bg-lime/90 font-semibold h-9 px-4 text-sm rounded-lg transition-colors cursor-pointer"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
