import { NextResponse } from "next/server";
import { ApiInputError, boundedString, readJsonObject, validPhone } from "@/lib/api-input";
import { hasTrustedOrigin } from "@/lib/request-security";
import { getPropertyBySlugOrId } from "@/lib/property-repository";
import { getPayloadClient } from "@/lib/payload";
import type { Language } from "@/i18n";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request)) {
    return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  }

  try {
    const body = await readJsonObject(request);
    const locale = body.locale;
    if (locale !== "en" && locale !== "am") throw new ApiInputError("A valid language is required.");
    const propertyId = boundedString(body.propertyId, "Property", 1, 120);
    const fullName = boundedString(body.fullName, "Name", 2, 120);
    const phone = validPhone(body.phone);
    const issue = boundedString(body.issue, "Issue", 2, 120);
    const details = boundedString(body.details, "Details", 10, 5000);
    const property = await getPropertyBySlugOrId(propertyId, locale);
    if (!property) throw new ApiInputError("The selected property is no longer available.", 422);

    const payload = await getPayloadClient();
    const report = await payload.create({
      collection: "listing-reports",
      data: {
        property: Number(property.id),
        propertyTitle: locale === "am" ? property.titleAm : property.title,
        refCode: property.referenceNumber || "UNLISTED",
        fullName,
        phone,
        issue,
        details,
        locale,
        status: "new",
      },
    });
    return NextResponse.json(
      { id: report.id, referenceNumber: property.referenceNumber || "UNLISTED" },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof ApiInputError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Could not save a listing report.", error);
    return NextResponse.json({ error: "Your report could not be submitted. Please try again." }, { status: 500 });
  }
}
