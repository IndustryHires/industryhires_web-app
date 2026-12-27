"use client";

import { useState, type InputHTMLAttributes } from "react";
import { TextInput } from "@/components/ui/field";

/** A password box with a button to show what was typed. */
export function PasswordInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <TextInput type={show ? "text" : "password"} className="pr-20" {...props} />
      <button
        type="button"
        aria-label={show ? "Hide password" : "Show password"}
        onClick={() => setShow((v) => !v)}
        className="absolute top-1/2 right-1 inline-flex min-h-10 -translate-y-1/2 cursor-pointer items-center rounded-sm px-3 text-sm font-bold hover:bg-(--bg-canvas)"
      >
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-danger-soft px-5 py-4 font-medium text-danger">
      {message}
    </p>
  );
}
