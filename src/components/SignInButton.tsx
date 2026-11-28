
import { signIn } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export default function SignInButton() {
  return (
    <form
      action={async () => {
        "use server";
        await signIn("google");
      }}
    >
      <Button type="submit" variant="outline" size="lg">
        Continue with Google
      </Button>
    </form>
  );
}
