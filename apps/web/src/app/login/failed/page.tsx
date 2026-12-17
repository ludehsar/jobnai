import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth-screen";

export const metadata: Metadata = { title: "Sign-in failed – jobnai" };

export default function LoginFailed() {
  return (
    <AuthScreen mood="oops">
      <div className="auth-stack">
        <div className="auth-intro">
          <h1>We couldn’t sign you in</h1>
          <p>Something went wrong on the way back. Try again to get a new code.</p>
        </div>
        <a className="auth-button" href="/login">
          Try again
        </a>
      </div>
    </AuthScreen>
  );
}
