"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Description as SheetDescription, Title as SheetTitle } from "@radix-ui/react-dialog";
import { SignOut, UserCircle } from "@phosphor-icons/react";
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
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/cn";

const EMPLOYER_PATHS = ["/employers", "/companies", "/agencies"];

const mainLinks = [
  { href: "/", label: "Home" },
  { href: "/jobs", label: "Find jobs" },
  { href: "/employers", label: "For employers" },
];

const menuLinks = [
  ...mainLinks,
  { href: "/candidates", label: "For job seekers" },
  { href: "/how-screening-works", label: "How screening works" },
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact us" },
];

const inkButton =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-(--ink) px-5 text-base font-bold text-white transition-colors hover:bg-(--safety-yellow) hover:text-(--ink) active:translate-y-px";

const quiet = "transition-colors hover:bg-black/8";

const menuPrimary = `${inkButton} min-h-13 text-lg`;
const menuSecondary =
  "inline-flex min-h-13 items-center justify-center rounded-full bg-(--bg-canvas) text-lg font-bold transition-colors hover:bg-(--btn-quiet-hover)";

function isActive(pathname: string, href: string) {
  if (href === "/employers") return EMPLOYER_PATHS.includes(pathname);
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Slides the header away while scrolling down and brings it back on the way up. */
function useHideOnScroll() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const header = ref.current;
    if (!header) return;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      header.toggleAttribute("data-hidden", y > last && y > 160);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      header.removeAttribute("data-hidden");
    };
  }, []);
  return ref;
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, ready, homePath, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const signedIn = ready && user;
  const closeMenu = () => setMobileOpen(false);
  const header = useHideOnScroll();

  async function handleLogout() {
    await logout();
    setMobileOpen(false);
    router.push("/");
  }

  return (
    <header
      ref={header}
      className="sticky top-0 z-40 bg-(--grid-bg) transition-transform duration-300 ease-out focus-within:translate-y-0! data-hidden:-translate-y-full"
    >
      <div className="mx-auto flex h-16 max-w-[1920px] items-center justify-between gap-2 px-4 max-[379px]:px-3 sm:gap-4 sm:px-6 lg:h-18 lg:px-7">
        <div className="flex items-center gap-6">
          <SiteLogo ink />
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {mainLinks.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center rounded-full px-4.5 text-lg font-bold",
                    active ? "bg-white" : quiet,
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 md:flex">
            {signedIn ? (
              <>
                <NotificationBell />
                <Link href={homePath} className={inkButton}>
                  My dashboard
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      data-testid="user-menu-trigger"
                      aria-label={`User account menu: ${user.email}`}
                      className={cn(
                        "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-base font-medium",
                        quiet,
                      )}
                    >
                      <UserCircle size={20} aria-hidden="true" />
                      <span className="max-w-[140px] truncate">{user.email}</span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <p className="max-w-[260px] truncate px-2.5 py-2 text-base font-bold">
                      {user.email}
                    </p>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="min-h-11 text-base"
                      onSelect={() => router.push(homePath)}
                    >
                      My dashboard
                    </DropdownMenuItem>
                    <DropdownMenuItem className="min-h-11 text-base" onSelect={handleLogout}>
                      <SignOut size={18} aria-hidden="true" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-full px-4 text-base font-bold",
                    quiet,
                  )}
                >
                  Log in
                </Link>
                <Link href="/register" className={inkButton}>
                  Register
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <Link href="/jobs" className={cn(inkButton, "px-4 whitespace-nowrap")}>
              Find jobs
            </Link>
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open navigation menu"
                  className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-white px-4 text-base font-bold active:translate-y-px"
                >
                  Menu
                </button>
              </SheetTrigger>
              <SheetContent side="right">
                <div className="flex items-center justify-between gap-4 px-5 py-3">
                  <div>
                    <SheetTitle className="display text-2xl">Menu</SheetTitle>
                    <SheetDescription className="text-sm text-muted-fg">
                      Plant jobs worldwide
                    </SheetDescription>
                  </div>
                  <SheetClose className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-(--bg-canvas) px-4 text-base font-bold active:translate-y-px">
                    Close
                  </SheetClose>
                </div>
                <nav
                  aria-label="Mobile navigation"
                  className="flex flex-1 flex-col gap-8 overflow-y-auto px-5 pb-6 pt-2"
                >
                  <ul>
                    {menuLinks.map((item) => {
                      const active = isActive(pathname, item.href);
                      return (
                        <li key={item.href} className="border-b border-border">
                          <Link
                            href={item.href}
                            onClick={closeMenu}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              "display flex min-h-15 items-center text-3xl",
                              active &&
                                "underline decoration-(--safety-yellow) decoration-4 underline-offset-8",
                            )}
                          >
                            {item.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="grid gap-3">
                    {signedIn ? (
                      <>
                        <p className="truncate text-base">Signed in as {user.email}</p>
                        <Link href={homePath} onClick={closeMenu} className={menuPrimary}>
                          My dashboard
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className={cn(menuSecondary, "cursor-pointer")}
                        >
                          Sign out
                        </button>
                      </>
                    ) : (
                      <>
                        <Link href="/register" onClick={closeMenu} className={menuPrimary}>
                          Register
                        </Link>
                        <Link href="/login" onClick={closeMenu} className={menuSecondary}>
                          Log in
                        </Link>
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
