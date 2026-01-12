import { Calendar, Flag, Home, Inbox, Search, Settings } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Link from "next/link";
import Image from "next/image";
import { ThemeToggle } from "./ui/theme-toggle";
import LogoutButton from "@/_components/LogoutButton";

// Menu items.
const items = [
  {
    title: "Dashboard",
    url: "dashboard",
    icon: Home,
  },
  {
    title: "Verify Users",
    url: "verify-users",
    icon: Inbox,
  },
  {
    title: "Reports",
    url: "reports",
    icon: Flag,
  },
];
export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarContent>
        <Link href={"/"} className="flex items-center justify-center mt-4">
          {/* <Image src="/logo.png" alt="logo" width={150} height={200} /> */}
        </Link>
        <SidebarGroup className="h-full">
          <SidebarGroupLabel>Admin Menu</SidebarGroupLabel>
          <SidebarGroupContent className="h-full">
            <SidebarMenu className="h-full">
              <div className="flex flex-col w-full h-full ">
                {items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <Link href={"/admin/" + item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
                <LogoutButton className="mt-auto" variant={"ghost"} />
              </div>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
