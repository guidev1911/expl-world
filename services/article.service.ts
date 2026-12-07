
import { cacheLife } from "next/cache";
import { getApiResource } from "@/services/api";
import type { Article, ArticleImage } from "@/types/content-api";
import type { ApiPage } from "@/types/api";

export function getArticles(): Promise<Article[]> {
  return getApiResource("/api/v1/articles") as Promise<Article[]>;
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
