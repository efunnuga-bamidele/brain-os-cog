import React from 'react';
import { cn } from '../../utils/cn';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Card({ children, className, onClick }: CardProps) {
  return (
    <div 
      className={cn('glass-card p-6', className)}
      onClick={onClick}
      style={onClick ? { cursor: 'pointer' } : undefined}
    >
      {children}
    </div>
  );
}

export function MetricCard({ label, value, sub, color = 'brain-amber' }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <Card className="flex flex-col items-center justify-center gap-2">
      <div className="text-3xl font-bold" style={{ color: `var(--brain-${color})` }}>{value}</div>
      <div className="text-sm font-medium">{label}</div>
      {sub && <div className="text-xs text-brain-text-muted">{sub}</div>}
    </Card>
  );
}
