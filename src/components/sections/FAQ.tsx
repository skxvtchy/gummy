import { Reveal } from "@/components/ui/Reveal";
import { NUTRITION } from "@/lib/catalog";

const FAQS = [
  {
    q: "When can I get some?",
    a: "We're putting the finishing touches on the recipes now. Join the waitlist and you'll be the first to know the moment they're ready.",
  },
  {
    q: "What do you do with my email?",
    a: "We only use it to tell you about the Sunbear launch. We never sell it or share it, and you can ask us to remove it anytime.",
  },
  {
    q: "How much caffeine is in each gummy?",
    a: `Each gummy has ${NUTRITION.caffeinePerGummy}mg of natural caffeine, about half a cup of coffee. A typical serving is ${NUTRITION.gummiesPerServing} gummies (${NUTRITION.caffeinePerGummy * NUTRITION.gummiesPerServing}mg). New to caffeine? Start with one.`,
  },
  {
    q: "How many can I have in a day?",
    a: `No more than ${NUTRITION.maxGummiesPerDay} gummies (${NUTRITION.caffeinePerGummy * NUTRITION.maxGummiesPerDay}mg) per day, and count any coffee, tea or energy drinks you have too. The FDA cites 400mg a day as an amount not generally associated with negative effects for healthy adults.`,
  },
  {
    q: "When will I feel it?",
    a: "Most people notice a lift within 15 to 30 minutes, with smooth focus for 4 to 5 hours. Everybody is different, so give it a little time before reaching for another.",
  },
  {
    q: "What does the L-theanine do?",
    a: "L-theanine is an amino acid naturally found in tea leaves. It's often paired with caffeine to take the edge off, so you get focused energy without feeling wired.",
  },
  {
    q: "Are they vegan? Gluten-free?",
    a: "Yep. Our gummies are made with pectin instead of gelatin, and are vegan, gluten-free, and free of artificial dyes.",
  },
  {
    q: "Who shouldn't eat them?",
    a: "They're not for children under 18, anyone pregnant or nursing, or people sensitive to caffeine. If you have a medical condition or take medication, check with your doctor first. Keep them out of reach of kids. They look (and taste) like candy.",
  },
];

export function FAQ() {
  return (
    <section id="faq" className="px-4 pt-8 pb-28 sm:px-[50px] sm:pb-36">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1fr_1.6fr] md:gap-16">
        <Reveal>
          <h2 className="display text-[clamp(3rem,6vw,5rem)]">
            Questions?
            <br />
            <em className="text-wine">Chew on these.</em>
          </h2>
        </Reveal>
        <div className="border-t border-ink/15">
          {FAQS.map((f, i) => (
            <Reveal key={f.q} delay={i * 0.03} y={12}>
              <details className="group border-b border-ink/15">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg transition-colors hover:text-wine [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full border border-ink/30 text-lg font-light transition-transform duration-300 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="max-w-2xl pb-6 leading-relaxed text-ink/70">{f.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
