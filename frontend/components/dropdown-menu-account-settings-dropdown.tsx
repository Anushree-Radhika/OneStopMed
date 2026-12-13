"use client";

import {
  ShoppingCartIcon,
  HeartIcon,
  LogOutIcon,
  PackageIcon,
  UserIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const DropdownMenuAccountSettingsDropdown = () => {
  const router = useRouter();

  const logout = () => {
    localStorage.removeItem("cart");
    localStorage.removeItem("wishlist");
    router.push("/");
  };

  return (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="outline">
        <Avatar className="size-6">
          <AvatarImage alt="@shadcn" src="https://github.com/shadcn.png" />
          <AvatarFallback>CN</AvatarFallback>
        </Avatar>
        Account
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-64">
      <DropdownMenuGroup>
        <DropdownMenuLabel className="font-normal">
          <div className="flex items-center gap-3 pb-2">
            <Avatar className="size-10">
              <AvatarImage alt="@shadcn" src="https://github.com/shadcn.png" />
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1">
              <p className="font-medium text-foreground text-sm leading-none">
                shadcn
              </p>
              <p className="text-muted-foreground text-xs leading-none">
                m@example.com
              </p>
            </div>
          </div>
        </DropdownMenuLabel>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem onClick={() => router.push("/profile")}>
          <UserIcon aria-hidden="true" />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/orders")}>
          <PackageIcon aria-hidden="true" />
          Orders
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/cart")}>
          <ShoppingCartIcon aria-hidden="true" />
          Cart
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/wishlist")}>
          <HeartIcon aria-hidden="true" />
          Wishlist
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" onClick={logout}>
        <LogOutIcon aria-hidden="true" />
        Log out
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
  );
};

export default DropdownMenuAccountSettingsDropdown;
