import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";

export function FinalCta() {
  return (
    <section className="px-5 py-20 sm:px-8 sm:py-28">
      <Reveal>
        <div className="mx-auto max-w-6xl overflow-hidden rounded-[16px] bg-ink px-6 py-16 text-center sm:px-12 sm:py-20">
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-[-0.03em] text-paper sm:text-5xl sm:leading-[1.08]">
            Find out what your workload should cost.
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-[17px] text-paper/70">
            One description in, one report out. See the savings before you change a line of code.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink
              href="/analyze"
              size="lg"
              className="bg-paper text-ink hover:bg-white"
            >
              Analyze Your Workload
              <ArrowRight />
            </ButtonLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
