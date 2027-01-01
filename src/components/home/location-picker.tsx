"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CaretDown, Crosshair, MagnifyingGlass, MapPin } from "@phosphor-icons/react";
import type { BoardLocation } from "@/lib/home-board";
import { currentPosition, nearestLocation } from "@/lib/near-me";

/** A button that opens a searchable list of places, each with its number of open jobs. */
export function LocationPicker({
  locations,
  total,
  value,
  onChange,
  loading = false,
}: {
  locations: BoardLocation[];
  total: number;
  value: string;
  onChange: (id: string) => void;
  /** The places are still on their way, so the closest one is not known yet. */
  loading?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [finding, setFinding] = useState(false);
  const [problem, setProblem] = useState("");
  /** Which place was found, so the note goes away when another one is chosen. */
  const [found, setFound] = useState<{ id: string; note: string } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const all = { id: "", name: "All Locations", count: total };
  const chosen = locations.find((l) => l.id === value) ?? all;
  const wanted = text.trim().toLowerCase();
  const options = wanted
    ? locations.filter((l) => l.name.toLowerCase().includes(wanted))
    : [all, ...locations];

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  function choose(next: string) {
    onChange(next);
    close();
  }

  async function findCurrent() {
    setFinding(true);
    setProblem("");
    try {
      const nearest = nearestLocation(locations, await currentPosition());
      if (!nearest) throw new Error("No open jobs near you yet. Choose a place from the list.");
      const { location, km } = nearest;
      setFound({
        id: location.id,
        note: `${location.name} is the closest place with open jobs, about ${Math.max(1, Math.round(km))} km from you.`,
      });
      choose(location.id);
    } catch (error) {
      setProblem((error as Error).message);
    } finally {
      setFinding(false);
    }
  }

  return (
    <div
      ref={root}
      className="picker"
      onBlur={(e) => {
        // Tabbing out closes it. A press on plain text inside has no new focus, so it stays open.
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          close();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="picker-button"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={() => {
          setText("");
          setOpen(!open);
        }}
      >
        <MapPin size={22} aria-hidden="true" />
        <span>
          <span className="sr-only">Location: </span>
          {chosen.name} ({chosen.count})
        </span>
        <CaretDown size={18} weight="bold" aria-hidden="true" />
      </button>

      {open && (
        <div id={`${id}-panel`} className="picker-panel">
          <div className="board-field">
            <MagnifyingGlass size={20} aria-hidden="true" />
            <input
              type="search"
              autoComplete="off"
              aria-label="Search location"
              placeholder="Search location..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                if (wanted && options.length > 0) choose(options[0].id);
              }}
            />
          </div>
          <button
            type="button"
            className="picker-here"
            disabled={loading}
            aria-disabled={finding}
            onClick={() => {
              if (!finding) void findCurrent();
            }}
          >
            <Crosshair size={20} weight="bold" aria-hidden="true" />
            {finding ? "Finding your location..." : "Use my current location"}
          </button>
          {problem && (
            <p className="picker-note" role="alert">
              {problem}
            </p>
          )}
          {options.length > 0 ? (
            <ul className="picker-list" aria-label="Locations">
              {options.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    className="picker-option"
                    aria-pressed={l.id === chosen.id}
                    onClick={() => choose(l.id)}
                  >
                    {l.name} ({l.count})
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="picker-none">No open jobs in a place with that name.</p>
          )}
        </div>
      )}
      <div role="status">
        {found && found.id === value && <p className="picker-note">{found.note}</p>}
      </div>
    </div>
  );
}
