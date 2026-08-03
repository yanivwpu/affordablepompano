type NewsletterSignupProps = {
  variant?: "full" | "compact";
};

export default function NewsletterSignup({
  variant = "full",
}: NewsletterSignupProps) {
  if (variant === "compact") {
    return (
      <div>
        <p className="font-display text-lg font-medium text-navy">
          The Pompano Post
        </p>
        <p className="mt-1 text-xs leading-relaxed text-navy/60">
          Weekly picks on food, homes, and things to do.
        </p>
        <p className="mt-3 text-xs font-medium text-navy/70">
          Newsletter signup is coming soon.
        </p>
      </div>
    );
  }

  return (
    <section className="border-t border-sand-dark/50 bg-navy py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sunset">
            The Pompano Post
          </p>
          <h2 className="font-display mt-3 text-3xl font-medium text-cream sm:text-4xl">
            Your Weekly Sunny Roundup
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-cream/75 sm:text-base">
            Restaurant picks, property alerts, excursion deals, and local event
            news — a friendly weekly note from your Pompano Beach guide.
          </p>

          <p className="mt-8 rounded-sm border border-cream/20 bg-cream/10 px-6 py-4 text-sm text-cream/90">
            Newsletter signup is coming soon.
          </p>
        </div>
      </div>
    </section>
  );
}
