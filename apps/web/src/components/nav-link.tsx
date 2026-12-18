"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** A link that marks itself as the current page. The only part of the header that runs in the browser. */
export function NavLink(props: ComponentProps<typeof Link> & { href: string }) {
  return <Link {...props} aria-current={usePathname() === props.href ? "page" : undefined} />;
}
