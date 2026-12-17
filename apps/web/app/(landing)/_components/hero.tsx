import { Container } from "./container"

export default function Hero() {
  return (
    <Container>
      <div className="mx-auto mt-12 max-w-4xl pb-8">
        <h1 className="font-manrope text-7xl leading-[1.1] font-semibold tracking-tight">
          <span className="text-neutral-500 dark:text-neutral-400">
            Everything
          </span>{" "}
          you need to move{" "}
          <span className="text-neutral-500 dark:text-neutral-400">
            forward.
          </span>
        </h1>

        <div className="mt-6 font-inter text-[16px] leading-4 font-medium tracking-[0.03rem]">
          Get clear answers from the web with sources you can trust.
        </div>

        <button className="mt-8 cursor-pointer rounded-full border border-white/20 bg-linear-to-b from-neutral-700 to-neutral-950 px-8 py-2.5 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_5px_rgba(0,0,0,0.3)] transition-all duration-200">
          Explore Scoutly
        </button>
      </div>
    </Container>
  )
}
