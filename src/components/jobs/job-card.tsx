import Link from "next/link";
import { Briefcase, CalendarBlank, CaretRight, MapPin } from "@phosphor-icons/react";
import type { BoardJob } from "@/lib/home-board";

/** One open job, on the homepage board and on /jobs. Styles are in job-board.css. */
export function JobCard({ job }: { job: BoardJob }) {
  return (
    <Link href={`/jobs/${job.id}`} className="board-card">
      <h3 className="board-role">{job.title}</h3>
      <span className="board-facts">
        <span className="board-fact">
          <Briefcase size={19} aria-hidden="true" />
          {job.experience}
        </span>
        <span className="board-fact">
          <CalendarBlank size={19} aria-hidden="true" />
          {job.type}
        </span>
      </span>
      <span className="board-facts">
        <span className="board-pay">{job.pay ?? "Pay not shown"}</span>
        <span className="board-fact">
          <MapPin size={19} aria-hidden="true" />
          {job.location}
        </span>
      </span>
      <CaretRight className="board-go" size={20} weight="bold" aria-hidden="true" />
    </Link>
  );
}
