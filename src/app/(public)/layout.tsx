import "./site.css";
import "./job-board.css";

/** Public pages only. The route group adds no URL segment. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <div className="board flex flex-1 flex-col">{children}</div>;
}
