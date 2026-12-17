import Image from "next/image"
import { Container } from "./container"
import { User } from "@/public/icons/user"

export default function Topbar() {
  const navItems = [
    {
      title: "Home",
    },
    {
      title: "Product",
    },
    {
      title: "Support",
    },
  ]
  return (
    <Container>
      <nav className="flex items-center justify-between px-8 pt-4">
        <div className="flex items-center justify-center">
          <Image
            src="/images/logo-light.png"
            alt="Scoutly Logo"
            width={40}
            height={40}
            className="dark:hidden"
          />
          <Image
            src="/images/logo-dark.png"
            alt="Scoutly Logo"
            width={40}
            height={40}
            className="hidden dark:block"
          />
          <h2 className="text-xl font-semibold tracking-tight">scoutly</h2>
        </div>

        <div className="flex items-center justify-center gap-14">
          {navItems.map((item) => (
            <div
              key={item.title}
              className="cursor-pointer text-[15px] font-medium text-neutral-500 transition-colors duration-200 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            >
              {item.title}
            </div>
          ))}
        </div>

        <button className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-white/20 bg-linear-to-b from-neutral-700 to-neutral-950 px-6 py-2.5 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_5px_rgba(0,0,0,0.3)] transition-all duration-200">
          <User className="size-5" />
          Sign In
        </button>
      </nav>
    </Container>
  )
}
