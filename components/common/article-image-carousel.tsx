"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type { ArticleImage } from "@/types/content-api";

type ArticleImageCarouselProps = {
  images: ArticleImage[];
  articleTitle: string;
};

export function ArticleImageCarousel({
  images,
  articleTitle,
}: ArticleImageCarouselProps) {
  const [selectedImage, setSelectedImage] = useState<ArticleImage | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (selectedImage && dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  }, [selectedImage]);

  if (images.length === 0) {
    return null;
  }

  const copiesPerLoop = Math.max(1, Math.ceil(4 / images.length));
  const loopImages = Array.from({ length: copiesPerLoop }, () => images).flat();

  return (
    <>
      <div
        className="article-image-gallery__viewport"
        role="region"
        aria-label="Imagens relacionadas do artigo"
      >
        <div
          className={`article-image-gallery__track${
            selectedImage ? " article-image-gallery__track--paused" : ""
          }`}
        >
          {[false, true].map((isDuplicate) => (
            <div
              className="article-image-gallery__group"
              key={isDuplicate ? "duplicate" : "original"}
              aria-hidden={isDuplicate}
            >
              {loopImages.map((image, index) => {
                const altText =
                  image.altText?.trim() ||
                  `Imagem ${((index % images.length) + 1)} do artigo ${articleTitle}`;
                const isRepeatedCopy = index >= images.length;

                return (
                  <button
                    className="article-image-gallery__item"
                    type="button"
                    key={`${isDuplicate ? "duplicate" : "original"}-${index}`}
                    tabIndex={isDuplicate || isRepeatedCopy ? -1 : 0}
                    aria-hidden={isDuplicate || isRepeatedCopy}
                    aria-label={`Ampliar imagem ${((index % images.length) + 1)}: ${altText}`}
                    onClick={() => setSelectedImage(image)}
                  >
                    <span className="article-image-gallery__image">
                      <Image
                        src={image.imageUrl}
                        alt={isDuplicate || isRepeatedCopy ? "" : altText}
                        fill
                        sizes="(max-width: 700px) 92vw, 500px"
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <dialog
        className="article-image-preview"
        ref={dialogRef}
        aria-label={
          selectedImage
            ? `Visualização ampliada: ${
                selectedImage.altText?.trim() || articleTitle
              }`
            : "Visualização ampliada"
        }
        onClose={() => setSelectedImage(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            event.currentTarget.close();
          }
        }}
      >
        <button
          className="article-image-preview__close"
          type="button"
          aria-label="Fechar visualização"
          onClick={() => dialogRef.current?.close()}
        >
          <X size={20} aria-hidden="true" />
        </button>
        {selectedImage && (
          <div className="article-image-preview__image">
            <Image
              src={selectedImage.imageUrl}
              alt={
                selectedImage.altText?.trim() ||
                `Imagem do artigo ${articleTitle}`
              }
              fill
              sizes="(max-width: 1000px) 92vw, 960px"
            />
          </div>
        )}
      </dialog>
    </>
  );
}
