import { cn } from "@/utils/utils"
import React from "react"

export const Container = ({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) => {
  return <div className={cn("mx-auto max-w-356", className)}>{children}</div>
}
