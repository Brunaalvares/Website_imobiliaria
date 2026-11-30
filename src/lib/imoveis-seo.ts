import type { Metadata } from "next";
import { PROPERTY_TYPES, PURPOSES } from "@/lib/constants";

function first(v?: string | string[]) {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

export function imoveisListingSeo(
  sp: Record<string, string | string[] | undefined>,
): Metadata {
  const purpose = first(sp.purpose);
  const type = first(sp.type);
  const city = first(sp.city) || "São Luís";
  const neighborhood = first(sp.neighborhood);
  const q = first(sp.q);
  const isNew = first(sp.novo) === "1";
  const page = Number(first(sp.page) || "1") || 1;

  const purposeLabel = PURPOSES.find((p) => p.value === purpose)?.label;
  const typeLabel = PROPERTY_TYPES.find((t) => t.value === type)?.label;

  const filterKeys = Object.entries(sp).filter(([key, value]) => {
    if (key === "page" && (!value || value === "1")) return false;
    if (Array.isArray(value)) return value.some(Boolean);
    return Boolean(typeof value === "string" && value.trim());
  });
  const isFiltered = filterKeys.length > 0;

  const parts: string[] = [];
  if (typeLabel) parts.push(typeLabel + (typeLabel.endsWith("s") ? "" : "s"));
  if (purpose === "venda") parts.push("à venda");
  else if (purpose === "locacao") parts.push("para alugar");
  else if (!typeLabel) parts.push("para comprar e alugar");
  if (isNew) parts.push("lançamentos");
  if (neighborhood) parts.push(`em ${neighborhood}`);
  else parts.push(`em ${city}`);
  if (q) parts.push(`· busca “${q}”`);
  if (page > 1) parts.push(`· página ${page}`);

  const title =
    parts.length > 0
      ? parts.join(" ")
      : "Imóveis para comprar e alugar em São Luís";

  const description = [
    typeLabel ? `${typeLabel}s` : "Apartamentos, casas e coberturas",
    purpose === "locacao" ? "para alugar" : purpose === "venda" ? "à venda" : "à venda e para alugar",
    neighborhood ? `no bairro ${neighborhood},` : "",
    `em ${city} (MA).`,
    "Filtros por preço, tipo e características — orientação de Marcelo Alvares, corretor CRECI-MA.",
    page > 1 ? `Página ${page} dos resultados.` : "",
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  return {
    title,
    description,
    keywords: [
      `imóveis ${city}`,
      purpose === "locacao" ? `aluguel ${city}` : `imóveis para comprar em ${city}`,
      typeLabel ? `${typeLabel.toLowerCase()} ${city}` : "apartamentos São Luís",
    ],
    alternates: { canonical: "/imoveis" },
    robots: isFiltered
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title: `${title} | Marcelo Alvares`,
      description,
      url: "/imoveis",
    },
  };
}
