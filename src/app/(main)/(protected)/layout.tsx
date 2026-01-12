import { getUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import React from "react";

async function layout({ children }: { children: React.ReactNode }) {
  const user = await getUser();

  if (!user) {
    return redirect("/login");
  }
  return <div className="flex justify-center ">{children}</div>;
}

export default layout;
