"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { FiLoader } from "react-icons/fi"

type Provider = "google" | "github"

export default function Signin() {
  const [loadingProvider, setLoadingProvider] = useState<Provider | null>(null)
  const [errorMessage, setErrorMessage] = useState("")

  const handleAuth = async (provider: Provider) => {
    setLoadingProvider(provider)
    setErrorMessage("")

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${window.location.origin}/chat` },
      })

      if (error) {
        setErrorMessage(error.message)
        setLoadingProvider(null)
      }
    } catch {
      setErrorMessage("Something went wrong. Please try again.")
      setLoadingProvider(null)
    }
  }

  return (
    <main className="flex min-h-dvh flex-col bg-[#faf9ff] text-[#19191f] lg:grid lg:grid-cols-[1.08fr_0.92fr] dark:bg-[#090910] dark:text-[#f3f2f8]">
      <section className="relative hidden min-h-dvh flex-col overflow-hidden bg-[#faf9ff] px-14 py-10 text-[#19191f] lg:flex dark:bg-[#090910] dark:text-[#f3f2f8]">
        <div className="absolute inset-6 overflow-hidden rounded-2xl xl:inset-8">
          <Image
            src="/images/hero-light.png"
            alt=""
            fill
            fetchPriority="high"
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover object-bottom dark:hidden"
          />
          <Image
            src="/images/hero-dark.png"
            alt=""
            fill
            fetchPriority="high"
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="hidden object-cover object-bottom dark:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,#faf9ff_0%,rgba(250,249,255,0.82)_32%,rgba(250,249,255,0.45)_55%,transparent_76%)] dark:bg-[linear-gradient(to_bottom,#090910_0%,rgba(9,9,16,0.82)_32%,rgba(9,9,16,0.45)_55%,transparent_76%)]"
          />
        </div>

        <Link
          href="/"
          draggable={false}
          className="relative z-10 flex w-fit items-center justify-center gap-2 rounded-sm text-lg font-semibold tracking-[-0.04em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6258d9] dark:focus-visible:outline-[#aaa2ff]"
        >
          <Image
            src="/images/logo-light.png"
            alt=""
            draggable={false}
            width={38}
            height={38}
            className="dark:hidden"
          />
          <Image
            src="/images/logo-dark.png"
            alt=""
            draggable={false}
            width={38}
            height={38}
            className="hidden dark:block"
          />
          scoutly
        </Link>

        <div className="relative z-10 mt-[clamp(3rem,10vh,6rem)] max-w-147.5 lg:mt-[clamp(5rem,14vh,8rem)]">
          <h1 className="font-manrope text-[clamp(2.7rem,5.1vw,4.4rem)] leading-[1.02] font-medium tracking-[-0.065em]">
            Answers from
            <br />
            the live web.
          </h1>
          <p className="mt-5 max-w-105 text-base leading-7 text-[#555460] dark:text-[#cfceda]">
            Search the web, get a clear answer, and see the sources behind it.
          </p>
        </div>
      </section>

      <section
        aria-labelledby="signin-heading"
        aria-busy={loadingProvider !== null}
        className="relative isolate flex flex-1 items-center overflow-hidden px-7 py-14 sm:px-12 lg:min-h-dvh lg:px-14 xl:px-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden lg:hidden"
        >
          <Image
            src="/images/hero-light.png"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-bottom dark:hidden"
          />
          <Image
            src="/images/hero-dark.png"
            alt=""
            fill
            sizes="100vw"
            className="hidden object-cover object-bottom dark:block"
          />
          <div className="absolute inset-0 bg-[#faf9ff]/85 dark:bg-[#090910]/82" />
        </div>

        <div className="mx-auto w-full max-w-105">
          <Link
            href="/"
            draggable={false}
            className="mx-auto mb-8 flex w-fit items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6258d9] dark:focus-visible:outline-[#aaa2ff]"
          >
            <Image
              src="/images/logo-light.png"
              alt=""
              draggable={false}
              width={38}
              height={38}
              className="dark:hidden"
            />
            <Image
              src="/images/logo-dark.png"
              alt=""
              draggable={false}
              width={38}
              height={38}
              className="hidden dark:block"
            />
            <span className="text-xl font-semibold tracking-[-0.045em]">
              scoutly
            </span>
          </Link>

          <header className="mb-10 w-full text-center">
            <h2
              id="signin-heading"
              className="font-(family-name:--font-geist) text-[clamp(2rem,3.2vw,2.5rem)] leading-[1.12] font-semibold tracking-[-0.045em]"
            >
              Welcome to Scoutly
            </h2>
            <p className="mt-2 text-[14px] leading-7 text-[#666572] dark:text-[#aaa8b8]">
              Sign in with Google or GitHub to continue.
            </p>
          </header>

          <div className="space-y-4">
            <button
              type="button"
              onClick={() => handleAuth("google")}
              disabled={loadingProvider !== null}
              className="flex min-h-15 w-full cursor-pointer items-center justify-center gap-3 rounded-lg bg-[#5147c8] px-6 text-base font-medium text-white transition-colors hover:bg-[#4339b5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6258d9] disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none dark:bg-[#665cd6] dark:hover:bg-[#6258d0] dark:focus-visible:outline-[#aaa2ff]"
            >
              {loadingProvider === "google" ? (
                <FiLoader className="size-5 animate-spin" aria-hidden="true" />
              ) : (
                <>
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white">
                    <svg
                      viewBox="0 0 48 48"
                      className="size-4.75"
                      aria-hidden="true"
                    >
                      <path
                        fill="#FFC107"
                        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-2 4.7-4.2 6.1v5h6.8c4-3.7 6-8.8 6-14.8Z"
                      />
                      <path
                        fill="#FF3D00"
                        d="M24 44c5.4 0 10-1.8 13.4-4.8l-6.8-5c-1.8 1.2-4 1.9-6.6 1.9-5.1 0-9.4-3.5-11-8.1H6v5.1C9.4 39.6 16.2 44 24 44Z"
                      />
                      <path
                        fill="#4CAF50"
                        d="M13 28c-.4-1.2-.7-2.6-.7-4s.3-2.8.7-4v-5.1H6A20 20 0 0 0 4 24c0 3.2.7 6.3 2 9l7-5Z"
                      />
                      <path
                        fill="#1976D2"
                        d="M24 11.9c2.9 0 5.5 1 7.5 3l5.8-5.8C33.8 5.8 29.2 4 24 4 16.2 4 9.4 8.4 6 14.9l7 5c1.6-4.6 5.9-8 11-8Z"
                      />
                    </svg>
                  </span>
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleAuth("github")}
              disabled={loadingProvider !== null}
              className="flex min-h-15 w-full cursor-pointer items-center justify-center gap-3 rounded-lg border border-[#dcdbe7] bg-white px-6 text-base font-medium text-[#24232c] transition-colors hover:bg-[#f4f3fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6258d9] disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none dark:border-white/15 dark:bg-[#14141c] dark:text-[#f3f2f8] dark:hover:bg-[#1c1c27] dark:focus-visible:outline-[#aaa2ff]"
            >
              {loadingProvider === "github" ? (
                <FiLoader className="size-5 animate-spin" aria-hidden="true" />
              ) : (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    className="size-7.5 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M12 .9a11.1 11.1 0 0 0-3.5 21.6c.6.1.8-.2.8-.6v-2.1c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.6-1.3-1.6-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.7 1.3 3.3 1 .1-.7.4-1.3.7-1.6-2.6-.3-5.4-1.3-5.4-5.9 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.6-2.8 5.6-5.4 5.9.4.4.8 1.1.8 2.1v3.1c0 .4.2.7.8.6A11.1 11.1 0 0 0 12 .9Z" />
                  </svg>
                  <span>Continue with GitHub</span>
                </>
              )}
            </button>
          </div>

          {/* Announces the OAuth redirect progress to screen readers; sr-only keeps it visually hidden. */}
          <p className="sr-only" role="status" aria-live="polite">
            {loadingProvider
              ? `Connecting to ${loadingProvider === "google" ? "Google" : "GitHub"}…`
              : ""}
          </p>
          {/* Render an accessible error message only when sign-in fails. */}
          {errorMessage && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200"
            >
              {errorMessage}
            </p>
          )}
        </div>
      </section>
    </main>
  )
}
