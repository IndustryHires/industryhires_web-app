import type { ReactNode } from "react";
import { PublicPage } from "@/components/public-page";
import { Tile, TilePhoto } from "@/components/tile";
import tower from "../../../public/images/plant/tower.jpg";

/** One photo tile and one form tile, for every account page. */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <PublicPage>
      <div className="grid gap-(--gap) lg:min-h-[calc(100svh-6rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <div className="hidden lg:block">
          <div className="sticky top-3 grid h-[calc(100svh-6rem)] min-h-120">
            <Tile tone="photo">
              <TilePhoto src={tower} alt="" sizes="45vw" position="50% 30%" eager />
              <div className="photo-copy">
                <p className="display tile-title">Plant jobs, checked on both sides</p>
                <p className="mt-3 max-w-[36ch] text-lg">
                  We check every employer. We share a resume only when the person is shortlisted.
                </p>
              </div>
            </Tile>
          </div>
        </div>
        <div className="panel flex px-(--pad) py-9 lg:px-14 lg:py-16">
          <div className="m-auto w-full max-w-xl">
            <h1 className="display text-[clamp(2.25rem,3.6vw,3.5rem)] text-balance">{title}</h1>
            <p className="mt-3 text-lg text-text-secondary">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-8 border-t border-border pt-6">{footer}</div>}
          </div>
        </div>
      </div>
    </PublicPage>
  );
}
