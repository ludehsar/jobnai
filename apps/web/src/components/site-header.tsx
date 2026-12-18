import Link from "next/link";
import { logout } from "@/components/auth/actions";
import { Logo } from "@/components/mascot";
import { NavLink } from "@/components/nav-link";
import { SubmitButton } from "@/components/submit-button";

const links = [
  { href: "/", label: "Jobs" },
  { href: "/applications", label: "Applications" },
  { href: "/cv", label: "My CV" },
  { href: "/profile", label: "Profile" },
];

export function SiteHeader({ email }: { email: string }) {
  return (
    <header className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-310 flex-wrap items-center gap-x-9 gap-y-1 px-6 py-4.5">
        <Link href="/" aria-label="jobnai, jobs" className="flex min-h-11 items-center rounded-md">
          <Logo />
        </Link>
        <nav
          aria-label="Main"
          className="flex gap-6 text-[15px] font-medium max-sm:order-last max-sm:w-full max-sm:gap-4.5"
        >
          {links.map(({ href, label }) => (
            <NavLink
              key={href}
              href={href}
              className="flex min-h-11 items-center text-brand-muted hover:text-white aria-[current=page]:text-white aria-[current=page]:shadow-[inset_0_-2px_var(--brand)]"
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <form action={logout} className="ml-auto">
          <SubmitButton
            variant="ghost"
            pendingText="Signing out…"
            title={`Signed in as ${email}`}
            className="h-11 px-3 text-[15px] text-brand-muted hover:bg-white/10 hover:text-white"
          >
            Sign out
          </SubmitButton>
        </form>
      </div>
    </header>
  );
}
