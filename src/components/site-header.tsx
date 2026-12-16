"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  List,
  SignOut,
  UserCircle,
} from "@phosphor-icons/react";
import { useAuth } from "@/components/auth/auth-provider";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { NotificationBell } from "@/components/ui/notification-bell";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/cn";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/jobs", label: "Search Jobs" },
  { href: "/candidates", label: "Candidates" },
  { href: "/companies", label: "Companies" },
  { href: "/agencies", label: "Recruitment Agencies" },
];

export { BrandMark };

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, ready, homePath, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await logout();
    setMobileOpen(false);
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6 xl:gap-8">
          <BrandMark href="/" />
          <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 lg:flex">
            {publicLinks.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium transition-colors xl:px-3",
                    active
                      ? "text-accent after:absolute after:inset-x-2.5 after:-bottom-[13px] xl:after:inset-x-3 after:h-[2px] after:bg-accent"
                      : "text-text-secondary hover:bg-subtle/60 hover:text-text",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 lg:flex">
            {ready && user ? (
              <>
                <NotificationBell />
                <Button asChild size="sm" variant="primary">
                  <Link href={homePath}>
                    Open Portal
                    <ArrowRight size={14} weight="bold" aria-hidden="true" />
                  </Link>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      data-testid="user-menu-trigger"
                      aria-label={`User account menu: ${user.email}`}
                      className="inline-flex h-9 items-center gap-2 rounded-md border border-border-strong/75 bg-elevated px-2.5 text-xs font-medium text-text-secondary transition-colors hover:border-border-strong hover:bg-subtle/60 hover:text-text cursor-pointer"
                    >
                      <UserCircle size={18} weight="duotone" aria-hidden="true" />
                      <span className="max-w-[140px] truncate">{user.email}</span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <div className="px-2.5 py-2">
                      <p className="truncate text-xs font-semibold text-text">
                        {user.email}
                      </p>
                      <p className="font-mono-code text-[11px] text-muted-fg">
                        {user.role.replace(/_/g, " ")}
                      </p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => router.push(homePath)}>
                      Portal Home
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={handleLogout}>
                      <SignOut size={15} aria-hidden="true" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Button asChild size="sm" variant="ghost">
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild size="sm" variant="primary">
                  <Link href="/register">Register</Link>
                </Button>
              </>
            )}
          </div>

          <div className="lg:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open navigation menu"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border-strong/70 bg-elevated text-text hover:bg-subtle/60 cursor-pointer"
                >
                  <List size={20} weight="bold" aria-hidden="true" />
                </button>
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader title="Navigation" description="IndustryHires Gujarat" />
                <nav
                  aria-label="Mobile navigation"
                  className="flex flex-1 flex-col justify-between p-4"
                >
                  <ul className="space-y-1">
                    {publicLinks.map((item) => {
                      const active = pathname === item.href;
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={cn(
                              "flex min-h-11 items-center rounded-md px-3.5 text-sm font-medium",
                              active
                                ? "bg-accent-soft text-accent-soft-fg"
                                : "text-text-secondary hover:bg-subtle/70 hover:text-text",
                            )}
                          >
                            {item.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="space-y-2 border-t border-border pt-4">
                    {ready && user ? (
                      <>
                        <p className="truncate px-1 text-xs text-muted-fg">
                          Signed in as {user.email}
                        </p>
                        <Button asChild className="w-full" size="md">
                          <Link
                            href={homePath}
                            onClick={() => setMobileOpen(false)}
                          >
                            Open Portal
                          </Link>
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          className="w-full"
                          onClick={handleLogout}
                        >
                          Sign out
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button asChild className="w-full" size="md">
                          <Link
                            href="/register"
                            onClick={() => setMobileOpen(false)}
                          >
                            Register
                          </Link>
                        </Button>
                        <Button
                          asChild
                          variant="secondary"
                          className="w-full"
                          size="md"
                        >
                          <Link
                            href="/login"
                            onClick={() => setMobileOpen(false)}
                          >
                            Login
                          </Link>
                        </Button>
                      </>
                    )}
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
