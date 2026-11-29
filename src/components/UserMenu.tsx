
"use client";

import { signOut } from "next-auth/react";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface UserMenuProps {
  name?: string | null;
  email?: string | null;
}

export default function UserMenu({ name, email }: UserMenuProps) {
  const displayName = name || email || "Account";

  const initials = displayName
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex items-center gap-2 rounded-full border border-[#C9C1B1] bg-white px-3 py-2 text-sm font-medium text-[#1B2632] shadow-sm transition-colors hover:bg-[#EEE9DF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A35139]">
        <span className="flex size-8 items-center justify-center rounded-full bg-[#2C3B4D] text-xs font-semibold text-[#EEE9DF]">
          {initials || <UserRound size={16} />}
        </span>
        <span className="hidden max-w-32 truncate sm:inline">
          {name || "My Account"}
        </span>
        <ChevronDown size={16} className="text-[#2C3B4D]" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-64 rounded-xl border border-[#C9C1B1] bg-[#EEE9DF] p-2 text-[#1B2632] shadow-lg"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-3 py-2">
            <p className="font-semibold">{displayName}</p>
            {email && (
              <p className="mt-1 truncate text-xs font-normal text-[#2C3B4D]/75">
                {email}
              </p>
            )}
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="bg-[#C9C1B1]" />

        <DropdownMenuItem
          onClick={() => signOut()}
          className="cursor-pointer rounded-lg px-3 py-2 text-[#A35139] focus:bg-[#A35139]/10 focus:text-[#A35139]"
        >
          <LogOut size={16} />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
