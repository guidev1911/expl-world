
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Clock3 } from "lucide-react";

import {
  getArticleBySlug,
  getArticleImages,
} from "@/services/article.service";
import { getArticleSections } from "@/services/article-section.service";
import { ApiError } from "@/types/api";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ topicId?: string }>;
};

async function getArticleData(topicId: number, slug: string) {
  try {
    const article = await getArticleBySlug(topicId, slug);
    const [sectionsPage, articleImages] = await Promise.all([
      getArticleSections(article.id),
      getArticleImages(article.id),
    ]);

    const sections = [...sectionsPage.content].sort(
      (a, b) => a.displayOrder - b.displayOrder
    );

    return { article, sections, articleImages };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }
}

export async function generateMetadata({
  params,
  searchParams,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const { topicId: topicIdParam } = await searchParams;
  const topicId = Number(topicIdParam);

  if (!Number.isInteger(topicId) || topicId <= 0) {
    return { title: "Artigo não encontrado" };
  }

  const { article } = await getArticleData(topicId, slug);

  return {
    title: article.title,
    description: article.shortDescription,
  };
}

export default async function ArticlePage({
  params,
  searchParams,
}: ArticlePageProps) {
  const { slug } = await params;
  const { topicId: topicIdParam } = await searchParams;
  const topicId = Number(topicIdParam);

  if (!Number.isInteger(topicId) || topicId <= 0) {
    notFound();
  }

  const { article, sections, articleImages } = await getArticleData(
    topicId,
    slug,
  );

  const readingContent = sections
    .map((section) => section.content)
    .join(" ");

  const wordCount = `${article.description} ${readingContent}`
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <main className="page-section page-shell">
      <nav className="breadcrumb" aria-label="Caminho da página">
        <Link href="/">Início</Link>
        <ChevronRight size={13} aria-hidden="true" />
        <span>{article.topicName}</span>
        <ChevronRight size={13} aria-hidden="true" />
        <span>Artigo</span>
      </nav>

      <header
        className="editorial-heading"
        style={{ maxWidth: 850, marginBottom: 35 }}
      >
        <p className="eyebrow">
          <span className="eyebrow__mark" />
          {article.topicName}
        </p>

        <h1 className="editorial-heading__plain">
          {article.title}
        </h1>

        <p className="editorial-heading__description">
          {article.description}
        </p>

        <div className="editorial-heading__meta">
          <span>
            <Clock3 size={14} aria-hidden="true" />
            {readTime} min de leitura
          </span>
          <span>Artigo</span>
        </div>
      </header>

      <div className="editorial-layout">
        <article className="article-reading">
          {article.imageUrl && (
            <div className="article-reading__cover">
              <Image
                src={article.imageUrl}
                alt={article.title}
                fill
                priority
                sizes="(max-width: 700px) 100vw, 760px"
              />
            </div>
          )}

          <p className="article-reading__intro">
            {article.shortDescription}
          </p>

          {sections.map((section) => (
            <section
              className="article-section"
              id={`section-${section.id}`}
              key={section.id}
            >
              <h2>{section.title}</h2>
              <p className="whitespace-pre-line">{section.content}</p>
            </section>
          ))}

          {articleImages.length > 0 && (
            <section
              className="article-image-gallery"
              aria-labelledby="article-image-gallery-title"
            >
              <h2 id="article-image-gallery-title">Imagens relacionadas</h2>
              <div
                className="article-image-gallery__viewport"
                role="region"
                aria-label="Carrossel de imagens relacionadas"
                tabIndex={0}
              >
                <div
                  className={`article-image-gallery__track${
                    articleImages.length > 1
                      ? " article-image-gallery__track--moving"
                      : ""
                  }`}
                >
                  {[false, ...(articleImages.length > 1 ? [true] : [])].map(
                    (isDuplicate) => (
                      <div
                        className="article-image-gallery__group"
                        key={isDuplicate ? "duplicate" : "original"}
                        aria-hidden={isDuplicate}
                      >
                        {articleImages.map((image, index) => {
                          const caption = image.altText?.trim();
                          const altText =
                            caption ||
                            `Imagem ${index + 1} do artigo ${article.title}`;

                          return (
                            <figure
                              className="article-image-gallery__item"
                              key={image.id}
                            >
                              <div className="article-image-gallery__image">
                                <Image
                                  src={image.imageUrl}
                                  alt={altText}
                                  fill
                                  sizes="(max-width: 700px) 78vw, 620px"
                                />
                              </div>
                            </figure>
                          );
                        })}
                      </div>
                    ),
                  )}
                </div>
              </div>
            </section>
          )}
        </article>

        {sections.length > 0 && (
          <aside className="article-sidebar">
            <h2 className="article-sidebar__title">
              Nesta leitura
            </h2>

            <nav
              className="article-sidebar__links"
              aria-label="Seções do artigo"
            >
              {sections.map((section) => (
                <a
                  href={`#section-${section.id}`}
                  key={section.id}
                >
                  {section.title}
                </a>
              ))}
            </nav>
          </aside>
        )}
      </div>
    </main>
  );
}
