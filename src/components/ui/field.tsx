"use client";

import {
  createContext,
  use,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/cn";

const inputBase =
  "w-full rounded-md border border-border-strong bg-white px-3.5 text-base text-text placeholder:text-muted-fg transition-colors hover:border-(--ink) focus:border-(--ink) focus:outline-none focus:ring-2 focus:ring-(--ink) aria-invalid:border-danger disabled:cursor-not-allowed disabled:border-border disabled:bg-subtle disabled:text-muted-fg";

/** The id of the hint or error under a field, so screen readers read it with the input. */
const DescribedBy = createContext<string | undefined>(undefined);

export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const noteId = error ? `${htmlFor}-error` : hint ? `${htmlFor}-hint` : undefined;
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-semibold">
        {label}
        {required && (
          <span className="ml-0.5 text-danger" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <DescribedBy value={noteId}>{children}</DescribedBy>
      {hint && !error && (
        <p id={noteId} className="text-sm text-muted-fg">
          {hint}
        </p>
      )}
      {error && (
        <p id={noteId} role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextInput({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      aria-describedby={use(DescribedBy)}
      className={cn(inputBase, "min-h-12", className)}
      {...rest}
    />
  );
}

export function TextArea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      aria-describedby={use(DescribedBy)}
      className={cn(inputBase, "min-h-28 py-3", className)}
      {...rest}
    />
  );
}

export function Select({ className, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      aria-describedby={use(DescribedBy)}
      className={cn(inputBase, "min-h-12 cursor-pointer", className)}
      {...rest}
    />
  );
}

/** A checkbox with its full sentence as the label. */
export function Checkbox({
  className,
  children,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-3 text-base", className)}>
      <input
        type="checkbox"
        className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-(--ink)"
        {...rest}
      />
      <span className="min-w-0">{children}</span>
    </label>
  );
}
