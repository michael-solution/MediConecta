"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import {
  LayoutDashboard,
  Stethoscope,
  CalendarDays,
  UserCog,
  CalendarClock,
  Users,
  Wallet,
  Tags,
  CreditCard,
  Percent,
} from "lucide-react";

export function PatientPortalShell({ children }: { children: ReactNode }) {
  const t = useTranslations("nav");

  const navItems = [
    { href: "/patient/dashboard", label: t("dashboard"), Icon: LayoutDashboard },
    { href: "/patient/doctors", label: t("findDoctors"), Icon: Stethoscope },
    { href: "/patient/appointments", label: t("appointments"), Icon: CalendarDays },
    { href: "/patient/profile", label: t("profile"), Icon: UserCog },
  ];

  return (
    <DashboardShell navItems={navItems} portalLabel={t("dashboard")}>
      {children}
    </DashboardShell>
  );
}

export function DoctorPortalShell({ children }: { children: ReactNode }) {
  const t = useTranslations("nav");

  const navItems = [
    { href: "/doctor/dashboard", label: t("dashboard"), Icon: LayoutDashboard },
    { href: "/doctor/schedule", label: t("schedule"), Icon: CalendarClock },
    { href: "/doctor/appointments", label: t("appointments"), Icon: CalendarDays },
    { href: "/doctor/patients", label: t("patients"), Icon: Users },
    { href: "/doctor/earnings", label: t("earnings"), Icon: Wallet },
    { href: "/doctor/profile", label: t("profile"), Icon: UserCog },
  ];

  return (
    <DashboardShell navItems={navItems} portalLabel={t("dashboard")}>
      {children}
    </DashboardShell>
  );
}

export function AdminPortalShell({ children }: { children: ReactNode }) {
  const t = useTranslations("nav");

  const navItems = [
    { href: "/admin/dashboard", label: t("dashboard"), Icon: LayoutDashboard },
    { href: "/admin/doctors", label: t("adminDoctors"), Icon: Stethoscope },
    { href: "/admin/patients", label: t("adminPatients"), Icon: Users },
    { href: "/admin/specialties", label: t("adminSpecialties"), Icon: Tags },
    { href: "/admin/appointments", label: t("adminAppointments"), Icon: CalendarDays },
    { href: "/admin/payments", label: t("adminPayments"), Icon: CreditCard },
    { href: "/admin/commissions", label: t("adminCommissions"), Icon: Percent },
  ];

  return (
    <DashboardShell navItems={navItems} portalLabel={t("dashboard")}>
      {children}
    </DashboardShell>
  );
}
