import React from 'react';
import {
  Clock,
  Code2,
  Compass,
  Cpu,
  Globe,
  HeartHandshake,
  Layers,
  Palette,
  Server,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Globe,
  Layers,
  ShoppingBag,
  Palette,
  Smartphone,
  Cpu,
  Server,
  ShieldCheck,
  Compass,
  Code2,
  Zap,
  Users,
  Clock,
  Sparkles,
  HeartHandshake,
};

export const ServiceIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'h-5 w-5',
}) => {
  const Icon = ICON_MAP[name] || Code2;
  return <Icon className={className} />;
};
