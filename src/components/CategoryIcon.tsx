import {
  Car,
  Droplets,
  Flame,
  Hammer,
  HardHat,
  Paintbrush,
  Scissors,
  Sparkles,
  Sprout,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  Zap,
  Droplets,
  Hammer,
  HardHat,
  Paintbrush,
  Car,
  Wind,
  Sparkles,
  Scissors,
  Flame,
  Sprout,
  Wrench,
} as const;

export function CategoryIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] || Wrench;
  return <Icon className={className} aria-hidden="true" />;
}
