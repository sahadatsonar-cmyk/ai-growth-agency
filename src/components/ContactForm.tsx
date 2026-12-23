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
    <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
      {/* Honeypot field for basic spam detection */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="sm:col-span-2">
        <label
          htmlFor="contact-name"
          className="mb-2 block text-sm font-medium text-slate-200"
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
          className="w-full rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3.5 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
        />
      </div>

      <div>
        <label
          htmlFor="contact-email"
          className="mb-2 block text-sm font-medium text-slate-200"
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
          className="w-full rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3.5 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
        />
      </div>

      <div>
        <label
          htmlFor="contact-business"
          className="mb-2 block text-sm font-medium text-slate-200"
        >
          Business Name
        </label>
        <input
          id="contact-business"
          type="text"
          name="business"
          placeholder="Your business name"
          maxLength={150}
          className="w-full rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3.5 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
        />
      </div>

      <div>
        <label
          htmlFor="contact-service"
          className="mb-2 block text-sm font-medium text-slate-200"
        >
          Service Required
        </label>
        <select
          id="contact-service"
          name="service"
          required
          defaultValue=""
          className="w-full rounded-xl border border-white/10 bg-[#0d1329] px-4 py-3.5 text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
        >
          <option value="" disabled>
            Select a service
          </option>
          <option>Website Development</option>
          <option>Lead Generation</option>
          <option>AI Automation</option>
          <option>CRM Integration</option>
          <option>Paid Media Ads</option>
          <option>Data Analysis</option>
          <option>AI Video Generation &amp; Editing</option>
          <option>Other</option>
        </select>
      </div>

      <div className="sm:col-span-2">
        <label
          htmlFor="contact-message"
          className="mb-2 block text-sm font-medium text-slate-200"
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
          className="w-full resize-y rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3.5 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="sm:col-span-2 min-h-12 rounded-xl bg-gradient-to-r from-cyan-600 via-blue-700 to-violet-700 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(37,99,235,0.16)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070a1a] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Sending..." : "Send Message"}
      </button>

      {status === "success" && (
        <p role="status" className="sm:col-span-2 rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
          Thank you! Your message has been submitted successfully.
        </p>
      )}

      {error && (
        <p role="alert" className="sm:col-span-2 rounded-lg border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}
    </form>
  );
}
