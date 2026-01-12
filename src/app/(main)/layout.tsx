import { getUserNotifications } from "@/actions/notification";
import { getUserData } from "@/lib/auth";
import React from "react";
import Footer from "../_components/Footer";
import NavBar from "../_components/NavBar";

async function layout({ children }: { children: React.ReactNode }) {
  const user = await getUserData();
  const notifications = user ? await getUserNotifications(8) : null;
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar user={user} notifications={notifications} />
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
}
export default layout;
