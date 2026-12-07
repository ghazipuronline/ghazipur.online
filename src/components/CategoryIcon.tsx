import {
  Stethoscope, HeartPulse, Smile, FlaskConical, Pill, School, GraduationCap, BookOpen, Laptop, Hotel, UtensilsCrossed, Cake, PartyPopper, Music,
  Building2, Smartphone, Tv, Wrench, Hammer, Sofa, Car, Plane, Truck, Dumbbell, Scissors, Shirt, Gem, Landmark, Scale, Sprout, PawPrint, Camera,
  Glasses, BedDouble, Sparkles, Store, type LucideIcon,
} from "lucide-react";

export const ICON_NAMES = [
  "Stethoscope", "HeartPulse", "Smile", "FlaskConical", "Pill", "School", "GraduationCap", "BookOpen", "Laptop", "Hotel", "UtensilsCrossed", "Cake", "PartyPopper", "Music",
  "Building2", "Smartphone", "Tv", "Wrench", "Hammer", "Sofa", "Car", "Plane", "Truck", "Dumbbell", "Scissors", "Shirt", "Gem", "Landmark", "Scale", "Sprout", "PawPrint", "Camera", "Glasses", "BedDouble", "Sparkles", "Store",
];
const ICONS: Record<string, LucideIcon> = { Stethoscope, HeartPulse, Smile, FlaskConical, Pill, School, GraduationCap, BookOpen, Laptop, Hotel, UtensilsCrossed, Cake, PartyPopper, Music, Building2, Smartphone, Tv, Wrench, Hammer, Sofa, Car, Plane, Truck, Dumbbell, Scissors, Shirt, Gem, Landmark, Scale, Sprout, PawPrint, Camera, Glasses, BedDouble, Sparkles, Store };

/** Distinct hue per category (rgb triplets). Unknown slugs get a stable colour from a hash. */
const PALETTE = ["225 29 72", "79 70 229", "5 150 105", "217 119 6", "234 88 12", "46 86 181", "71 85 105", "219 39 119", "124 58 237", "13 148 136", "var(--primary)", "190 24 93", "101 163 13", "147 51 234", "8 145 178", "202 138 4"];
export const categoryTone = (slug?: string) => {
  if (!slug) return "var(--primary)";
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
};

export default function CategoryIcon({ name, className = "h-6 w-6" }: { name?: string | null; className?: string }) {
  const Icon = (name && ICONS[name]) || Store;
  return <Icon className={className} aria-hidden />;
}
