import { Container } from "./container"
import AuthLink from "./auth-link"

export default function Hero() {
  return (
    <Container>
      <div className="s mx-auto mt-12 max-w-4xl px-8 lg:px-0">
        <h1 className="font-manrope text-3xl leading-[1.1] font-semibold tracking-tight sm:text-7xl">
          <span className="text-neutral-500 dark:text-neutral-400">
            Everything
          </span>{" "}
          you need to move{" "}
          <span className="text-neutral-500 dark:text-neutral-400">
            forward.
          </span>
        </h1>

        <div className="mt-6 font-inter text-[15px] leading-4 font-medium tracking-[0.03rem] sm:text-[16px]">
          Get clear answers from the web with sources you can trust.
        </div>

        <AuthLink className="mt-8 inline-block cursor-pointer rounded-full border border-white/20 bg-linear-to-b from-neutral-700 to-neutral-950 px-8 py-2.5 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_5px_rgba(0,0,0,0.3)] transition-all duration-150 active:translate-y-px">
          <span className="inline-block transition-transform duration-150">
            Explore Scoutly
          </span>
        </AuthLink>
      </div>
    </Container>
  )
}
