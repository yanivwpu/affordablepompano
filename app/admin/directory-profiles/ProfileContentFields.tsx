"use client";

import { useState } from "react";
import type { ListingMedia, ProfileSection } from "@/lib/directory/types";

const fieldClass = "mt-1 block w-full rounded-sm border border-sand-dark/60 bg-white p-2 text-sm text-navy";
const buttonClass = "rounded-sm border border-teal/35 px-3 py-1.5 text-sm font-semibold text-teal hover:bg-teal/10";
const blankImage = { src: "", alt: "", caption: "" };

function ImageFields({
  image,
  onChange,
  onRemove,
}: {
  image: ListingMedia;
  onChange: (image: ListingMedia) => void;
  onRemove: () => void;
}) {
  return (
    <div className="grid gap-3 rounded-sm border border-sand-dark/60 p-3 sm:grid-cols-2">
      <label className="sm:col-span-2">
        Approved image path or URL
        <input className={fieldClass} value={image.src} onChange={(event) => onChange({ ...image, src: event.target.value })} />
      </label>
      <label>
        Alt text
        <input className={fieldClass} value={image.alt} onChange={(event) => onChange({ ...image, alt: event.target.value })} />
      </label>
      <label>
        Caption
        <input className={fieldClass} value={image.caption ?? ""} onChange={(event) => onChange({ ...image, caption: event.target.value })} />
      </label>
      <button type="button" className={`${buttonClass} w-fit`} onClick={onRemove}>Remove image</button>
    </div>
  );
}

export default function ProfileContentFields({
  initialGallery,
  initialSections,
}: {
  initialGallery: ListingMedia[];
  initialSections: ProfileSection[];
}) {
  const [gallery, setGallery] = useState(initialGallery);
  const [sections, setSections] = useState(initialSections);

  function editSection(index: number, section: ProfileSection) {
    setSections((current) => current.map((item, position) => position === index ? section : item));
  }

  return (
    <>
      <input type="hidden" name="gallery" value={JSON.stringify(gallery.filter((image) => image.src || image.alt || image.caption))} />
      <input type="hidden" name="sections" value={JSON.stringify(sections.map((section) => ({
        ...section,
        items: section.items.map(({ image, ...item }) => ({
          ...item,
          image: image && (image.src || image.alt || image.caption) ? image : undefined,
        })),
      })))} />
      <fieldset className="space-y-4 sm:col-span-2">
        <legend className="mb-2 font-display text-2xl text-navy">Profile sections</legend>
        {sections.map((section, sectionIndex) => (
          <fieldset key={sectionIndex} className="space-y-4 rounded-sm border border-sand-dark/60 bg-cream p-4">
            <legend className="px-1 font-semibold text-navy">{section.title || "New section"}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label>
                Section heading
                <input className={fieldClass} value={section.title} onChange={(event) => editSection(sectionIndex, { ...section, title: event.target.value })} />
              </label>
              <label>
                Section introduction
                <input className={fieldClass} value={section.intro ?? ""} onChange={(event) => editSection(sectionIndex, { ...section, intro: event.target.value })} />
              </label>
            </div>
            {section.items.map((item, itemIndex) => {
              const editItem = (next: typeof item) => editSection(sectionIndex, {
                ...section,
                items: section.items.map((existing, position) => position === itemIndex ? next : existing),
              });
              return (
                <fieldset key={itemIndex} className="space-y-3 rounded-sm border border-sand-dark/50 p-3">
                  <legend className="px-1 text-sm font-semibold">{item.title || "New item"}</legend>
                  <label className="block">
                    Item title
                    <input className={fieldClass} value={item.title} onChange={(event) => editItem({ ...item, title: event.target.value })} />
                  </label>
                  <label className="block">
                    Description
                    <textarea className={fieldClass} rows={2} value={item.description} onChange={(event) => editItem({ ...item, description: event.target.value })} />
                  </label>
                  {item.image && <ImageFields image={item.image} onChange={(image) => editItem({ ...item, image })} onRemove={() => editItem({ ...item, image: undefined })} />}
                  <div className="flex flex-wrap gap-2">
                    {!item.image && <button type="button" className={buttonClass} onClick={() => editItem({ ...item, image: blankImage })}>Add item image</button>}
                    <button type="button" className={buttonClass} onClick={() => editSection(sectionIndex, { ...section, items: section.items.filter((_, index) => index !== itemIndex) })}>Remove item</button>
                  </div>
                </fieldset>
              );
            })}
            <div className="flex flex-wrap gap-2">
              <button type="button" className={buttonClass} onClick={() => editSection(sectionIndex, { ...section, items: [...section.items, { title: "", description: "" }] })}>Add item</button>
              <button type="button" className={buttonClass} onClick={() => setSections(sections.filter((_, index) => index !== sectionIndex))}>Remove section</button>
            </div>
          </fieldset>
        ))}
        <button type="button" className={buttonClass} onClick={() => setSections([...sections, { title: "", items: [{ title: "", description: "" }] }])}>Add profile section</button>
      </fieldset>
      <fieldset className="space-y-3 sm:col-span-2">
        <legend className="mb-2 font-display text-2xl text-navy">Gallery</legend>
        <p className="text-sm text-navy/75">Use approved Cloudinary image URLs or local image paths.</p>
        {gallery.map((image, index) => (
          <ImageFields
            key={index}
            image={image}
            onChange={(next) => setGallery(gallery.map((existing, position) => position === index ? next : existing))}
            onRemove={() => setGallery(gallery.filter((_, position) => position !== index))}
          />
        ))}
        <button type="button" className={buttonClass} onClick={() => setGallery([...gallery, blankImage])}>Add gallery image</button>
      </fieldset>
    </>
  );
}
