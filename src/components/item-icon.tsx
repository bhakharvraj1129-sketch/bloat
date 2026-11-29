import {
  Apple, Armchair, Bean, Bed, Brain, Candy, CircleDot, Clock, Coffee, CupSoda, Droplet, Dumbbell, Flame, Footprints, GlassWater,
  Hamburger, Lollipop, MessageCircle, Milk, Moon, Pill, Plane, Salad, Sprout, Store, Thermometer, Timer, Toilet, Utensils,
  UtensilsCrossed, Wheat, Wine, Cigarette, Zap, type LucideIcon,
} from "lucide-react";

// One plain outline icon per food group and habit, always in ink beside its name (never coloured, never alone).
const ICONS: Record<string, LucideIcon> = {
  "TAG-01": Milk, "TAG-02": Wheat, "TAG-03": Sprout, "TAG-04": Bean, "TAG-05": Apple, "TAG-06": Candy,
  "TAG-07": Hamburger, "TAG-08": Flame, "TAG-09": CupSoda, "TAG-10": Salad, "TAG-11": Coffee, "TAG-12": Wine,
  large_meal: UtensilsCrossed,
  "ACT-01": Timer, "ACT-02": MessageCircle, "ACT-03": Lollipop, "ACT-04": GlassWater, "ACT-05": Clock, "ACT-06": Bed,
  "ACT-07": Utensils, "ACT-08": Footprints, "ACT-09": Dumbbell, "ACT-10": Armchair, "ACT-11": Moon, "ACT-12": Brain,
  "ACT-13": Zap, "ACT-14": Toilet, "ACT-15": Toilet, "ACT-16": Droplet, "ACT-17": GlassWater, "ACT-18": Thermometer,
  "ACT-19": Pill, "ACT-20": Plane, "ACT-21": Store, "ACT-22": Wine, "ACT-23": Cigarette, "ACT-24": Coffee,
};

export function ItemIcon({ id, size = 20, className }: { id: string; size?: number; className?: string }) {
  const Icon = ICONS[id] ?? CircleDot;
  return <Icon size={size} strokeWidth={1.75} aria-hidden className={className} />;
}
