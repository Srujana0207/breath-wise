import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-[#E2E8E5]">
      <div className="min-w-0">
        <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#17221E] text-balance">
          {title}
        </h1>
        <p className="mt-1.5 text-sm text-[#4D5E57] max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
