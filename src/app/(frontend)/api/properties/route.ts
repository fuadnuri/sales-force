import { NextResponse, type NextRequest } from "next/server";
import { listProperties } from "@/lib/property-repository";
import { emptyListingFilters, filterProperties, type ListingFilters } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams;
    const filters: ListingFilters = {
      location: query.get("location") || "",
      category: query.get("category") || "",
      type: query.get("type") || "",
      bedrooms: query.get("bedrooms") || "",
      bathrooms: query.get("bathrooms") || "",
      size: query.get("size") || "",
      min: query.get("min") || "",
      max: query.get("max") || "",
      amenities: query.get("amenities") || "",
    };
    const min = filters.min ? Number(filters.min) : null;
    const max = filters.max ? Number(filters.max) : null;
    if (
      [min, max].some((value) => value !== null && (!Number.isFinite(value) || value < 0)) ||
      (min !== null && max !== null && min > max)
    ) {
      return NextResponse.json({ error: "Invalid property filters." }, { status: 400 });
    }

    const locale = query.get("locale") === "am" ? "am" : "en";
    const properties = await listProperties(locale);
    const results = filterProperties(properties, { ...emptyListingFilters, ...filters });
    return NextResponse.json(results, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Could not load public properties.", error);
    return NextResponse.json({ error: "Properties are temporarily unavailable." }, { status: 500 });
  }
}
