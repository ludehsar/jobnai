import { Suspense } from "react";
import { SignIn } from "@/components/auth/sign-in";
import { SiteHeader } from "@/components/site-header";
import { Spinner } from "@/components/ui/spinner";
import { getLogin, getUser } from "@/lib/auth";

// Every page in this group shows the sign-in form until someone is signed in.
// That is only what they see: the API still checks each request's token.
export default function SignedInLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<Spinner className="m-auto size-6 text-muted-foreground" />}>
      <Session>{children}</Session>
    </Suspense>
  );
}

async function Session({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) return <SignIn sentTo={(await getLogin())?.email} />;
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader email={user.id} />
      {children}
    </div>
  );
}
