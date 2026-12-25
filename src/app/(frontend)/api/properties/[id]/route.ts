import { NextResponse, type NextRequest } from "next/server";
import { getPropertyBySlugOrId } from "@/features/properties/repository";
import { defaultLocale, isLanguage } from "@/i18n";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const requested = request.nextUrl.searchParams.get("locale");
    const locale = isLanguage(requested) ? requested : defaultLocale;
    const property = await getPropertyBySlugOrId(id, locale);
    if (!property) return NextResponse.json({ error: "Property not found." }, { status: 404 });
    return NextResponse.json(property, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load property.", error);
    return NextResponse.json({ error: "Property is temporarily unavailable." }, { status: 500 });
  }
}
