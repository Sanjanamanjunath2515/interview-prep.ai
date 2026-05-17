import Link from "next/link";
import Image from "next/image";
import { ReactNode } from "react";

import { getCurrentUser, signOut } from "@/lib/actions/auth.action";
import { Button } from "@/components/ui/button";
import {
  APP_NAME,
  APP_SHORT_DESCRIPTION,
  COPYRIGHT_YEAR,
  PROJECT_LABEL,
} from "@/lib/brand";

const Layout = async ({ children }: { children: ReactNode }) => {
  const user = await getCurrentUser();

  return (
    <div className="root-layout flex flex-col min-h-screen">
      <nav className="flex items-center justify-between gap-4 flex-wrap">
        <Link href="/" className="flex items-center gap-2.5 group">
          <Image
            src="/logo.svg"
            alt={`${APP_NAME} logo`}
            width={40}
            height={40}
            className="size-9 sm:size-10"
          />
          <div className="flex flex-col">
            <span className="text-primary-100 font-semibold leading-tight group-hover:text-primary-200 transition-colors">
              {APP_NAME}
            </span>
            <span className="text-[10px] sm:text-xs text-light-400 hidden sm:block">
              {APP_SHORT_DESCRIPTION}
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/interview"
            className="text-sm text-light-100 hover:text-primary-200 transition-colors"
          >
            New interview
          </Link>
          {user ? (
            <>
              <span className="text-sm text-light-400 hidden sm:inline">
                {user.name}
              </span>
              <form action={signOut}>
                <Button
                  type="submit"
                  variant="ghost"
                  className="btn-secondary text-sm"
                >
                  Sign out
                </Button>
              </form>
            </>
          ) : (
            <Link
              href="/sign-in"
              className="btn-secondary text-sm px-5 py-2 rounded-full"
            >
              Sign in
            </Link>
          )}
        </div>
      </nav>

      <main className="flex-1">{children}</main>

      <footer className="mt-auto pt-10 border-t border-light-800/30 text-center text-sm text-light-400">
        <p>
          {APP_NAME} · {PROJECT_LABEL} · {COPYRIGHT_YEAR}
        </p>
      </footer>
    </div>
  );
};

export default Layout;
