"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { UserCircle } from "@phosphor-icons/react";
import { useAuth } from "@/components/auth/auth-provider";
import { SiteLogo } from "@/components/site-logo";
import { NotificationBell } from "@/components/ui/notification-bell";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "@/components/ui/sheet";
import { accountRoleLabel } from "@/lib/labels";

export type AppNavItem = {
  href: string;
  label: string;
  /** Heading this link sits under in the side menu. */
  group?: string;
};

function isNavActive(pathname: string, href: string) {
  if (href === "/candidate" || href === "/org" || href === "/admin") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function UserAccountMenu() {
  const router = useRouter();
  const { user, logout, homePath } = useAuth();

  if (!user) return null;

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`User account menu: ${user.email}`}
          data-testid="user-menu-trigger"
          className="inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-white text-sm font-medium transition-colors hover:bg-(--btn-quiet-hover) sm:pl-3 sm:pr-4"
        >
          <UserCircle size={22} aria-hidden="true" />
          <span className="hidden max-w-[180px] truncate sm:inline">{user.email}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <div className="max-w-[280px] px-3 py-2">
          <p className="truncate font-bold">{user.email}</p>
          <p className="text-sm text-muted-fg">{accountRoleLabel(user.role)} account</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => router.push(homePath)}>My dashboard</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => router.push("/")}>Home page</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => router.push("/jobs")}>See open jobs</DropdownMenuItem>
        <DropdownMenuItem onSelect={handleLogout}>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Job seekers: links along the top, so every page is one tap away on a phone. */
export function TopNavShell({ nav, children }: { nav: AppNavItem[]; children: ReactNode }) {
  const pathname = usePathname();
  const phoneNav = useRef<HTMLElement>(null);

  // On a phone the links scroll sideways, so bring the current one into view.
  useEffect(() => {
    const bar = phoneNav.current;
    if (!bar) return;
    // The bar can mount hidden with no size, so wait until it has one.
    const observer = new ResizeObserver(() => {
      const current = bar.querySelector<HTMLElement>("[aria-current]");
      if (current) bar.scrollLeft = current.offsetLeft - 12;
    });
    observer.observe(bar);
    return () => observer.disconnect();
  }, [pathname]);

  const links = nav.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      aria-current={isNavActive(pathname, item.href) ? "page" : undefined}
      className="inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-base font-bold whitespace-nowrap transition-colors hover:bg-(--btn-quiet-hover) aria-[current]:bg-(--ink) aria-[current]:text-white"
    >
      {item.label}
    </Link>
  ));

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <header className="sticky top-0 z-30 bg-(--bg-canvas)">
        <div className="mx-auto flex h-18 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
          <SiteLogo ink href="/candidate" />
          <nav aria-label="Dashboard" className="hidden gap-1 lg:flex">
            {links}
          </nav>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <UserAccountMenu />
          </div>
        </div>
        <nav
          ref={phoneNav}
          aria-label="Dashboard on small screens"
          className="relative flex gap-0.5 overflow-x-auto px-3 pb-2 lg:hidden"
        >
          {links}
        </nav>
      </header>
      <main
        id="main-content"
        className="mx-auto w-full max-w-[1280px] flex-1 px-4 pb-16 pt-4 sm:px-6 lg:pt-8"
      >
        {children}
      </main>
    </div>
  );
}

function SideLinks({
  area,
  nav,
  onNavigate,
}: {
  area: string;
  nav: AppNavItem[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const groups = [...new Set(nav.map((item) => item.group ?? ""))];

  return (
    <nav aria-label={`${area} dashboard`} className="flex flex-1 flex-col gap-6 px-3 pb-6">
      {groups.map((group) => (
        <div key={group}>
          {group && <p className="mb-1 px-4 text-sm text-muted-fg">{group}</p>}
          <ul className="space-y-0.5">
            {nav
              .filter((item) => (item.group ?? "") === group)
              .map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={isNavActive(pathname, item.href) ? "page" : undefined}
                    className="flex min-h-11 items-center rounded-full px-4 text-base font-semibold transition-colors hover:bg-(--btn-quiet-hover) aria-[current]:bg-(--ink) aria-[current]:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      ))}
      <Link
        href="/jobs"
        onClick={onNavigate}
        className="mt-auto flex min-h-11 items-center px-4 text-base underline-offset-4 hover:underline"
      >
        See the public job list
      </Link>
    </nav>
  );
}

/** Employers, agencies and our own team: a side menu on large screens, a slide-out menu on small ones. */
export function SideNavShell({
  area,
  nav,
  children,
}: {
  area: string;
  nav: AppNavItem[];
  children: ReactNode;
}) {
  const { homePath } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen overflow-x-clip">
      <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col overflow-y-auto lg:flex">
        <div className="px-6 pb-6 pt-4">
          <SiteLogo ink href={homePath} />
        </div>
        <SideLinks area={area} nav={nav} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-18 items-center justify-between gap-3 bg-(--bg-canvas) px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open workspace menu"
                  className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-white px-4 text-base font-bold"
                >
                  Menu
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="overflow-y-auto">
                <SheetHeader title="Menu" description={`${area} account`} />
                <SideLinks area={area} nav={nav} onNavigate={() => setMenuOpen(false)} />
              </SheetContent>
            </Sheet>
          </div>
          <p className="hidden text-base font-semibold lg:block">{area} account</p>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <UserAccountMenu />
          </div>
        </header>
        <main
          id="main-content"
          className="mx-auto w-full max-w-[1400px] flex-1 px-4 pb-16 pt-4 sm:px-6 lg:px-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
