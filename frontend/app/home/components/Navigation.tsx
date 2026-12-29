import Link from "next/link";
import { CardiologyIcon } from "@/components/icons/material-symbols-cardiology";
import DropdownMenuAccountSettingsDropdown from "@/components/dropdown-menu-account-settings-dropdown";

export default function Navigation() {
  return (
    <header className="flex w-full items-center justify-between gap-4 border-b bg-background px-3 py-3 sm:px-6 lg:px-8">
      <Link href="/" className="flex shrink-0 items-center gap-2">
        <CardiologyIcon size={32} className="text-primary" />
        <span className="hidden font-semibold text-base text-primary sm:inline lg:text-lg">
          Harish and Co.
        </span>
      </Link>

      <nav className="flex items-center gap-1 sm:gap-3" aria-label="Primary navigation">
        <Link
          href="/medicine"
          className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
        >
          Medicine
        </Link>
        <Link
          href="/blog"
          className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
        >
          Blog
        </Link>
        <Link
          href="/admin-portal/order"
          className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
        >
          Voice Order
        </Link>
        <DropdownMenuAccountSettingsDropdown />
      </nav>
    </header>
  );
}
