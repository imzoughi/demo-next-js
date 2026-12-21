import type { CSSProperties } from 'react';
import {
  Amphora,
  Armchair,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleUser,
  Clock,
  CreditCard,
  LoaderCircle,
  Lock,
  MapPin,
  Menu,
  MessagesSquare,
  Minus,
  Package,
  Paintbrush,
  Phone,
  Plus,
  Receipt,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Sprout,
  Star,
  Table,
  Trash2,
  Truck,
  Utensils,
  UtensilsCrossed,
  X,
  type LucideIcon,
} from 'lucide-react';
import { cx } from '@/lib/cx';
import { SOCIAL_ICONS, type SocialIconName } from './social-icons';

export type { SocialIconName };
import styles from './Icon.module.scss';

/** Icônes Lucide du design system (trait fin, couleur héritée). */
const LUCIDE: Record<string, LucideIcon> = {
  amphora: Amphora,
  armchair: Armchair,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up-right': ArrowUpRight,
  check: Check,
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'circle-alert': CircleAlert,
  'circle-check': CircleCheck,
  'circle-user': CircleUser,
  clock: Clock,
  'credit-card': CreditCard,
  'loader-circle': LoaderCircle,
  lock: Lock,
  'map-pin': MapPin,
  menu: Menu,
  'messages-square': MessagesSquare,
  minus: Minus,
  package: Package,
  paintbrush: Paintbrush,
  phone: Phone,
  plus: Plus,
  receipt: Receipt,
  search: Search,
  'shopping-cart': ShoppingCart,
  'sliders-horizontal': SlidersHorizontal,
  sprout: Sprout,
  star: Star,
  table: Table,
  'trash-2': Trash2,
  truck: Truck,
  utensils: Utensils,
  'utensils-crossed': UtensilsCrossed,
  x: X,
};

export const iconNames = [
  'amphora',
  'armchair',
  'arrow-left',
  'arrow-right',
  'arrow-up-right',
  'check',
  'chevron-down',
  'chevron-left',
  'chevron-right',
  'circle-alert',
  'circle-check',
  'circle-user',
  'clock',
  'credit-card',
  'loader-circle',
  'lock',
  'map-pin',
  'menu',
  'messages-square',
  'minus',
  'package',
  'paintbrush',
  'phone',
  'plus',
  'receipt',
  'search',
  'shopping-cart',
  'sliders-horizontal',
  'sprout',
  'star',
  'table',
  'trash-2',
  'truck',
  'utensils',
  'utensils-crossed',
  'x',
] as const;

export const socialIconNames = ['facebook', 'instagram', 'linkedin', 'pinterest', 'skype', 'twitter'] as const;

export type LucideIconName = (typeof iconNames)[number];
export type IconName = LucideIconName | SocialIconName;
export type IconSize = 'sm' | 'md' | 'lg';

export interface IconProps {
  /** Nom de l'icône (Lucide, ou logo social Carbon pour le pied de page). */
  name: IconName;
  /** sm 16 px, md 20 px, lg 24 px (défaut). */
  size?: IconSize;
  /** Nom accessible : l'icône devient `role="img"`. Absent, elle est décorative (`aria-hidden`). */
  label?: string;
  /** Rotation de chargement (loader-circle), bornée à 4,8 s. */
  spin?: boolean;
  /** Épaisseur du trait Lucide (1,5 par défaut). */
  strokeWidth?: number;
  className?: string;
  style?: CSSProperties;
}

/** Pictogramme en SVG en ligne qui prend la couleur du texte qui l'entoure. */
export function Icon({ name, size = 'lg', label, spin, strokeWidth = 1.5, className, style }: IconProps) {
  const cls = cx(styles.root, styles[size], spin && styles.spin, className);
  const a11y = label ? ({ role: 'img', 'aria-label': label } as const) : ({ 'aria-hidden': true } as const);
  const Lucide = LUCIDE[name];
  if (Lucide) {
    return (
      <Lucide
        className={cls}
        style={style}
        strokeWidth={strokeWidth}
        focusable="false"
        data-icon={name}
        {...a11y}
      />
    );
  }
  const social = SOCIAL_ICONS[name as SocialIconName];
  if (!social) return null;
  return (
    <svg
      className={cls}
      style={style}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={social.viewBox}
      fill="currentColor"
      focusable="false"
      data-icon={name}
      {...a11y}
    >
      {social.paths.map((d) => (
        <path key={d.slice(0, 24)} d={d} fill="currentColor" />
      ))}
    </svg>
  );
}
