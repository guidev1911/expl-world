
import { cacheLife } from "next/cache";
import { getApiResource } from "@/services/api";
import { getCategories } from "@/services/category.service";
import { getTopicsByCategory } from "@/services/topic.service";
import type { Article, ArticleImage } from "@/types/content-api";
import type { ApiPage } from "@/types/api";

export function getArticles(): Promise<Article[]> {
  return getApiResource("/api/v1/articles") as Promise<Article[]>;
}

export async function getRandomArticlesByTopics(
  topicIds: number[],
  limit = 3,
): Promise<Article[]> {
  const articlePages = await Promise.all(
    topicIds.map((topicId) => getArticlesByTopic(topicId, 0, 100)),
  );
  const articlesById = new Map(
    articlePages
      .flatMap((page) => page.content)
      .filter((article) => article.published)
      .map((article) => [article.id, article]),
  );
  const shuffledArticles = [...articlesById.values()];

  for (let index = shuffledArticles.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffledArticles[index], shuffledArticles[randomIndex]] = [
      shuffledArticles[randomIndex],
      shuffledArticles[index],
    ];
  }

  return shuffledArticles.slice(0, limit);
}

export async function getRandomArticles(limit = 3): Promise<Article[]> {
  const categoriesPage = await getCategories(0, 100);
  const topicPages = await Promise.all(
    categoriesPage.content.map((category) =>
      getTopicsByCategory(category.id, 0, 100),
    ),
  );
  const topics = topicPages.flatMap((page) => page.content);

  return getRandomArticlesByTopics(
    topics.map((topic) => topic.id),
    limit,
  );
}

export function getArticleImages(articleId: number): Promise<ArticleImage[]> {
  return getApiResource(
    `/api/v1/articles/${articleId}/images`,
  ) as Promise<ArticleImage[]>;
}

export function getArticlesByTopic(
  topicId: number,
  page = 0,
  size = 20,
): Promise<ApiPage<Article>> {
  return getApiResource(
    `/api/v1/articles/topic/${topicId}?page=${page}&size=${size}`,
  ) as Promise<ApiPage<Article>>;
}

export async function getArticleBySlug(
  topicId: number,
  slug: string,
): Promise<Article> {
  "use cache";
  cacheLife("minutes");

  return getApiResource(
    `/api/v1/articles/topic/${topicId}/${encodeURIComponent(slug)}`,
  ) as Promise<Article>;
}
