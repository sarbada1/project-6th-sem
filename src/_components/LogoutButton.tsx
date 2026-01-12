"use client";
import { logOut } from "@/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { type VariantProps } from "class-variance-authority";
import { LogOut } from "lucide-react";
import React from "react";

function LogoutButton({
  className,
  variant,
}: {
  className?: string;
  variant?: "ghost" | null;
}) {
  return (
    <Button
      variant={variant}
      className={className}
      onClick={async () => await logOut(false)}
    >
      <LogOut />
      Log Out
    </Button>
  );
}

export default LogoutButton;
