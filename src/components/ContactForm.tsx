"use client";

import { useState } from "react";

export default function ContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSubmitting(true);
    setStatus("");
    setError("");

    const form = e.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      business: formData.get("business"),
      service: formData.get("service"),
      message: formData.get("message"),
      website: formData.get("website"),
    };

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      let result: unknown;
      try {
        result = await response.json();
      } catch {
        throw new Error(
          "We couldn't submit your message. Please try again later.",
        );
      }

      if (!result || typeof result !== "object" || Array.isArray(result)) {
        throw new Error(
          "We couldn't submit your message. Please try again later.",
        );
      }

      const responseData = result as Record<string, unknown>;

      if (!response.ok || responseData.success !== true) {
        throw new Error(
          typeof responseData.message === "string"
            ? responseData.message
            : "Submission failed. Please try again.",
        );
      }

      setStatus("success");
      form.reset();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Honeypot field for basic spam detection */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div>
        <label
          htmlFor="contact-name"
          className="mb-2 block text-sm font-medium"
        >
          Full Name
        </label>
        <input
          id="contact-name"
          type="text"
          name="name"
          placeholder="Enter your name"
          maxLength={100}
          required
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400"
        />
      </div>

      <div>
        <label
          htmlFor="contact-email"
          className="mb-2 block text-sm font-medium"
        >
          Email Address
        </label>
        <input
          id="contact-email"
          type="email"
          name="email"
          placeholder="you@example.com"
          maxLength={150}
          required
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400"
        />
      </div>

      <div>
        <label
          htmlFor="contact-business"
          className="mb-2 block text-sm font-medium"
        >
          Business Name
        </label>
        <input
          id="contact-business"
          type="text"
          name="business"
          placeholder="Your business name"
          maxLength={150}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400"
        />
      </div>

      <div>
        <label
          htmlFor="contact-service"
          className="mb-2 block text-sm font-medium"
        >
          Service Required
        </label>
        <select
          id="contact-service"
          name="service"
          required
          defaultValue=""
          className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-cyan-400"
        >
          <option value="" disabled>
            Select a service
          </option>
          <option>Website Development</option>
          <option>3D Website Design</option>
          <option>Lead Generation</option>
          <option>AI Automation</option>
          <option>Other</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-2 block text-sm font-medium"
        >
          Project Details
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          maxLength={3000}
          placeholder="Tell us about your project..."
          required
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Sending..." : "Send Message"}
      </button>

      {status === "success" && (
        <p role="status" className="text-sm text-green-400">
          Thank you! Your message has been submitted successfully.
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
    </form>
  );
}
