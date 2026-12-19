import { cn } from "@/utils/utils"

type SidebarItemProps = {
  icon?: React.ReactNode
  label: string
  collapsed?: boolean
  onClick?: () => void
}

export default function SidebarItem({
  icon,
  label,
  collapsed = false,
  onClick,
}: SidebarItemProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onClick?.()
      }}
      className={cn(
        "flex cursor-pointer items-center rounded-md border border-neutral-800 bg-neutral-900/80 text-[13px] text-neutral-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_1px_2px_rgba(0,0,0,0.4)] transition-colors duration-150 ease-out hover:bg-neutral-800 motion-reduce:transition-none",
        collapsed
          ? "mx-auto size-8 justify-center p-0"
          : "w-full gap-2 px-1.25 py-2"
      )}
    >
      <div className="flex shrink-0 items-center justify-center">{icon}</div>
      <div
        className={cn("whitespace-nowrap", collapsed && "w-0 overflow-hidden")}
      >
        {label}
      </div>
    </div>
  )
}
