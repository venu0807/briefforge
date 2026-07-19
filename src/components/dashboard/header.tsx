"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FileText, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DashboardHeader() {
  const router = useRouter();
  const { data: session } = useSession();

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/" });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-card-border bg-background/80 backdrop-blur-md">
      <div className="flex items-center justify-between px-6 h-16">
        <a href="/dashboard" className="flex items-center gap-2 font-bold text-lg">
          <FileText className="w-5 h-5 text-primary" />
          BriefForge
        </a>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted hidden sm:block">
            {session?.user?.email}
          </span>
          <Button variant="ghost" size="sm" onClick={handleSignOut}>
            <LogOut className="w-4 h-4 mr-1" />
            Sign out
          </Button>
        </div>
      </div>
    </header>
  );
}
