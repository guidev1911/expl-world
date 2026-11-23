
import Link from "next/link";
import { ArrowUpRight, Layers3 } from "lucide-react";
import type { Topic } from "@/types/content-api";

type TopicCardProps = {
  topic: Topic;
  categorySlug: string;
};

export function TopicCard({ topic, categorySlug }: TopicCardProps) {
  return (
    <Link
      className="topic-card"
      href={`/topics/${topic.slug}?category=${categorySlug}`}
    >
      <span className="topic-card__top">
        <span className="topic-card__label">
          <Layers3 size={15} strokeWidth={1.5} aria-hidden="true" />
          Tópico
        </span>
        <ArrowUpRight
          className="topic-card__arrow"
          size={17}
          aria-hidden="true"
        />
      </span>

      <span className="topic-card__copy">
        <span className="topic-card__title">{topic.name}</span>
        <span className="topic-card__description">
          {topic.description ?? "Explore este tópico."}
        </span>
      </span>
    </Link>
  );
}
