import Link from "next/link"

type RecentChatsProps = {
  title: string
  link: string
}
export const RecentChats = ({ title, link }: RecentChatsProps) => {
  return (
    <Link
      href={link}
      className="flex w-full items-center gap-2 overflow-hidden rounded-md border border-transparent px-1.25 py-2 text-[13px] text-neutral-400 transition-[background-color,border-color,box-shadow,color] duration-150 ease-out hover:border-neutral-800 hover:bg-neutral-900/80 hover:text-neutral-200 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_1px_2px_rgba(0,0,0,0.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-400 motion-reduce:transition-none"
    >
      <span className="min-w-0 truncate">{title}</span>
    </Link>
  )
}
