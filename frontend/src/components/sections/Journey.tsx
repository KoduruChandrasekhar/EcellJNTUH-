import Image from "next/image";
import Link from "next/link";
import { ChevronTick } from "@/components/brand/ChevronPair";
import { formatMonthYear } from "@/lib/dates";

type Moment = {
  date: string;
  title: string;
  description: string;
  dateApproximate?: boolean;
  eventSlug?: string;
  poster?: string;
  posterAlt?: string;
};

/**
 * The club's story, told as a filmstrip you scroll sideways through.
 *
 * This is the one set-piece on the site: everything else is a grid or a rail of cards,
 * and a vertical timeline of fifteen entries would be a very long, very ordinary list.
 * Reading it left to right turns the same data into something you move through.
 *
 * Mechanically it is a plain overflow-x container with CSS scroll snapping — no carousel
 * library, no JavaScript, and therefore nothing to hydrate. Native scrolling also means
 * it works with a trackpad, a touchscreen, shift+wheel, and arrow keys without any of it
 * being reimplemented badly.
 *
 * The rail is keyboard reachable (`tabIndex`), because a scroll container holding content
 * must be focusable or a keyboard user cannot reach what is off-screen.
 */
export function Journey({ moments }: { moments: Moment[] }) {
  if (moments.length === 0) return null;

  return (
    <div
      tabIndex={0}
      role="group"
      aria-label="The club's story, scrollable sideways"
      className="snap-rail -mx-4 mt-12 flex gap-6 overflow-x-auto px-4 pb-6 md:mx-0 md:px-0"
    >
      {moments.map((moment, i) => (
        <article
          key={`${moment.date}-${moment.title}`}
          className="group relative w-[78vw] shrink-0 sm:w-[22rem] lg:w-[24rem]"
        >
          {/* The spine: a rule along the top with a tick marking this stop, so the strip
              reads as one continuous line rather than a row of loose cards. */}
          <div className="border-line-soft relative mb-6 border-t pt-6">
            <span className="bg-brand-yellow absolute -top-[5px] left-0 size-2.5 rounded-full" />
            <p className="text-body-3 font-condensed text-xs tracking-(--tracking-wide-label) uppercase">
              {String(i + 1).padStart(2, "0")} ·{" "}
              {moment.dateApproximate
                ? `${formatMonthYear(moment.date)} (approx.)`
                : formatMonthYear(moment.date)}
            </p>
          </div>

          {moment.poster ? (
            <div className="border-line bg-surface-3 relative aspect-4/5 overflow-hidden rounded-(--radius-card) border-[1.5px]">
              <Image
                src={moment.poster}
                alt={moment.posterAlt ?? moment.title}
                fill
                sizes="(min-width: 1024px) 384px, 78vw"
                loading="lazy"
                className="image-in object-cover transition-transform duration-(--duration-slow) group-hover:scale-[1.04]"
              />
            </div>
          ) : (
            // A moment with no event behind it — the rename, for instance. It gets a
            // panel rather than a blank, so the strip never shows a hole.
            <div className="border-line bg-surface-2 grid aspect-4/5 place-items-center rounded-(--radius-card) border-[1.5px] border-dashed p-8 text-center">
              <p className="font-display text-ink-3/60 text-3xl uppercase">{moment.title}</p>
            </div>
          )}

          <h3 className="font-condensed mt-5 text-(length:--text-heading) uppercase">
            {moment.eventSlug ? (
              <Link
                href={`/events/${moment.eventSlug}`}
                className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none"
              >
                {moment.title}
              </Link>
            ) : (
              moment.title
            )}
          </h3>
          <p className="text-body-2 mt-2 text-sm leading-relaxed">{moment.description}</p>

          {moment.eventSlug ? (
            <p className="text-brand-blue mt-3 flex items-center gap-1.5 text-sm font-semibold">
              Read more
              <ChevronTick
                tone="yellow"
                size={14}
                className="transition-transform group-hover:translate-x-1"
              />
            </p>
          ) : null}
        </article>
      ))}

      {/* A closing card, so the strip ends on the present rather than trailing off. */}
      {/* No <Reveal> inside the rail. A card scrolled off to the right never intersects
          the viewport, so an IntersectionObserver reveal would leave it stuck at opacity
          0 — permanently invisible to anyone who scrolls across. The section heading
          outside the rail carries the entrance animation instead. */}
      <article className="flex w-[78vw] shrink-0 items-center sm:w-[18rem]">
        <p className="font-display text-ink-3/50 text-4xl leading-tight uppercase">
          and
          <br />
          counting
        </p>
      </article>
    </div>
  );
}
