import Image from "next/image"
import { Container } from "./container"
import { User } from "@/public/icons/user"
import Link from "next/link"

export default function Topbar() {
  return (
    <Container>
      <nav className="flex w-full items-center justify-between px-8 pt-4">
        <div className="flex items-center justify-center">
          <Image
            src="/images/logo-light.png"
            alt="Scoutly Logo"
            draggable={false}
            width={40}
            height={40}
            className="dark:hidden"
          />
          <Image
            src="/images/logo-dark.png"
            alt="Scoutly Logo"
            draggable={false}
            width={40}
            height={40}
            className="hidden dark:block"
          />
          <h2 className="text-xl font-semibold tracking-tight">scoutly</h2>
        </div>

        <Link
          href="/signin"
          className="flex cursor-pointer gap-2 rounded-full border border-white/20 bg-linear-to-b from-neutral-700 to-neutral-950 px-5 py-2.5 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_5px_rgba(0,0,0,0.3)] transition-all duration-150 active:translate-y-px"
        >
          <User className="size-5" />
          <span className="inline-block transition-transform duration-150">
            Sign In
          </span>
        </Link>
      </nav>
    </Container>
  )
}
