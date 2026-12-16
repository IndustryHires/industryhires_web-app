"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Briefcase,
  Buildings,
  ClipboardText,
  ClockCounterClockwise,
  FilePdf,
  Handshake,
  House,
  List,
  ListChecks,
  MagnifyingGlass,
  ShieldCheck,
  SignOut,
  Trash,
  User,
  UserCircle,
  UsersThree,
} from "@phosphor-icons/react";
import { useAuth } from "@/components/auth/auth-provider";
import { BrandMark } from "@/components/brand-mark";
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

export type NavIconKey =
  | "home"
  | "profile"
  | "resumes"
  | "applications"
  | "jobs"
  | "browse"
  | "org"
  | "verification"
  | "members"
  | "screening"
  | "candidates"
  | "audit"
  | "deletion"
  | "hiring";

export type AppNavItem = {
  href: string;
  label: string;
  shortLabel?: string;
  icon: NavIconKey;
  group?: "Workspace" | "Organization" | "Operations";
};

export type AppShellVariant = "horizontal" | "sand-sidebar" | "basalt-rail";

function NavIcon({ name, active }: { name: NavIconKey; active: boolean }) {
  const weight = active ? ("fill" as const) : ("regular" as const);
  const props = { size: 17, weight, "aria-hidden": true as const };
  switch (name) {
    case "home":
      return <House {...props} />;
    case "profile":
      return <User {...props} />;
    case "resumes":
      return <FilePdf {...props} />;
    case "applications":
      return <ClipboardText {...props} />;
    case "jobs":
      return <Briefcase {...props} />;
    case "browse":
      return <MagnifyingGlass {...props} />;
    case "org":
      return <Buildings {...props} />;
    case "verification":
      return <ShieldCheck {...props} />;
    case "members":
      return <UsersThree {...props} />;
    case "screening":
      return <ListChecks {...props} />;
    case "candidates":
      return <UsersThree {...props} />;
    case "audit":
      return <ClockCounterClockwise {...props} />;
    case "deletion":
      return <Trash {...props} />;
    case "hiring":
      return <Handshake {...props} />;
  }
}

function isNavActive(pathname: string, href: string) {
  if (href === "/candidate" || href === "/org" || href === "/admin") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function UserAccountMenu({
  basaltResponsive = false,
  onAfterLogout,
}: {
  basaltResponsive?: boolean;
  onAfterLogout?: () => void;
}) {
  const router = useRouter();
  const { user, logout, homePath } = useAuth();

  if (!user) return null;

  async function handleLogout() {
    await logout();
    onAfterLogout?.();
    router.push("/login");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`User account menu: ${user.email}`}
          data-testid="user-menu-trigger"
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-md border px-2.5 text-xs font-medium transition-colors cursor-pointer",
            basaltResponsive
              ? "border-[#F2EFE9]/20 bg-[#F2EFE9]/5 text-[#F2EFE9] hover:bg-[#F2EFE9]/12 lg:border-border-strong/70 lg:bg-elevated lg:text-text-secondary lg:hover:border-border-strong lg:hover:bg-subtle/60 lg:hover:text-text"
              : "border-border-strong/70 bg-elevated text-text-secondary hover:border-border-strong hover:bg-subtle/60 hover:text-text",
          )}
        >
          <UserCircle size={18} weight="duotone" aria-hidden="true" />
          <span className="hidden max-w-[160px] truncate sm:inline">
            {user.email}
          </span>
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
        <DropdownMenuItem onSelect={() => router.push("/jobs")}>
          Browse Open Roles
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleLogout}>
          <SignOut size={15} aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Prototype B: Calm horizontal top workspace navigation for Candidates.
 * Zero heavy left sidebar; sticky mobile tab strip keeps core tabs 1 tap away.
 */
function HorizontalCandidateShell({
  nav,
  pathname,
  children,
}: {
  nav: AppNavItem[];
  pathname: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-canvas text-text">
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-7">
            <BrandMark href="/candidate" compact />
            <nav
              aria-label="Candidate workspace navigation"
              className="hidden items-center gap-1 md:flex"
            >
              {nav.map((item) => {
                const active = isNavActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative inline-flex h-16 items-center gap-1.5 px-3 text-sm font-medium transition-colors",
                      active
                        ? "text-accent after:absolute after:inset-x-2 after:bottom-0 after:h-[2px] after:bg-accent"
                        : "text-text-secondary hover:text-text",
                    )}
                  >
                    <NavIcon name={item.icon} active={active} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell />
            <UserAccountMenu />
          </div>
        </div>

        {/* Mobile sticky horizontal sub-navigation strip (44px touch targets) */}
        <nav
          aria-label="Candidate mobile workspace navigation"
          className="flex items-center gap-1 overflow-x-auto border-t border-border bg-surface px-3 md:hidden"
        >
          {nav.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex min-h-11 shrink-0 items-center px-3 text-xs font-semibold whitespace-nowrap transition-colors",
                  active
                    ? "text-accent after:absolute after:inset-x-2 after:bottom-0 after:h-[2px] after:bg-accent"
                    : "text-text-secondary",
                )}
              >
                {item.shortLabel ?? item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-6 lg:py-8"
      >
        {children}
      </main>
    </div>
  );
}

function GroupedSidebarList({
  area,
  nav,
  pathname,
  darkRail = false,
  onNavigate,
}: {
  area: string;
  nav: AppNavItem[];
  pathname: string;
  darkRail?: boolean;
  onNavigate?: () => void;
}) {
  const groups = Array.from(
    new Set(nav.map((item) => item.group ?? "Workspace")),
  );

  return (
    <nav
      aria-label={`${area} workspace navigation`}
      className="flex flex-1 flex-col justify-between p-3"
    >
      <div className="space-y-5">
        {groups.map((group) => {
          const items = nav.filter((n) => (n.group ?? "Workspace") === group);
          return (
            <div key={group}>
              <p
                className={cn(
                  "mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.07em]",
                  darkRail ? "text-[#B4BAB6]" : "text-muted-fg",
                )}
              >
                {group}
              </p>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const active = isNavActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative flex min-h-10 items-center gap-2.5 rounded-md px-3 text-sm font-medium transition-colors",
                          darkRail
                            ? active
                              ? "bg-[#F2EFE9]/10 text-[#F2EFE9] before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-r before:bg-[#E29872]"
                              : "text-[#B4BAB6] hover:bg-[#F2EFE9]/6 hover:text-[#F2EFE9]"
                            : active
                              ? "bg-surface text-text shadow-xs before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-r before:bg-accent"
                              : "text-text-secondary hover:bg-surface/60 hover:text-text",
                        )}
                      >
                        <span
                          className={cn(
                            darkRail
                              ? active
                                ? "text-[#E29872]"
                                : "text-[#B4BAB6]"
                              : active
                                ? "text-accent"
                                : "text-muted-fg",
                          )}
                        >
                          <NavIcon name={item.icon} active={active} />
                        </span>
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <div
        className={cn(
          "mt-6 border-t pt-3",
          darkRail ? "border-[#F2EFE9]/15" : "border-border-strong/50",
        )}
      >
        <Link
          href="/jobs"
          onClick={onNavigate}
          className={cn(
            "flex min-h-9 items-center gap-2 rounded-md px-3 text-xs font-medium transition-colors",
            darkRail
              ? "text-[#B4BAB6] hover:bg-[#F2EFE9]/6 hover:text-[#F2EFE9]"
              : "text-text-secondary hover:bg-surface/60 hover:text-text",
          )}
        >
          <MagnifyingGlass size={15} aria-hidden="true" />
          Public Job Board
        </Link>
      </div>
    </nav>
  );
}

export function AppShell({
  area,
  nav,
  variant = "sand-sidebar",
  children,
}: {
  area: string;
  nav: AppNavItem[];
  variant?: AppShellVariant;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { user, homePath } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (variant === "horizontal") {
    return (
      <HorizontalCandidateShell nav={nav} pathname={pathname}>
        {children}
      </HorizontalCandidateShell>
    );
  }

  const isBasalt = variant === "basalt-rail";
  const areaLabel = isBasalt
    ? "OPS DESK"
    : user?.role === "AGENCY_MEMBER"
      ? "Agency Desk"
      : `${area} Desk`;

  const currentNav = nav.find((n) => isNavActive(pathname, n.href)) ?? nav[0];

  return (
    <div className="flex min-h-screen overflow-x-clip bg-canvas text-text">
      {/* Desktop Persistent Sidebar: Compacted Sand (236px) for Employer / Deep Basalt (220px) for Admin */}
      <aside
        className={cn(
          "hidden shrink-0 flex-col border-r lg:flex",
          isBasalt
            ? "w-[220px] border-admin-rail bg-admin-rail text-[#F2EFE9]"
            : "w-[236px] border-border bg-subtle text-text",
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b px-4",
            isBasalt ? "border-[#F2EFE9]/15" : "border-border-strong/50",
          )}
        >
          <BrandMark
            href={homePath}
            inverted={isBasalt}
            subtitle={areaLabel}
            compact
          />
        </div>
        <GroupedSidebarList
          area={area}
          nav={nav}
          pathname={pathname}
          darkRail={isBasalt}
        />
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Bar */}
        <header
          className={cn(
            "sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b px-4 backdrop-blur-md sm:px-6",
            isBasalt
              ? "border-admin-rail bg-admin-rail text-[#F2EFE9] lg:border-border lg:bg-surface/95 lg:text-text"
              : "border-border bg-surface/95 text-text",
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="lg:hidden">
              <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
                <SheetTrigger asChild>
                  <button
                    type="button"
                    aria-label="Open workspace menu"
                    className={cn(
                      "inline-flex h-10 w-10 items-center justify-center rounded-md border cursor-pointer",
                      isBasalt
                        ? "border-[#F2EFE9]/20 bg-[#F2EFE9]/5 text-[#F2EFE9] hover:bg-[#F2EFE9]/12"
                        : "border-border-strong/70 bg-elevated text-text hover:bg-subtle/60",
                    )}
                  >
                    <List size={18} weight="bold" aria-hidden="true" />
                  </button>
                </SheetTrigger>
                <SheetContent
                  side="left"
                  className={cn(
                    isBasalt
                      ? "border-admin-rail bg-admin-rail text-[#F2EFE9]"
                      : "bg-subtle text-text",
                  )}
                >
                  <SheetHeader
                    title="IndustryHires"
                    description={areaLabel}
                    inverted={isBasalt}
                  />
                  <GroupedSidebarList
                    area={area}
                    nav={nav}
                    pathname={pathname}
                    darkRail={isBasalt}
                    onNavigate={() => setDrawerOpen(false)}
                  />
                </SheetContent>
              </Sheet>
            </div>

            <div className="min-w-0">
              <p
                className={cn(
                  "truncate text-sm font-semibold",
                  isBasalt ? "text-[#F2EFE9] lg:text-text" : "text-text",
                )}
              >
                {currentNav?.label ?? areaLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell />
            <UserAccountMenu
              basaltResponsive={isBasalt}
              onAfterLogout={() => setDrawerOpen(false)}
            />
          </div>
        </header>

        <main
          id="main-content"
          className={cn(
            "mx-auto w-full flex-1 px-4 py-6 sm:px-6 lg:px-8",
            isBasalt ? "max-w-[1440px]" : "max-w-[1200px]",
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
