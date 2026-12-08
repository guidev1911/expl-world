
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { ArticleCard } from "@/components/common/article-card";
import { TopicCard } from "@/components/common/topic-card";
import { getRandomArticlesByTopics } from "@/services/article.service";
import { getCategoryBySlug } from "@/services/category.service";
import { getTopicsByCategory } from "@/services/topic.service";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const category = await getCategoryBySlug(slug);

    return {
      title: category.name,
      description:
        category.description ?? `Explore conteúdos sobre ${category.name}.`,
    };
  } catch {
    return { title: "Categoria não encontrada" };
  }
}

function CategoryLoading() {
  return (
    <main className="page-section page-shell">
      <div className="empty-state">
        <p>Carregando categoria...</p>
      </div>
    </main>
  );
}

async function CategoryContent({ params }: CategoryPageProps) {
  const { slug } = await params;

  let category;

  try {
    category = await getCategoryBySlug(slug);
  } catch {
    notFound();
  }

  const topicsResponse = await getTopicsByCategory(category.id);
  const categoryTopics = topicsResponse.content;
  const categoryArticles = await getRandomArticlesByTopics(
    categoryTopics.map((topic) => topic.id),
    3,
  );

  return (
    <main className="page-section page-shell">
      <nav className="breadcrumb" aria-label="Caminho da página">
        <Link href="/">Início</Link>
        <ChevronRight size={13} aria-hidden="true" />
        <span>{category.name}</span>
      </nav>

      <section className="editorial-hero">
        {category.imageUrl && (
          <Image
            className="editorial-hero__image"
            src={category.imageUrl}
            alt={category.name}
            fill
            sizes="(max-width: 700px) 100vw, 1200px"
            priority
          />
        )}

        <div className="editorial-hero__content editorial-heading">
          <p className="eyebrow">
            <span className="eyebrow__mark" /> Explore o tema
          </p>

          <h1>
            {category.name} <span>em foco.</span>
          </h1>

          <p className="editorial-heading__description">
            {category.description ??
              `Explore conteúdos sobre ${category.name}.`}
          </p>
        </div>
      </section>

      <section aria-labelledby="topics-heading">
        <div className="subsection-heading">
          <h2 id="topics-heading">Explore os tópicos</h2>
          <p>{categoryTopics.length} assuntos para começar</p>
        </div>

        {categoryTopics.length > 0 ? (
          <div className="topic-grid">
            {categoryTopics.map((topic) => (
              <TopicCard
                topic={topic}
                categorySlug={category.slug}
                key={topic.id}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>Novos tópicos desta categoria serão adicionados em breve.</p>
          </div>
        )}
      </section>

      <section aria-labelledby="category-articles-heading">
        <div className="subsection-heading">
          <h2 id="category-articles-heading">Leituras em destaque</h2>

          <Link className="text-link" href="/#latest">
            Ver todas <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {categoryArticles.length > 0 ? (
          <div className="article-grid">
            {categoryArticles.map((article, index) => (
              <ArticleCard
                article={article}
                index={index}
                key={article.slug}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>Novos artigos desta categoria serão adicionados em breve.</p>
          </div>
        )}
      </section>
    </main>
  );
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <Suspense fallback={<CategoryLoading />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}
