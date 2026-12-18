import Link from "next/link";
import { AuthHeading, AuthScreen } from "@/components/auth/auth-screen";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <AuthScreen mood="oops">
      <AuthHeading title="This page isn’t here yet">
        We may still be building it, or the link may be wrong.
      </AuthHeading>
      <Button asChild size="xl">
        <Link href="/">Back to jobs</Link>
      </Button>
    </AuthScreen>
  );
}
