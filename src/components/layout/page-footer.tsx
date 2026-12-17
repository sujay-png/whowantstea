import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminAccess } from "@/components/auth/admin-access";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** The same at the bottom of every app: back to the list, and the admin sign-in. */
export function PageFooter({
  admin,
  onAdminChange,
  className,
}: {
  admin: boolean;
  onAdminChange: () => Promise<void>;
  className?: string;
}) {
  return (
    <footer className={cn("flex flex-wrap justify-center gap-x-2", className)}>
      <Button asChild variant="ghost" size="sm">
        <Link href="/">
          <ArrowLeft aria-hidden />
          All apps
        </Link>
      </Button>
      <AdminAccess admin={admin} onChange={onAdminChange} />
    </footer>
  );
}
