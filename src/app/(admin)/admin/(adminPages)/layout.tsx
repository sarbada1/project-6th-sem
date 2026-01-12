import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { getUserData } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUserData();
  if (!user) {
    return redirect("/admin/login");
  }
  if (user?.role !== "ADMIN") {
    return redirect("/");
  }
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="w-full">
        <div className="flex justify-between pr-10 pt-2">
          <SidebarTrigger />
          <ThemeToggle />
        </div>
        <div className="px-4 py-5 lg:py-5 lg:px-10">{children}</div>
      </main>
    </SidebarProvider>
  );
}
