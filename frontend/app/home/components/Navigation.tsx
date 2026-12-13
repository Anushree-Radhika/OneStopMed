import NavigationMenuFullMegaMenu from "@/components/navigation-menu-full-mega-menu";
import { CardiologyIcon } from "@/components/icons/material-symbols-cardiology";
import DropdownMenuAccountSettingsDropdown from "@/components/dropdown-menu-account-settings-dropdown";

export default function Navigation() {
  return (
    <header className="flex w-full items-center justify-between gap-2 border-b bg-background px-3 py-3 sm:gap-4 sm:px-6 lg:px-8">
      <div className="flex shrink-0 items-center gap-2">
        <CardiologyIcon size={32} className="text-primary" />
        <span className="hidden font-semibold text-base sm:inline lg:text-lg">Harish and Co.</span>
      </div>

      <div className="flex flex-row items-center">
        <NavigationMenuFullMegaMenu />
        <DropdownMenuAccountSettingsDropdown />
      </div>
    </header>
  );
}
