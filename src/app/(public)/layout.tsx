import { boardClass } from "@/lib/board";
import "./board.css";

/** Public pages only. The route group adds no URL segment. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${boardClass} flex flex-1 flex-col`}>{children}</div>;
}
