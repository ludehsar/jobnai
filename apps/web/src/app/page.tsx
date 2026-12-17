import { Suspense } from "react";
import { AuthScreen } from "@/components/auth-screen";
import { GoToLogin } from "@/components/go-to-login";
import { getUser } from "@/lib/auth";
import { logout } from "./actions";

export default function Home() {
  return (
    <Suspense
      fallback={
        <AuthScreen mood="hello">
          <p role="status">Loading…</p>
        </AuthScreen>
      }
    >
      <Session />
    </Suspense>
  );
}

async function Session() {
  const user = await getUser();

  if (!user) {
    return (
      <AuthScreen mood="hello">
        <GoToLogin />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen mood="yay">
      <form action={logout} className="auth-stack">
        <div className="auth-intro">
          <h1>You’re signed in</h1>
          <p>This browser will remember you for 30 days.</p>
        </div>
        <div className="auth-user">
          <span aria-hidden="true">{user.id[0].toUpperCase()}</span>
          <span>{user.id}</span>
        </div>
        <button className="auth-button auth-outline">Sign out</button>
      </form>
    </AuthScreen>
  );
}
