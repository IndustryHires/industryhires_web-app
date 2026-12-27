import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { cn } from "@/lib/cn";

/** Header, content and footer for every public page except the homepage. */
export function PublicPage({
  children,
  className,
  footer = true,
}: {
  children: ReactNode;
  className?: string;
  footer?: boolean;
}) {
  return (
    <div className="page">
      <SiteHeader />
      <main id="main-content" className={cn(className)}>
        {children}
      </main>
      {footer && <SiteFooter />}
    </div>
  );
}
