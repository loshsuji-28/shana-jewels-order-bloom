import { Link, useNavigate } from "@tanstack/react-router";
import type { MouseEvent } from "react";

import { FEEDBACK_FORM_URL } from "@/lib/feedback";

const COLLECTIONS = ["Gold", "Platinum", "Silver"] as const;

/** Presses the matching filter button that the Home page already renders. */
function pressHomeFilter(name: string, attempt = 0) {
  const section = document.getElementById("collection");
  const button = Array.from(
    section?.querySelectorAll<HTMLButtonElement>("button[aria-pressed]") ?? [],
  ).find((b) => b.textContent?.trim().toLowerCase() === name.toLowerCase());

  if (!section || !button) {
    if (attempt < 40) window.setTimeout(() => pressHomeFilter(name, attempt + 1), 50);
    return;
  }
  if (button.getAttribute("aria-pressed") !== "true") button.click();
  section.scrollIntoView({ behavior: "smooth" });
}

export function SiteFooter() {
  const navigate = useNavigate();

  const openCollection = (event: MouseEvent<HTMLAnchorElement>, name: string) => {
    event.preventDefault();
    void navigate({ to: "/", hash: "collection" }).then(() => pressHomeFilter(name));
  };

  return (
    <footer className="mt-24 bg-cream">
      <div className="hairline" />
      <div className="mx-auto max-w-6xl px-5 pb-8 pt-14 sm:px-8 sm:pt-20">
        <div className="grid gap-12 text-center md:grid-cols-[1.6fr_1fr_1fr] md:gap-16 md:text-left">
          <div>
            <p className="font-display text-2xl tracking-[0.3em]">SHANA JEWELS</p>
            <p className="mt-3 font-display text-lg italic text-gold-deep">
              Elegance in Every Detail.
            </p>
            <p className="mx-auto mt-5 max-w-sm text-sm font-light leading-relaxed text-muted-foreground md:mx-0">
              Discover timeless jewellery crafted to celebrate elegance, beauty and every special
              moment.
            </p>
          </div>

          <nav aria-label="Collections">
            <p className="eyebrow">Collections</p>
            <ul className="mt-5 space-y-3 text-sm">
              {COLLECTIONS.map((name) => (
                <li key={name}>
                  <Link
                    to="/"
                    hash="collection"
                    onClick={(event) => openCollection(event, name)}
                    className="tracking-wide text-foreground/80 transition-colors hover:text-gold-deep"
                  >
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="eyebrow">Contact</p>
            <dl className="mt-5 space-y-3 text-sm">
              <div>
                <dt className="inline text-muted-foreground">Email: </dt>
                <dd className="inline break-all text-foreground/80">hello@shanajewels.com</dd>
              </div>
              <div>
                <dt className="inline text-muted-foreground">Location: </dt>
                <dd className="inline text-foreground/80">Tamil Nadu, India</dd>
              </div>
            </dl>
            <a
              href={FEEDBACK_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-block text-sm tracking-wide text-foreground/80 underline decoration-gold underline-offset-4 transition-colors hover:text-gold-deep"
            >
              Customer Feedback
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center gap-2 border-t border-gold/50 pt-6 text-center text-xs tracking-wide text-muted-foreground sm:flex-row sm:justify-between">
          <p>© 2026 SHANA JEWELS. All rights reserved.</p>
          <p className="font-display text-sm italic">Designed with elegance.</p>
        </div>
      </div>
    </footer>
  );
}
