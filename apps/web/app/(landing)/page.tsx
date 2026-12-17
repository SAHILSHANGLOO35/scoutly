import Image from "next/image"
import Topbar from "./_components/topbar"
import Hero from "./_components/hero"

export default function Landing() {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-[#faf9ff] dark:bg-[#090910]">
      {/* Light mode background */}
      <Image
        src="/images/hero-light.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="pointer-events-none block object-cover object-bottom dark:hidden"
      />

      {/* Dark mode background */}
      <Image
        src="/images/hero-dark.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="pointer-events-none hidden object-cover object-bottom dark:block"
      />

      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,#faf9ff_0%,rgba(250,249,255,0.85)_20%,rgba(250,249,255,0.25)_55%,transparent_100%)] dark:bg-[linear-gradient(to_bottom,#090910_0%,rgba(9,9,16,0.9)_20%,rgba(9,9,16,0.35)_55%,transparent_100%)]" />

      {/* Actual landing page content */}
      <div className="relative z-10">
        <Topbar />
        <Hero />
      </div>
    </main>
  )
}
