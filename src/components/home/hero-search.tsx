"use client";

import { useRouter } from "next/navigation";
import type { FormEvent, ReactNode } from "react";

/**
 * A plain GET form, so it works before and without JavaScript.
 * The inputs are uncontrolled: anything typed while the page loads is kept.
 */
export function HeroSearch({ children }: { children: ReactNode }) {
  const router = useRouter();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const qs = new URLSearchParams();
    for (const [key, value] of new FormData(e.currentTarget)) {
      const text = String(value).trim();
      if (text) qs.set(key, text);
    }
    const tail = qs.toString();
    router.push(tail ? `/jobs?${tail}` : "/jobs");
  }

  return (
    <form
      action="/jobs"
      method="get"
      role="search"
      aria-label="Job search"
      onSubmit={handleSubmit}
      className="search"
    >
      <div className="field field-wide">
        <label htmlFor="hero-designation">Job title</label>
        <input
          id="hero-designation"
          name="designation"
          type="search"
          autoComplete="off"
          placeholder="For example, shift supervisor"
        />
      </div>
      {children}
      <button type="submit">Search jobs</button>
    </form>
  );
}
