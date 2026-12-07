"use client";

import { startTransition, useActionState } from "react";
import { profileFields } from "@/lib/directory/profileFields";
import type { DirectoryProfileRow } from "@/lib/directory/profiles";
import { saveDirectoryProfile } from "./actions";
import ProfileContentFields from "./ProfileContentFields";

const inputClass = "block w-full rounded-sm border border-sand-dark/60 bg-white p-2 text-sm text-navy";

export default function ProfileForm({ profile }: { profile: DirectoryProfileRow }) {
  const [error, submit, pending] = useActionState(saveDirectoryProfile, "");
  return (
    <form
      action={submit}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => submit(data));
      }}
      className="mt-8 grid gap-5 sm:grid-cols-2"
    >
      <input type="hidden" name="version" value={profile.updated_at ?? ""} />
      <label className="space-y-1">
        URL slug
        <input className={inputClass} name="slug" defaultValue={profile.slug} readOnly={Boolean(profile.slug)} required />
      </label>
      <label className="space-y-1">
        Display order
        <input className={inputClass} name="rank" type="number" min="0" defaultValue={profile.featured_rank} required />
      </label>
      {profileFields.map(([name, label, multiline]) => (
        <label key={name} className={multiline ? "space-y-1 sm:col-span-2" : "space-y-1"}>
          {label}
          {multiline ? (
            <textarea className={inputClass} name={name} rows={4} defaultValue={profile.content[name]} />
          ) : (
            <input className={inputClass} name={name} defaultValue={profile.content[name]} />
          )}
        </label>
      ))}
      <ProfileContentFields initialGallery={profile.content.gallery ?? []} initialSections={profile.content.sections ?? []} />
      <label className="sm:col-span-2">
        <input type="checkbox" name="illustrativeImages" defaultChecked={profile.content.illustrativeImages} /> Label profile imagery as illustrative
      </label>
      <label className="space-y-1">
        Directory placement
        <select className={inputClass} name="placement" defaultValue={profile.complimentary_featured ? "complimentary" : profile.plan}>
          <option value="standard">Standard</option>
          <option value="featured">Featured Business ($59/month package)</option>
          <option value="complimentary">Complimentary Featured Business</option>
        </select>
      </label>
      <label><input type="checkbox" name="published" defaultChecked={profile.published} /> Publish in the directory</label>
      <label className="sm:col-span-2">
        <input type="checkbox" name="approved" /> I verified the public claims, contact details, and permission to use the images.
      </label>
      {error && <p role="alert" className="text-coral sm:col-span-2">{error}</p>}
      <button disabled={pending} className="w-fit rounded-sm bg-teal px-5 py-2.5 font-semibold text-cream disabled:opacity-50">
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
