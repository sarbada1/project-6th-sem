import { getTripRequestsByUser } from "@/actions/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getUserData } from "@/lib/auth";
import Link from "next/link";
import React from "react";
import RequestList from "./_components/RequestTable";

async function page() {
  const requests = await getTripRequestsByUser();
  const user = await getUserData();

  return (
    <div className="container mx-auto py-8">
      <h2 className="text-2xl">My Requests</h2>
      {!user?.isVerified && (
        <Badge variant={"destructive"} className="p-4 mb-4">
          You are not a verified user. To create trips, you need to verify your
          profile
          <Link href="/profile/verify">
            <Button className="ml-4">Go to verify</Button>
          </Link>
        </Badge>
      )}
      <RequestList requests={requests} />
    </div>
  );
}

export default page;
