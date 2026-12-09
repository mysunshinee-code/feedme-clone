import Link from "next/link";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { ThemeToggle } from "@/components/converter/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export async function SiteHeader() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims);
  const email = data?.claims?.email as string | undefined;

  return (
    <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 pt-6 sm:px-6">
      <Link
        href="/"
        className="flex items-center gap-2 text-base font-semibold tracking-tight"
      >
        <span className="size-5.5 rounded-md bg-primary" aria-hidden />
        feedme
      </Link>
      <nav className="flex items-center gap-1">
        {isSignedIn ? (
          <>
            {email && (
              <span
                className="max-w-28 truncate text-sm text-muted-foreground sm:max-w-48"
                title={email}
              >
                {email}
              </span>
            )}
            <Link
              href="/saved"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              저장한 글
            </Link>
            <Link
              href="/settings"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              설정
            </Link>
            <SignOutButton />
          </>
        ) : (
          <Link
            href="/auth/login"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            로그인
          </Link>
        )}
        <ThemeToggle />
      </nav>
    </header>
  );
}
