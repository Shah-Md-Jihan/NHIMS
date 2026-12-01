"use client";

import { useState, type FormEvent } from "react";
import { toast } from "react-toastify";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const ContactForm = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }

    setSending(true);

    try {
      const response = await fetch(`${API_BASE_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });

      const result = (await response.json()) as {
        success: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not send your message.");
      }

      toast.success(
        result.message || "Message received. Our team will get back to you soon.",
      );
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not send your message. Please try again.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6"
      onSubmit={handleSubmit}
    >
      <h2 className="text-lg font-semibold text-zinc-900">Send us a message</h2>
      <p className="mt-1 text-xs text-zinc-500">
        Tell us what you need help with and our team will respond as soon as
        possible.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-medium text-zinc-600">Full name</span>
          <input
            className="mt-1.5 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
            required
            type="text"
            value={name}
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium text-zinc-600">Email address</span>
          <input
            className="mt-1.5 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
            type="email"
            value={email}
          />
        </label>
      </div>

      <label className="mt-4 block">
        <span className="text-xs font-medium text-zinc-600">Subject</span>
        <input
          className="mt-1.5 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
          onChange={(event) => setSubject(event.target.value)}
          placeholder="How can we help?"
          type="text"
          value={subject}
        />
      </label>

      <label className="mt-4 block">
        <span className="text-xs font-medium text-zinc-600">Message</span>
        <textarea
          className="mt-1.5 min-h-32 w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Share the details of your question or request…"
          required
          value={message}
        />
      </label>

      <button
        className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#0d8a76] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0a7362] disabled:cursor-not-allowed disabled:opacity-60"
        disabled={sending}
        type="submit"
      >
        {sending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
};

export default ContactForm;
