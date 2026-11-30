import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HeroSearch } from "@/components/home/HeroSearch";
import { TestimonialsCarousel } from "@/components/home/TestimonialsCarousel";
import { PropertyCard } from "@/components/property/PropertyCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { getMostLikedProperties, getPublishedCities } from "@/lib/properties";
import { getSiteSettings } from "@/lib/settings";
import { prisma } from "@/lib/prisma";
import { publicBlogWhere } from "@/lib/blog-publish";
import { formatDate } from "@/lib/utils";
import {
  HOME_FAQS,
  SEO,
  faqJsonLd,
  realEstateAgentJsonLd,
  websiteJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: SEO.titleDefault },
  description: SEO.descriptionDefault,
  keywords: [...SEO.keywords],
  alternates: { canonical: "/" },
  openGraph: {
    title: SEO.titleDefault,
    description: SEO.descriptionDefault,
    url: "/",
    type: "website",
  },
};

export default async function HomePage() {
  const settings = await getSiteSettings();

  let liked: Awaited<ReturnType<typeof getMostLikedProperties>> = [];
  let cities: string[] = [];
  let testimonials: Awaited<ReturnType<typeof prisma.testimonial.findMany>> = [];
  let posts: {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    coverUrl: string | null;
    publishedAt: Date | null;
    category: { name: string } | null;
  }[] = [];

  try {
    [liked, cities, testimonials, posts] = await Promise.all([
      getMostLikedProperties(6),
      getPublishedCities(),
      prisma.testimonial.findMany({
        where: { published: true, authorized: true, showOnHome: true },
        orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      }),
      prisma.blogPost.findMany({
        where: publicBlogWhere(),
        orderBy: { publishedAt: "desc" },
        take: 3,
        include: { category: true },
      }),
    ]);
  } catch (error) {
    console.error("[HomePage] database error:", error);
  }

  const homeTestimonials =
    testimonials.length > 0
      ? testimonials
      : await prisma.testimonial
          .findMany({
            where: { published: true, authorized: true },
            orderBy: [{ order: "asc" }, { createdAt: "desc" }],
            take: 6,
          })
          .catch(() => []);

  return (
    <>
      <JsonLd data={realEstateAgentJsonLd(settings)} />
      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={faqJsonLd([...HOME_FAQS])} />

      <HeroSearch
        headline={settings.heroHeadline}
        subheadline={settings.heroSubheadline}
        cities={cities}
      />

      <section className="section-pad">
        <div className="container-site">
          <SectionHeading
            title="Imóveis em São Luís que mais despertam interesse"
            subtitle="Explore oportunidades selecionadas para comprar ou alugar em São Luís, com orientação especializada de Marcelo Alvares."
          />
          {liked.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {liked.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-gray-light bg-ice p-10 text-center text-gray-muted">
              Nenhum imóvel publicado ainda. Cadastre imóveis no painel administrativo.
            </p>
          )}
          <div className="mt-10 text-center">
            <Button href="/imoveis?city=São Luís" size="lg">
              Ver imóveis em São Luís
            </Button>
          </div>
        </div>
      </section>

      <section className="section-pad bg-ice">
        <div className="container-site">
          <SectionHeading
            title="A confiança de quem já fez um bom negócio"
            subtitle="Depoimentos reais de clientes que confiaram na orientação de Marcelo Alvares em São Luís."
          />
          {homeTestimonials.length > 0 ? (
            <>
              <TestimonialsCarousel testimonials={homeTestimonials} />
              <div className="mt-8 text-center">
                <Button href="/sobre" variant="secondary">
                  Conheça nossa trajetória
                </Button>
              </div>
            </>
          ) : (
            <p className="rounded-2xl border border-dashed border-gray-light bg-white p-10 text-center text-gray-muted">
              Em breve, depoimentos de clientes serão publicados aqui.
            </p>
          )}
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site grid items-center gap-10 lg:grid-cols-2">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-ice shadow-[var(--shadow)]">
            {settings.photoUrl ? (
              <Image
                src={settings.photoUrl}
                alt="Marcelo Alvares, corretor de imóveis em São Luís"
                fill
                className="object-cover"
                sizes="(max-width:1024px) 100vw, 50vw"
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-[linear-gradient(160deg,#102A43,#071D34)] p-8 text-center text-white">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-white/70">Fotografia profissional</p>
                  <p className="mt-3 text-3xl font-bold">Marcelo Alvares</p>
                  <p className="mt-2 text-sm text-white/70">Corretor de imóveis em São Luís</p>
                </div>
              </div>
            )}
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-muted">
              Corretor em São Luís
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy md:text-4xl">
              Experiência que transforma decisões em bons negócios em São Luís.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-gray-muted md:text-lg">
              Com mais de 30 anos de atuação no mercado imobiliário, Marcelo Alvares combina conhecimento
              econômico, visão estratégica e atendimento personalizado para orientar a compra, venda,
              locação e investimento de imóveis em São Luís (MA).
            </p>
            <Button href="/sobre" className="mt-8" size="lg">
              Conheça Marcelo Alvares
            </Button>
          </div>
        </div>
      </section>

      <section className="section-pad bg-ice" aria-labelledby="faq-sao-luis-title">
        <div className="container-site max-w-3xl">
          <div id="faq-sao-luis-title">
            <SectionHeading
              title="Perguntas frequentes sobre imóveis em São Luís"
              subtitle="Respostas rápidas para quem busca corretor e imóveis para comprar em São Luís."
            />
          </div>
          <div className="space-y-4">
            {HOME_FAQS.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl border border-gray-light bg-white p-5 open:shadow-[var(--shadow)]"
              >
                <summary className="cursor-pointer list-none text-lg font-semibold text-navy marker:content-none">
                  {item.question}
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-gray-muted md:text-base">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site">
          <SectionHeading
            title="Informação para decisões inteligentes"
            subtitle="Artigos sobre o mercado imobiliário de São Luís, bairros, investimentos e dicas para compradores."
          />
          {posts.length ? (
            <div className="grid gap-6 md:grid-cols-3">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="overflow-hidden rounded-2xl border border-gray-light bg-white shadow-[var(--shadow)] transition hover:-translate-y-1"
                >
                  <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/10] bg-ice">
                    {post.coverUrl ? (
                      <Image
                        src={post.coverUrl}
                        alt={post.title}
                        fill
                        className="object-cover"
                        sizes="(max-width:768px) 100vw, 33vw"
                      />
                    ) : null}
                  </Link>
                  <div className="space-y-3 p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-muted">
                      {post.category?.name || "Blog"} · {formatDate(post.publishedAt)}
                    </p>
                    <h3 className="text-lg font-bold text-navy">
                      <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                    </h3>
                    <p className="line-clamp-3 text-sm text-gray-muted">{post.excerpt}</p>
                    <Button href={`/blog/${post.slug}`} variant="secondary" size="sm">
                      Ler artigo
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-gray-light bg-ice p-8 text-center text-gray-muted">
              Nenhum artigo publicado ainda.
            </p>
          )}
          <div className="mt-10 text-center">
            <Button href="/blog" size="lg">
              Acessar o blog
            </Button>
          </div>
        </div>
      </section>

      <section className="section-pad bg-[linear-gradient(135deg,#102A43,#071D34)] text-white">
        <div className="container-site max-w-3xl text-center">
          <h2 className="text-3xl font-bold md:text-4xl">
            Procurando corretor ou imóveis para comprar em São Luís?
          </h2>
          <p className="mt-4 text-white/80">
            Conte com a experiência de Marcelo Alvares para encontrar oportunidades alinhadas ao seu estilo
            de vida e aos seus objetivos em São Luís.
          </p>
          <div className="mt-8">
            <Button
              href={settings.whatsapp ? `https://wa.me/55${settings.whatsapp.replace(/\D/g, "")}` : "/contato"}
              variant="secondary"
              size="lg"
            >
              Converse com Marcelo
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
