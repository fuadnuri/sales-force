"use client";

import { useState, type FormEvent } from "react";

export type FormErrorKey = "messageTooShort" | "detailsTooShort" | "invalidListing" | "submitError" | "submitRateLimited";

function responseError(response: Response): FormErrorKey {
  if (response.status === 429) return "submitRateLimited";
  if (response.status === 422) return "invalidListing";
  return "submitError";
}

/** Shared submit flow: validate, post JSON, report success or a translatable error. */
export function useInquirySubmit({
  endpoint,
  buildBody,
  successMessage,
}: {
  endpoint: string;
  /** Returns the request body, or the key of a validation error. */
  buildBody: (data: FormData) => object | FormErrorKey;
  successMessage: (result: { referenceNumber?: string }) => string;
}) {
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<FormErrorKey | "">("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const body = buildBody(new FormData(form));
    if (typeof body === "string") {
      setError(body);
      return;
    }

    setSubmitting(true);
    setConfirmation("");
    setError("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        setError(responseError(response));
        return;
      }
      setConfirmation(successMessage(await response.json()));
    } catch (requestError) {
      console.error("Could not submit the form.", requestError);
      setError("submitError");
    } finally {
      setSubmitting(false);
    }
  }

  return { submit, confirmation, error, submitting };
}

export const field = (data: FormData, name: string) => String(data.get(name) || "").trim();
