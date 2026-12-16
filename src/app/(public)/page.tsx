import { HiringGrid } from "@/components/home/hiring-grid";
import { HomeMotion } from "@/components/home/home-motion";
import { Intro, IntroGrid } from "@/components/home/intro-grid";
import { JobBoard } from "@/components/home/job-board";
import { Screening } from "@/components/home/screening";
import { SmoothScroll } from "@/components/home/smooth-scroll";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getHomeBoard } from "@/lib/home-data";
import "./home.css";

export default async function HomePage() {
  const board = await getHomeBoard();

  return (
    <div className="home">
      <SmoothScroll />
      <SiteHeader tone="light" />
      <main id="main-content">
        <HomeMotion>
          <Intro />
          <IntroGrid />
          <section id="jobs" className="jobs">
            <JobBoard initialBoard={board} />
          </section>
          <Screening />
          <HiringGrid />
        </HomeMotion>
      </main>
      <SiteFooter />
    </div>
  );
}
