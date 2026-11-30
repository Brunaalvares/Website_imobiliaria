const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const SEO = {
  brand: "Marcelo Alvares",
  city: "São Luís",
  region: "MA",
  country: "BR",
  creciOrg: "CRECI-MA",
  titleDefault: "Corretor de Imóveis em São Luís | Marcelo Alvares",
  descriptionDefault:
    "Corretor de imóveis em São Luís (MA). Encontre imóveis para comprar ou alugar com a orientação de Marcelo Alvares, economista e especialista no mercado imobiliário, conselheiro do CRECI-MA.",
  keywords: [
    "corretores em São Luís",
    "corretor de imóveis São Luís",
    "imóveis para comprar em São Luís",
    "imóveis à venda São Luís",
    "apartamentos São Luís",
    "casas São Luís",
    "Marcelo Alvares",
    "CRECI-MA",
  ],
} as const;

export function absoluteUrl(path = "/") {
  const base = APP_URL.replace(/\/$/, "");
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function realEstateAgentJsonLd(settings?: {
  brandName?: string;
  phone?: string;
  email?: string;
  whatsapp?: string;
  address?: string;
  creci?: string;
  photoUrl?: string | null;
  logoUrl?: string | null;
}) {
  const name = settings?.brandName || SEO.brand;
  const telephone = settings?.phone || settings?.whatsapp || undefined;
  return {
    "@context": "https://schema.org",
    "@type": ["RealEstateAgent", "LocalBusiness", "ProfessionalService"],
    "@id": `${absoluteUrl("/")}#organizacao`,
    name,
    alternateName: "Marcelo Alvares Imóveis",
    description: SEO.descriptionDefault,
    url: absoluteUrl("/"),
    image: settings?.photoUrl || settings?.logoUrl || undefined,
    logo: settings?.logoUrl || undefined,
    telephone: telephone ? `+55${telephone.replace(/\D/g, "")}` : undefined,
    email: settings?.email || undefined,
    priceRange: "$$",
    areaServed: {
      "@type": "City",
      name: SEO.city,
      containedInPlace: {
        "@type": "State",
        name: "Maranhão",
        addressCountry: SEO.country,
      },
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: settings?.address || undefined,
      addressLocality: SEO.city,
      addressRegion: SEO.region,
      addressCountry: SEO.country,
    },
    knowsAbout: [
      "Compra de imóveis em São Luís",
      "Venda de imóveis",
      "Locação residencial",
      "Investimento imobiliário",
    ],
    sameAs: [] as string[],
    identifier: settings?.creci
      ? {
          "@type": "PropertyValue",
          name: "CRECI",
          value: `${SEO.creciOrg} ${settings.creci}`,
        }
      : undefined,
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${absoluteUrl("/")}#website`,
    name: SEO.brand,
    url: absoluteUrl("/"),
    inLanguage: "pt-BR",
    description: SEO.descriptionDefault,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${absoluteUrl("/imoveis")}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function faqJsonLd(
  items: { question: string; answer: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export const HOME_FAQS = [
  {
    question: "Como encontrar um corretor de imóveis em São Luís?",
    answer:
      "Marcelo Alvares é corretor e especialista no mercado imobiliário em São Luís (MA), conselheiro do CRECI-MA, com mais de 30 anos de experiência em compra, venda, locação e investimento.",
  },
  {
    question: "Onde comprar imóveis em São Luís com segurança?",
    answer:
      "No site de Marcelo Alvares você encontra imóveis selecionados para comprar em São Luís, com orientação personalizada em cada etapa da negociação.",
  },
  {
    question: "Quais tipos de imóveis estão disponíveis em São Luís?",
    answer:
      "Apartamentos, casas, coberturas e outras oportunidades residenciais de médio e alto padrão em São Luís e região, filtráveis por bairro, preço e características.",
  },
] as const;
