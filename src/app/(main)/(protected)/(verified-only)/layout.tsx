import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getUserData } from "@/lib/auth";
import Link from "next/link";
import React from "react";

async function layout({ children }: { children: React.ReactNode }) {
  const user = await getUserData();
  if (user?.isVerified) {
    return <>{children}</>;
  }
  return (
    <div className="container mx-auto y-8">
      <Badge variant={"destructive"} className="p-4">
        To use our further features you need to be a verified user your current
        verification status is: {user?.verificationStatus}
        <Link href="/profile/verify">
          <Button className="mx-5">Go to verify</Button>
        </Link>
      </Badge>
    </div>
  );
}

export default layout;
