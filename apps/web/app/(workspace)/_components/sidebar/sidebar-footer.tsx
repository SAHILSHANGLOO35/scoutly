"use client"

import { useEffect, useRef, useState } from "react"
import type { User } from "@supabase/supabase-js"
import { LuChevronsUpDown, LuLogOut } from "react-icons/lu"

type SidebarFooterProps = {
  user: User | null
  onLogout: () => Promise<boolean>
  collapsed?: boolean
}

const getMetadataString = (user: User | null, keys: string[]) => {
  for (const key of keys) {
    const value = user?.user_metadata[key]
    if (typeof value === "string" && value.trim()) return value
  }
}

export const SidebarFooter = ({
  user,
  onLogout,
  collapsed = false,
}: SidebarFooterProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const [menuPos, setMenuPos] = useState<{
    left: number
    bottom: number
  } | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const menuId = collapsed
    ? "sidebar-account-menu-collapsed"
    : "sidebar-account-menu"

  const email = user?.email ?? "Not signed in"
  const name =
    getMetadataString(user, [
      "full_name",
      "name",
      "preferred_username",
      "user_name",
    ]) ??
    user?.email?.split("@")[0] ??
    "Account"

  const avatarUrl = getMetadataString(user, ["avatar_url", "picture"])

  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target)
      ) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen])

  // Close the menu if the sidebar switches between collapsed/expanded
  useEffect(() => {
    setIsOpen(false)
  }, [collapsed])

  const handleToggle = () => {
    if (!isOpen && collapsed && triggerRef.current) {
      // Collapsed sidebar clips overflow, so open the menu with fixed
      // positioning to the right of the avatar.
      const rect = triggerRef.current.getBoundingClientRect()
      setMenuPos({
        left: rect.right + 12,
        bottom: window.innerHeight - rect.bottom,
      })
    }
    setIsOpen((open) => !open)
  }

  const handleLogout = async () => {
    if (await onLogout()) setIsOpen(false)
  }

  // Skeleton Loader
  if (!user) {
    if (collapsed) {
      return (
        <div
          aria-label="Loading account"
          aria-busy="true"
          className="size-9 animate-pulse rounded-lg bg-neutral-800"
        />
      )
    }

    return (
      <div
        aria-label="Loading account"
        aria-busy="true"
        className="flex w-full items-center gap-3 rounded-md border border-neutral-800 bg-neutral-900/80 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_1px_2px_rgba(0,0,0,0.4)]"
      >
        <div className="size-10 shrink-0 animate-pulse rounded-lg bg-neutral-800" />
        <div className="flex min-w-0 flex-1 animate-pulse flex-col gap-2">
          <div className="h-3 w-2/3 rounded bg-neutral-800" />
          <div className="h-3 w-full rounded bg-neutral-800" />
        </div>
      </div>
    )
  }

  const menuPositionClass = collapsed
    ? "fixed z-50 w-64"
    : "absolute inset-x-0 bottom-[calc(100%+0.5rem)] z-50"

  return (
    <div
      ref={menuRef}
      className={`group relative font-geist ${collapsed ? "" : "w-full"}`}
    >
      {isOpen && (
        <div
          id={menuId}
          style={
            collapsed && menuPos
              ? { left: menuPos.left, bottom: menuPos.bottom }
              : undefined
          }
          className={`${menuPositionClass} overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 text-neutral-100 shadow-[0_8px_24px_rgba(0,0,0,0.45)]`}
        >
          <div className="flex items-center gap-3 border-b border-neutral-800 px-3 py-3">
            <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-800 text-sm font-semibold text-neutral-200">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt=""
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="size-full object-cover brightness-110"
                />
              ) : (
                initials
              )}
            </div>

            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-semibold">{name}</span>
              <span className="truncate font-geist text-[13px] tracking-tight text-neutral-400">
                {email}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left text-sm text-neutral-200 transition-all duration-200 ease-in-out hover:bg-neutral-800/80 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-neutral-400"
          >
            <LuLogOut aria-hidden="true" className="size-4 text-neutral-400" />
            <span>Log out</span>
          </button>
        </div>
      )}

      {collapsed ? (
        <button
          ref={triggerRef}
          type="button"
          aria-label={`Account: ${name}`}
          aria-expanded={isOpen}
          aria-controls={menuId}
          onClick={handleToggle}
          className="flex size-9 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-neutral-800 bg-neutral-800 text-xs font-semibold text-neutral-200 transition-all duration-200 ease-in-out hover:border-neutral-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-400"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt=""
              draggable={false}
              referrerPolicy="no-referrer"
              className="size-full object-cover group-hover:brightness-110"
            />
          ) : (
            initials
          )}
        </button>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          aria-label={`Account: ${name}`}
          aria-expanded={isOpen}
          aria-controls={menuId}
          onClick={handleToggle}
          className="flex w-full cursor-pointer items-center gap-3 rounded-md border border-neutral-800 bg-neutral-900/80 p-2 text-left text-neutral-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_1px_2px_rgba(0,0,0,0.4)] transition-all duration-200 ease-in-out hover:bg-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-400"
        >
          <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-800 text-sm font-semibold">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt=""
                draggable={false}
                referrerPolicy="no-referrer"
                className="size-full object-cover group-hover:brightness-110"
              />
            ) : (
              initials
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-col items-start">
            <span className="w-full truncate text-sm font-medium">{name}</span>
            <span className="w-full truncate font-geist text-[13px] font-medium tracking-tight text-neutral-500">
              {email}
            </span>
          </div>

          <LuChevronsUpDown
            aria-hidden="true"
            className={`size-4 shrink-0 text-neutral-400 transition-transform duration-200 ${
              isOpen ? "scale-115 text-neutral-200" : ""
            }`}
          />
        </button>
      )}
    </div>
  )
}
