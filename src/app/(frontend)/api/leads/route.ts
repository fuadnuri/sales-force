import { NextResponse } from "next/server";
import { ApiInputError, boundedString, optionalEmail, readJsonObject, safeUtmValue, validPhone } from "@/lib/api-input";
import { getPropertyBySlugOrId } from "@/lib/property-repository";
import { getPayloadClient } from "@/lib/payload";
import { hasTrustedOrigin } from "@/lib/request-security";
import type { Language } from "@/i18n";

export const dynamic = "force-dynamic";

function localeValue(value: unknown): Language {
  if (value !== "en" && value !== "am") throw new ApiInputError("A valid language is required.");
  return value;
}

function preferredContactValue(value: unknown): "phone_call" | "whatsapp" | "email" {
  if (value !== "phone_call" && value !== "whatsapp" && value !== "email") {
    throw new ApiInputError("Choose a valid preferred contact method.");
  }
  return value;
}

function readUtm(request: Request) {
  const referer = request.headers.get("referer");
  if (!referer || !process.env.APP_ORIGIN) return { source: null, medium: null, campaign: null };
  try {
    const referrerUrl = new URL(referer);
    if (referrerUrl.origin !== new URL(process.env.APP_ORIGIN).origin) {
      return { source: null, medium: null, campaign: null };
    }
    return {
      source: safeUtmValue(referrerUrl.searchParams.get("utm_source")),
      medium: safeUtmValue(referrerUrl.searchParams.get("utm_medium")),
      campaign: safeUtmValue(referrerUrl.searchParams.get("utm_campaign")),
    };
  } catch {
    return { source: null, medium: null, campaign: null };
  }
}

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request)) {
    return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  }

  try {
    const body = await readJsonObject(request);
    const kind = body.kind;
    if (kind !== "general" && kind !== "viewing") {
      throw new ApiInputError("Choose a valid inquiry type.");
    }
    const locale = localeValue(body.locale);
    const fullName = boundedString(body.fullName, "Name", 2, 120);
    const phone = validPhone(body.phone);
    const preferredContact = preferredContactValue(body.preferredContact);
    const email = optionalEmail(body.email, preferredContact === "email");
    const subject = boundedString(body.subject, "Subject", 2, 120);
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if ((kind === "general" && message.length < 10) || message.length > 2000) {
      throw new ApiInputError("Message must contain between 10 and 2000 characters.");
    }

    let propertyId: number | undefined;
    let propertyTitle = locale === "am" ? "አጠቃላይ ጥያቄ" : "General inquiry";
    let referenceNumber = "GENERAL";
    if (kind === "viewing") {
      const propertyKey = boundedString(body.propertyId, "Property", 1, 120);
      const property = await getPropertyBySlugOrId(propertyKey, locale);
      if (!property) throw new ApiInputError("The selected property is no longer available.", 422);
      propertyTitle = locale === "am" ? property.titleAm : property.title;
      propertyId = Number(property.id);
      referenceNumber = property.referenceNumber || "UNLISTED";
    } else if (body.propertyId !== undefined && body.propertyId !== null) {
      throw new ApiInputError("General inquiries cannot include a property selection.");
    }

    const utm = readUtm(request);
    const payload = await getPayloadClient();
    const lead = await payload.create({
      collection: "leads",
      data: {
        kind,
        subject,
        fullName,
        phone,
        email,
        ...(propertyId === undefined ? {} : { property: propertyId }),
        propertyTitle,
        refCode: referenceNumber,
        preferredContact,
        message,
        status: "new_inquiry",
        locale,
        utmSource: utm.source || undefined,
        utmMedium: utm.medium || undefined,
        utmCampaign: utm.campaign || undefined,
      },
    });
    return NextResponse.json(
      { id: lead.id, referenceNumber },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof ApiInputError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Could not save an inquiry.", error);
    return NextResponse.json({ error: "Your inquiry could not be submitted. Please try again." }, { status: 500 });
  }
}
