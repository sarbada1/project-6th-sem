import { getUserData } from "@/lib/auth";
import { redirect } from "next/navigation";
import React from "react";

async function page() {
  const user = await getUserData();
  if (!user) {
    return redirect("/admin/login");
  }
  if (user?.role !== "ADMIN") {
    return redirect("/");
  }
  if (user.role === "ADMIN") {
    return redirect("/admin/dashboard");
  }
}

export default page;
