
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SignInButton from "@/components/SignInButton";
import UserMenu from "@/components/UserMenu";

interface NavbarProps {
  user: {
    name?: string | null;
    email?: string | null;
  } | null;
}

export default function Navbar({ user }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-[#C9C1B1]/70 bg-[#EEE9DF]/90 backdrop-blur-xl">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          aria-label="Pricely home"
          className="group flex flex-col leading-none"
        >
          <span className="text-2xl font-bold tracking-tight text-[#1B2632]">
            Pricely<span className="text-[#A35139]">.</span>
          </span>
          <span className="mt-1 text-[9px] font-semibold tracking-[0.24em] text-[#A35139]">
            BEST VALUE
          </span>
        </Link>

        <div className="flex items-center gap-5 sm:gap-8">
          <Link
            href={user ? "#tracked-products" : "#features"}
            className="hidden text-sm font-medium text-[#2C3B4D] transition-colors hover:text-[#A35139] sm:inline-flex"
          >
            {user ? "My Products" : "Explore"}
          </Link>

          {user ? (
            <UserMenu name={user.name} email={user.email} />
          ) : (
            <SignInButton />
          )}
        </div>
      </nav>
    </header>
  );
}
