"use client";

import { Button } from "@/components/ui/button";
import { useSession, signIn, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FileText, LogOut } from "lucide-react";

export function Navbar() {
  const router = useRouter();
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-50 border-b border-card-border bg-background/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 h-16">
        <a href="/" className="flex items-center gap-2 font-bold text-lg">
          <FileText className="w-5 h-5 text-primary" />
          BriefForge
        </a>
        <div className="flex items-center gap-3">
          <a
            href="#features"
            className="text-sm text-muted hover:text-foreground hidden sm:block"
          >
            Features
          </a>
          {session ? (
            <>
              <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")}>
                Dashboard
              </Button>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-sm text-muted hover:text-foreground flex items-center gap-1"
              >
                <LogOut className="w-4 h-4" /> Sign out
              </button>
            </>
          ) : (
            <Button size="sm" onClick={() => signIn("google", { callbackUrl: "/dashboard" })}>
              Sign in
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
