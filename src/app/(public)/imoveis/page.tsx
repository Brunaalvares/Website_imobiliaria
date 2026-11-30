import { Suspense } from "react";
import type { Metadata } from "next";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PropertyFilters } from "@/components/property/PropertyFilters";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { getPublishedCities, searchProperties } from "@/lib/properties";
import { breadcrumbJsonLd } from "@/lib/seo";
import { imoveisListingSeo } from "@/lib/imoveis-seo";
import { PROPERTY_TYPES, PURPOSES } from "@/lib/constants";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function num(v?: string | string[]) {
  if (!v || Array.isArray(v)) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function first(v?: string | string[]) {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  return imoveisListingSeo(await searchParams);
}

export default async function ImoveisPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const page = num(sp.page) || 1;
  const amenities = Array.isArray(sp.amenities)
    ? sp.amenities
    : sp.amenities
      ? [sp.amenities]
      : [];

  const purpose = first(sp.purpose);
  const type = first(sp.type);
  const city = first(sp.city) || "São Luís";
  const neighborhood = first(sp.neighborhood);
  const purposeLabel = PURPOSES.find((p) => p.value === purpose)?.label;
  const typeLabel = PROPERTY_TYPES.find((t) => t.value === type)?.label;

  const headingParts = [
    typeLabel ? `${typeLabel}s` : "Imóveis",
    purpose === "venda" ? "à venda" : purpose === "locacao" ? "para alugar" : "para comprar e alugar",
    neighborhood ? `em ${neighborhood}` : `em ${city}`,
  ];

  const [result, cities] = await Promise.all([
    searchProperties({
      q: first(sp.q),
      purpose,
      type,
      city: first(sp.city),
      neighborhood,
      minPrice: num(sp.minPrice),
      maxPrice: num(sp.maxPrice),
      minArea: num(sp.minArea),
      maxArea: num(sp.maxArea),
      bedrooms: num(sp.bedrooms),
      suites: num(sp.suites),
      bathrooms: num(sp.bathrooms),
      parking: num(sp.parking),
      furnished: first(sp.furnished) === "1",
      seaView: first(sp.seaView) === "1",
      isNew: first(sp.novo) === "1",
      amenities,
      sort: first(sp.sort) || "recentes",
      page,
      pageSize: 12,
    }),
    getPublishedCities(),
  ]);

  const params = new URLSearchParams();
  Object.entries(sp).forEach(([k, v]) => {
    if (k === "page") return;
    if (Array.isArray(v)) v.forEach((x) => params.append(k, x));
    else if (typeof v === "string" && v) params.set(k, v);
  });

  return (
    <div className="section-pad">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Imóveis em São Luís", path: "/imoveis" },
        ])}
      />
      <div className="container-site">
        <div className="mb-10 max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight text-navy md:text-5xl">
            {headingParts.join(" ")}
          </h1>
          <p className="mt-4 text-lg text-gray-muted">
            {purposeLabel || typeLabel
              ? `Resultados${typeLabel ? ` de ${typeLabel.toLowerCase()}s` : ""}${
                  purposeLabel ? ` para ${purposeLabel.toLowerCase()}` : ""
                } em ${neighborhood || city}, com orientação de Marcelo Alvares.`
              : "Explore apartamentos, casas e coberturas em São Luís (MA) com informações completas para comprar ou alugar com segurança e orientação especializada."}
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
          <Suspense fallback={<div className="rounded-2xl bg-ice p-6">Carregando filtros...</div>}>
            <PropertyFilters cities={cities} />
          </Suspense>

          <div>
            <div className="mb-6 flex items-center justify-between gap-4">
              <p className="text-sm text-gray-muted">
                {result.total} {result.total === 1 ? "imóvel encontrado" : "imóveis encontrados"}
              </p>
            </div>

            {result.items.length ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {result.items.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-light bg-ice p-12 text-center">
                <p className="text-gray-muted">Nenhum imóvel encontrado com esses filtros.</p>
                <Button href="/imoveis" variant="secondary" className="mt-4">
                  Limpar busca
                </Button>
              </div>
            )}

            {result.totalPages > 1 ? (
              <div className="mt-10 flex justify-center gap-2">
                {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((p) => {
                  const q = new URLSearchParams(params);
                  if (p <= 1) q.delete("page");
                  else q.set("page", String(p));
                  const href = q.toString() ? `/imoveis?${q.toString()}` : "/imoveis";
                  return (
                    <Button
                      key={p}
                      href={href}
                      variant={p === result.page ? "primary" : "secondary"}
                      size="sm"
                    >
                      {p}
                    </Button>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
