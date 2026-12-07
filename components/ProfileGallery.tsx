"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { ListingMedia } from "@/lib/directory/types";

export default function ProfileGallery({ images, illustrative }: { images: ListingMedia[]; illustrative?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const swipeStart = useRef<number | null>(null);
  const [active, setActive] = useState(0);
  const image = images[active];

  function move(direction: number) {
    setActive((index) => (index + direction + images.length) % images.length);
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
        {images.map((item, index) => (
          <button
            type="button"
            key={`${item.src}-${index}`}
            aria-label={`Enlarge image: ${item.alt}`}
            className={`relative overflow-hidden rounded-sm focus-visible:outline-2 focus-visible:outline-teal ${index === 0 ? "col-span-2 aspect-[16/10]" : "aspect-[4/3]"}`}
            onClick={(event) => {
              trigger.current = event.currentTarget;
              setActive(index);
              dialog.current?.showModal();
            }}
          >
            <Image src={item.src} alt={item.alt} fill sizes={index === 0 ? "(max-width: 640px) 100vw, 66vw" : "(max-width: 640px) 50vw, 33vw"} className="object-cover transition-transform hover:scale-105" />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label={illustrative ? "Kitchen illustrations" : "Project photos"}
        className="fixed inset-0 m-auto max-h-[95dvh] w-[min(94vw,1000px)] max-w-none overflow-auto rounded-sm bg-navy p-4 text-cream backdrop:bg-black/80"
        onClose={() => trigger.current?.focus()}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") move(-1);
          if (event.key === "ArrowRight") move(1);
        }}
      >
        <div className="mb-2 flex justify-end">
          <button type="button" className="px-3 py-2 font-semibold" onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <div
          className="relative h-[min(65dvh,650px)] touch-pan-y"
          onTouchStart={(event) => { swipeStart.current = event.touches[0].clientX; }}
          onTouchEnd={(event) => {
            if (swipeStart.current === null) return;
            const distance = event.changedTouches[0].clientX - swipeStart.current;
            if (Math.abs(distance) > 45) move(distance < 0 ? 1 : -1);
            swipeStart.current = null;
          }}
        >
          <Image src={image.src} alt={image.alt} fill sizes="(max-width: 1050px) 94vw, 1000px" className="object-contain" />
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 text-sm">
          {images.length > 1 && <button type="button" className="px-2 py-2" onClick={() => move(-1)}>Previous</button>}
          <p aria-live="polite" className="flex-1 text-center">{image.caption ?? image.alt} ({active + 1} of {images.length})</p>
          {images.length > 1 && <button type="button" className="px-2 py-2" onClick={() => move(1)}>Next</button>}
        </div>
      </dialog>
    </>
  );
}
