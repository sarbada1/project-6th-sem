import NotificationButton from "@/_components/Notification";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { MenuIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { LoggedInDropdown } from "./LoggedInDropDown";
import { Notifications } from "./types";

function NavBar({
  user,
  notifications,
}: {
  user: User;
  notifications: Notifications;
}) {
  return (
    <nav className="sticky top-0 z-50 bg-background border-b">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center">
          <div className="w-[200px] h-[40px]">
            <Link href="/">
              {/* <Image
                alt="logo"
                src={"/logo.png"}
                style={{ height: "100%", width: "auto", objectFit: "contain" }}
                width={120}
                height={40}
              /> */}
            </Link>
          </div>
        </div>
        <div className="hidden md:flex flex-1 justify-center items-center space-x-4">
          <Link href="/" className="text-sm font-medium hover:underline">
            Home
          </Link>
          <Link href="/about" className="text-sm font-medium hover:underline">
            About
          </Link>
          <Link
            href="/services"
            className="text-sm font-medium hover:underline"
          >
            Services
          </Link>
        </div>
        <div className="hidden md:flex items-center space-x-4">
          {notifications && (
            <NotificationButton notifications={notifications} />
          )}
          <ThemeToggle />
          {user ? (
            <LoggedInDropdown user={user} />
          ) : (
            <Link href="/login" className="text-sm font-medium hover:underline">
              <Button>Login</Button>
            </Link>
          )}
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <MenuIcon className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetTitle>Menu</SheetTitle>
            <nav className="flex flex-col space-y-4">
              <Link href="/" className="text-sm font-medium hover:underline">
                Home
              </Link>
              <Link
                href="/about"
                className="text-sm font-medium hover:underline"
              >
                About
              </Link>
              <Link
                href="/services"
                className="text-sm font-medium hover:underline"
              >
                Services
              </Link>
              {notifications && (
                <NotificationButton notifications={notifications} />
              )}
              <ThemeToggle className="w-full flex justify-center" />
              {user ? (
                <LoggedInDropdown user={user} />
              ) : (
                <Link
                  href="/login"
                  className="text-sm font-medium hover:underline block w-full"
                >
                  <Button className="block w-full">Login</Button>
                </Link>
              )}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
}

export default NavBar;
