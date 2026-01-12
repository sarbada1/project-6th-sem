"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import LogoutButton from "@/_components/LogoutButton";
import { Avatar, AvatarImage } from "@radix-ui/react-avatar";
import { AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";

export function LoggedInDropdown({ user }: { user: User }) {
  const initials = user?.name
    ?.split(" ")
    .map((string) => string.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Avatar className="w-10 h-10">
          <AvatarImage
            className="object-cover w-full h-full rounded-full"
            src={user?.picture || ""}
            alt={user?.name || ""}
          />
          <AvatarFallback className="dark:bg-slate-700 dark:text-gray-200 bg-slate-200 text-gray-700">
            {initials}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>Hello {user?.name} 👋</DropdownMenuItem>
        <DropdownMenuItem>
          <Link className="w-full" href="/profile">
            <Button className="w-[100%]">Profile</Button>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Link className="w-full" href="/my-trips">
            <Button className="w-[100%]">My Trips</Button>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Link className="w-full" href="/my-requests">
            <Button className="w-[100%]">My Requests</Button>
          </Link>
        </DropdownMenuItem>
        {user?.role === "ADMIN" && (
          <DropdownMenuItem>
            <Link className="w-full" href="/admin/dashboard">
              <Button className="w-[100%]">Admin Dashboard</Button>
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem>
          <LogoutButton className="w-[100%]" />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
