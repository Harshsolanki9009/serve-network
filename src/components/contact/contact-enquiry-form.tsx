"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ContactEnquiryForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [productName, setProductName] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitted(false);
    setSubmitting(true);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: name,
          customer_email: email,
          customer_phone: phone,
          product_name: productName,
          message,
          source: "contact",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send your enquiry right now.");
        return;
      }

      setSubmitted(true);
      setName("");
      setEmail("");
      setPhone("");
      setProductName("");
      setMessage("");
    } catch {
      setError("Network error while submitting your enquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {submitted ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-primary/30 bg-[#EFF5FD] p-3.5 text-xs font-medium text-primary"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <span>
            Enquiry received! Our team will respond via email or WhatsApp soon.
          </span>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="enq-name">Your Name *</Label>
          <Input
            id="enq-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="enq-email">Email Address</Label>
          <Input
            id="enq-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="enq-phone">WhatsApp / Phone Number</Label>
          <Input
            id="enq-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 ..."
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="enq-prod">Product / Plan of Interest</Label>
          <Input
            id="enq-prod"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder="e.g. Canva Pro 3 Years"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="enq-msg">Message *</Label>
        <Textarea
          id="enq-msg"
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask about availability, activation method, or order status..."
        />
      </div>

      <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
        <Send className="size-4" />
        <span>{submitting ? "Sending..." : "Submit Enquiry"}</span>
      </Button>
    </form>
  );
}
