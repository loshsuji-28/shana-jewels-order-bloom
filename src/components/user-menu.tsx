import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChevronDown, LogOut, User as UserIcon } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { displayName, profileQuery } from "@/lib/auth";
import { useAuth } from "@/lib/auth-context";

export function UserMenu() {
  const { user, ready, signOut } = useAuth();
  const { data: profile } = useQuery({
    ...profileQuery(user?.id ?? ""),
    enabled: user !== null,
  });

  // Keeps the header steady until the saved session has been read.
  if (!ready) return <span aria-hidden className="w-10" />;

  if (!user) {
    return (
      <Link
        to="/login"
        className="flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground"
      >
        <UserIcon className="size-5" strokeWidth={1.4} />
        <span>Login</span>
      </Link>
    );
  }

  const name = displayName(user, profile);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Account menu for ${name}`}
        className="flex min-w-0 cursor-pointer items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-muted-foreground outline-hidden transition-colors hover:text-foreground focus-visible:text-foreground data-[state=open]:text-foreground"
      >
        <UserIcon className="size-5 shrink-0" strokeWidth={1.4} />
        <span data-testid="user-name" className="max-w-16 truncate sm:max-w-40">
          {name}
        </span>
        <ChevronDown className="size-3 shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44 rounded-none">
        <DropdownMenuItem asChild className="cursor-pointer rounded-none">
          <Link to="/profile">
            <UserIcon />
            My Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer rounded-none"
          onSelect={() => void signOut()}
        >
          <LogOut />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
