import { Suspense } from "react";
import { AuthHeading, AuthScreen } from "@/components/auth-screen";
import { SignIn } from "@/components/sign-in";
import { SubmitButton } from "@/components/submit-button";
import { Spinner } from "@/components/ui/spinner";
import { getLogin, getUser } from "@/lib/auth";
import { logout } from "./actions";

export default function Home() {
  return (
    <Suspense
      fallback={
        <AuthScreen mood="hello">
          <Spinner className="size-6 self-center text-muted-foreground" />
        </AuthScreen>
      }
    >
      <Session />
    </Suspense>
  );
}

async function Session() {
  const user = await getUser();
  if (!user) return <SignIn sentTo={(await getLogin())?.email} />;

  return (
    <AuthScreen mood="yay">
      <AuthHeading title="You’re signed in">
        This browser will remember you for 30 days.
      </AuthHeading>
      <div className="flex items-center gap-3.5 border-y py-4.5 font-medium">
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand text-lg font-semibold"
        >
          {user.id[0].toUpperCase()}
        </span>
        <span className="min-w-0 wrap-anywhere">{user.id}</span>
      </div>
      <form action={logout} className="flex flex-col">
        <SubmitButton variant="outline" pendingText="Signing out…" className="border-input bg-white">
          Sign out
        </SubmitButton>
      </form>
    </AuthScreen>
  );
}
