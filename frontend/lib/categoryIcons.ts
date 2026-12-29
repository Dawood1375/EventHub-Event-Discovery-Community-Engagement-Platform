import {
  Music,
  Trophy,
  Cpu,
  Palette,
  UtensilsCrossed,
  HeartHandshake,
  Tag,
  Calendar,
  GraduationCap,
  Briefcase,
  Camera,
  Gamepad2,
  Film,
  Mic,
  Dumbbell,
  Leaf,
  type LucideIcon,
} from 'lucide-react';

/**
 * Explicit icon map (instead of `import * as Icons`) so the bundle only
 * ships the icons we actually use. Category.icon in Strapi stores the name.
 */
const ICONS: Record<string, LucideIcon> = {
  Music,
  Trophy,
  Cpu,
  Palette,
  UtensilsCrossed,
  HeartHandshake,
  Tag,
  Calendar,
  GraduationCap,
  Briefcase,
  Camera,
  Gamepad2,
  Film,
  Mic,
  Dumbbell,
  Leaf,
};

export function getCategoryIcon(name?: string | null): LucideIcon {
  return (name && ICONS[name]) || Tag;
}

export const DEFAULT_CATEGORY_COLOR = '#2E6FD9';
