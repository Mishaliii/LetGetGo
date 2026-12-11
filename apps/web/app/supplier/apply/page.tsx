"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BrandHeader, Button, Input, ValidationError } from "@letgetgo/ui";
import { submitSupplierApplicationAction } from "./actions";

export default function SupplierApplyPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [type, setType] = useState<"hotel" | "tour">("hotel");
  const [location, setLocation] = useState("");
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setSubmitting(true);

    try {
      const result = await submitSupplierApplicationAction({
        email,
        password,
        businessName,
        phone,
        type,
        location,
        consent: consent as true
      });

      if (!result.ok) {
        setError(result.message);
      } else {
        setSuccessMessage(result.message);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to submit application.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-ground flex flex-col justify-between">
      <BrandHeader
        title="Become a LetGetGo Supplier"
        subtitle="Apply to list your Kerala hotel, homestay, or tour business."
      />

      <main className="flex-1 max-w-lg mx-auto w-full px-6 py-12 flex flex-col justify-center">
        <div className="bg-white border border-line p-8 sm:p-10 shadow-xs space-y-6">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wider text-navy font-semibold">
                Supplier Application
              </p>
              <h1 className="font-display text-2xl font-bold text-navy">
                Apply as a Partner
              </h1>
              <p className="text-xs text-muted">
                Submit your business details. An admin will review and activate your supplier portal access.
              </p>
            </div>
            <Link
              href="/supplier/login"
              className="shrink-0 inline-flex items-center px-3 py-1.5 border border-line bg-white text-xs font-medium text-ink hover:bg-ground"
            >
              Back
            </Link>
          </div>

          {successMessage ? (
            <div
              role="status"
              className="border border-line bg-ground p-5 space-y-3 text-sm text-navy"
            >
              <p className="font-semibold">{successMessage}</p>
              <p className="text-xs text-muted">
                You can check your application status anytime by signing in on the supplier login page.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/supplier/login"
                  className="inline-flex items-center px-4 py-2 bg-navy text-white text-xs font-semibold hover:bg-navy/90"
                >
                  Go to Supplier Login
                </Link>
                <Link
                  href="/sign-in"
                  className="inline-flex items-center px-4 py-2 border border-line bg-white text-xs font-medium text-ink hover:bg-ground"
                >
                  Back to Sign In
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {error && <ValidationError message={error} />}

              <div>
                <label className="block text-xs uppercase tracking-wider text-ink/80 font-medium mb-1" htmlFor="apply-email">
                  Email
                </label>
                <Input
                  id="apply-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="partner@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-ink/80 font-medium mb-1" htmlFor="apply-password">
                  Password
                </label>
                <Input
                  id="apply-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-ink/80 font-medium mb-1" htmlFor="apply-business">
                  Business Name
                </label>
                <Input
                  id="apply-business"
                  type="text"
                  required
                  placeholder="Munnar Valley Stay"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-ink/80 font-medium mb-1" htmlFor="apply-phone">
                    Phone
                  </label>
                  <div className="flex items-stretch">
                    <span className="inline-flex items-center px-3 border border-r-0 border-line bg-ground text-xs font-mono text-ink">
                      +91
                    </span>
                    <Input
                      id="apply-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      required
                      placeholder="9876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      disabled={submitting}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-ink/80 font-medium mb-1" htmlFor="apply-type">
                    Business Type
                  </label>
                  <select
                    id="apply-type"
                    value={type}
                    onChange={(e) => setType(e.target.value as "hotel" | "tour")}
                    disabled={submitting}
                    className="w-full h-10 border border-line bg-white px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-navy"
                  >
                    <option value="hotel">Hotel</option>
                    <option value="tour">Tour</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-ink/80 font-medium mb-1" htmlFor="apply-location">
                  Location
                </label>
                <Input
                  id="apply-location"
                  type="text"
                  required
                  placeholder="Munnar, Kerala"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-ink/85 pt-1 cursor-pointer">
                <input
                  id="apply-consent"
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  disabled={submitting}
                  className="mt-0.5 h-4 w-4 border border-line accent-navy"
                />
                <span>
                  I confirm these business details are accurate and consent to LetGetGo reviewing my supplier application.
                </span>
              </label>

              <Button
                type="submit"
                variant="primary"
                className="w-full justify-center bg-navy hover:bg-navy/90 text-white"
                disabled={submitting}
              >
                {submitting ? "Submitting request..." : "Submit Supplier Request"}
              </Button>

              <p className="text-xs text-muted text-center pt-1">
                Already an approved supplier?{" "}
                <Link href="/supplier/login" className="text-navy font-medium hover:underline">
                  Supplier Login
                </Link>
              </p>
            </form>
          )}
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-muted border-t border-line bg-white">
        &copy; {new Date().getFullYear()} LetGetGo Kerala. Supplier Onboarding.
      </footer>
    </div>
  );
}
