import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, XCircle } from "lucide-react";

export default async function PendingApprovalPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const user = await requireUser(locale, ["DOCTOR"]);
  const profile = await prisma.doctorProfile.findUnique({ where: { userId: user.id } });
  const t = await getTranslations({ locale, namespace: "doctor.pendingApproval" });

  const isRejected = profile?.status === "REJECTED";

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <Card className="w-full">
        <CardContent className="flex flex-col items-center py-10">
          {isRejected ? (
            <XCircle className="h-12 w-12 text-red-500" />
          ) : (
            <Clock className="h-12 w-12 text-brand-500" />
          )}
          <Badge variant={isRejected ? "danger" : "warning"} className="mt-4">
            {isRejected ? t("rejectedBadge") : t("pendingBadge")}
          </Badge>
          <h1 className="mt-4 text-xl font-bold text-brand-950">
            {isRejected ? t("rejectedTitle") : t("pendingTitle")}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {isRejected ? profile?.rejectionReason || t("rejectedDescription") : t("pendingDescription")}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
