import { NextResponse, type NextRequest } from "next/server";
import { filterProperties, filtersFromQuery } from "@/features/catalog/filters";
import { listProperties } from "@/features/properties/repository";
import { defaultLocale, isLanguage } from "@/i18n";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams;
    const filters = filtersFromQuery((key) => query.get(key) || "");
    const min = filters.min ? Number(filters.min) : null;
    const max = filters.max ? Number(filters.max) : null;
    if (
      [min, max].some((value) => value !== null && (!Number.isFinite(value) || value < 0)) ||
      (min !== null && max !== null && min > max)
    ) {
      return NextResponse.json({ error: "Invalid property filters." }, { status: 400 });
    }

    const requested = query.get("locale");
    const locale = isLanguage(requested) ? requested : defaultLocale;
    const properties = await listProperties(locale);
    const results = filterProperties(properties, filters);
    return NextResponse.json(results, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Could not load public properties.", error);
    return NextResponse.json({ error: "Properties are temporarily unavailable." }, { status: 500 });
  }
}
