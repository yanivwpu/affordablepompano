import Breadcrumbs from "@/components/Breadcrumbs";
import ListingActionButtons from "@/components/ListingActionButtons";
import ProfileGallery from "@/components/ProfileGallery";
import { businessCategoryPath } from "@/lib/directory/categoryFilter";
import { getCategoryById } from "@/lib/directory/categories";
import type { DirectoryListing } from "@/lib/directory";
import Image from "next/image";

const container = "mx-auto max-w-6xl px-5 sm:px-8";
const heading = "font-display text-3xl font-medium text-navy sm:text-4xl";

export default function EnhancedBusinessProfile({ listing }: { listing: DirectoryListing }) {
  const profile = listing.enhancedProfile!;
  const category = getCategoryById("business", listing.categoryId);
  const crumbs = [{ label: "Home", href: "/" }, { label: "Local Businesses", href: "/businesses" }];
  if (category) crumbs.push({ label: category.title, href: businessCategoryPath(category.id) });

  return (
    <article className="bg-warm-white">
      <div className="border-b border-sand-dark/40 bg-cream py-4">
        <Breadcrumbs className={container} items={[...crumbs, { label: listing.name }]} />
      </div>
      <header className="relative isolate overflow-hidden bg-navy text-cream">
        {listing.image && (
          <>
            <Image src={listing.image} alt={listing.imageAlt} fill priority sizes="100vw" className="-z-20 object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/95 via-navy/80 to-navy/40" />
          </>
        )}
        <div className={`${container} flex min-h-[460px] flex-col items-start justify-center py-16 sm:min-h-[550px]`}>
          {listing.logo && <Image src={listing.logo} alt={`${listing.name} logo`} width={76} height={76} className="mb-5 size-[76px] rounded-sm bg-cream object-contain p-2" />}
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-widest">
            {listing.plan === "featured" && <span className="rounded-sm bg-coral px-2.5 py-1">Featured Business</span>}
            <span>{listing.category}</span>
          </div>
          {listing.headline && <p className="mt-5 font-semibold">{listing.name}</p>}
          <h1 className="font-display mt-2 max-w-3xl text-4xl leading-tight sm:text-6xl">{listing.headline ?? listing.name}</h1>
          <p className="mt-5 max-w-xl whitespace-pre-line text-base leading-relaxed text-cream/95 sm:text-lg">{profile.heroDescription ?? listing.shortDescription}</p>
          <div className="mt-3">
            <ListingActionButtons listing={listing} onDark />
          </div>
        </div>
      </header>

      <section className="bg-cream py-14 sm:py-20">
        <div className={`${container} grid gap-8 lg:grid-cols-[2fr_1fr]`}>
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-teal">About {listing.name}</p>
            <h2 className={heading}>{profile.aboutHeading ?? listing.name}</h2>
            <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-navy/80">{listing.fullDescription}</p>
          </div>
          {(listing.serviceArea || listing.phone || listing.email) && (
            <aside className="self-start rounded-sm border border-sand-dark/60 bg-warm-white p-6">
              {listing.serviceArea && (
                <>
                  <h2 className="font-display text-2xl text-navy">Service areas</h2>
                  <p className="mt-2 text-navy/80">{listing.serviceArea}</p>
                </>
              )}
              {(listing.phone || listing.email) && <h2 className="mt-4 font-display text-2xl text-navy">Contact</h2>}
              {listing.phone && <p className="mt-2"><a className="text-teal underline" href={`tel:${listing.phone.replace(/[^+\d]/g, "")}`}>{listing.phone}</a></p>}
              {listing.email && <p className="mt-2 break-words"><a className="text-teal underline" href={`mailto:${listing.email}`}>{listing.email}</a></p>}
            </aside>
          )}
        </div>
      </section>

      {profile.sections?.map((section, index) => (
        <section key={`${section.title}-${index}`} className="border-b border-sand-dark/35 py-12 sm:py-16">
          <div className={container}>
            <h2 className={heading}>{section.title}</h2>
            {section.intro && <p className="mt-3 text-lg text-navy/75">{section.intro}</p>}
            <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {section.items.map((item, itemIndex) => (
                <li key={`${item.title}-${itemIndex}`} className="overflow-hidden rounded-sm border border-sand-dark/60 bg-cream">
                  {item.image && (
                    <div className="relative aspect-[16/10]">
                      <Image src={item.image.src} alt={item.image.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
                    </div>
                  )}
                  <div className="p-5">
                    <h3 className="font-display text-xl font-medium text-navy">{item.title}</h3>
                    {item.description && <p className="mt-2 text-sm leading-relaxed text-navy/75">{item.description}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      {Boolean(listing.gallery?.length) && (
        <section className={`${container} py-14 sm:py-20`}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-teal">Project gallery</p>
          <h2 className={heading}>Imagine the Possibilities</h2>
          {profile.galleryIntro && <p className="mt-3 max-w-2xl text-navy/75">{profile.galleryIntro}</p>}
          <div className="mt-7"><ProfileGallery images={listing.gallery!} /></div>
        </section>
      )}

      <section className="border-t border-sand-dark/40 bg-cream py-14 sm:py-20">
        <div className={container}>
          <h2 className={heading}>{profile.closingHeading ?? `Contact ${listing.name}`}</h2>
          {profile.closingDescription && <p className="mt-4 max-w-xl text-navy/80">{profile.closingDescription}</p>}
          <ListingActionButtons listing={listing} />
          {listing.isSponsored && <p className="mt-5 text-sm text-navy/75">Featured placement is promotional and does not imply independent verification or endorsement.</p>}
        </div>
      </section>
    </article>
  );
}
