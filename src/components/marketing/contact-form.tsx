"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, TextArea, TextInput } from "@/components/ui/field";
import { SUPPORT_EMAIL } from "@/lib/site";

/** Opens the visitor's mail client with a pre-filled message (no backend endpoint required). */
export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body = `${message}\n\n— ${name} (${email})`;
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      subject || "IndustryHires enquiry",
    )}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="Your name" htmlFor="contact-name" required>
        <TextInput
          id="contact-name"
          required
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>
      <Field label="Email address" htmlFor="contact-email" required>
        <TextInput
          id="contact-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>
      <Field label="Subject" htmlFor="contact-subject">
        <TextInput
          id="contact-subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
      </Field>
      <Field
        label="Message"
        htmlFor="contact-message"
        hint="Submitting opens your email app with this message ready to send."
        required
      >
        <TextArea
          id="contact-message"
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </Field>
      <Button type="submit" size="lg">
        Send message
      </Button>
    </form>
  );
}
