import {
  HeartPulse,
  Brain,
  Bone,
  Baby,
  Eye,
  Stethoscope,
  Pill,
  Smile,
  Venus,
  Activity,
  type LucideIcon,
} from "lucide-react";

export const specialtyIconMap: Record<string, LucideIcon> = {
  "heart-pulse": HeartPulse,
  brain: Brain,
  bone: Bone,
  baby: Baby,
  eye: Eye,
  pill: Pill,
  smile: Smile,
  venus: Venus,
  activity: Activity,
};

export function getSpecialtyIcon(icon: string | null | undefined): LucideIcon {
  return (icon && specialtyIconMap[icon]) || Stethoscope;
}
