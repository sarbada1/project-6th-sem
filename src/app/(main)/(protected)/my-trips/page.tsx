import { getUserTrips } from "@/actions/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getUserData } from "@/lib/auth";
import Link from "next/link";
import React from "react";
import TripTable from "./_components/TripList";

async function page() {
  const myTrips = await getUserTrips();
  const user = await getUserData();
  return (
    <div className="container mx-auto py-8">
      {!user?.isVerified && (
        <Badge variant={"destructive"} className="p-4 mb-4">
          You are not a verified user. To create trips, you need to verify your
          profile
          <Link href="/profile/verify">
            <Button className="ml-4">Go to verify</Button>
          </Link>
        </Badge>
      )}
      <h2 className="text-2xl">Trip list</h2>
      <TripTable trips={myTrips} />
    </div>
  );
}

export default page;
