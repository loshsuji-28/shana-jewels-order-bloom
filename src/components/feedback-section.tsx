import { FEEDBACK_FORM_URL } from "@/lib/feedback";

/** Invites customers to the external Google Forms survey; opens in a new tab. */
export function FeedbackSection() {
  return (
    <section
      aria-labelledby="feedback-heading"
      className="mx-auto mt-24 max-w-6xl px-5 sm:px-8"
    >
      <div className="border border-gold/50 bg-cream px-6 py-14 text-center sm:px-12 sm:py-20">
        <p className="eyebrow">Customer Feedback</p>
        <h2 id="feedback-heading" className="mt-4 text-4xl sm:text-5xl">
          Your Opinion Matters
        </h2>
        <div className="hairline mx-auto mt-6 w-40" />
        <p className="mx-auto mt-6 max-w-xl text-base font-light leading-relaxed text-muted-foreground">
          Help us create a better jewellery shopping experience. Share your preferences and
          valuable feedback with SHANA JEWELS.
        </p>
        <a
          href={FEEDBACK_FORM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-9 inline-flex h-12 items-center justify-center bg-gold px-10 text-xs font-medium uppercase tracking-[0.28em] text-foreground transition-colors hover:bg-gold-deep hover:text-background focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          Share Your Experience
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <p className="mt-5 text-xs tracking-wide text-muted-foreground">
          Takes approximately 1 minute to complete.
        </p>
      </div>
    </section>
  );
}
