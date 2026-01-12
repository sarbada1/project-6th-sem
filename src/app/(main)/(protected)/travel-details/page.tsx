import React from "react";
import TravelForm from "./_components/TravelForm";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getUserData } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";

async function page() {
  const user = await getUserData();

  return (
    <div className="flex justify-center items-center h-full flex-col">
      <div className="w-full max-w-md mx-auto my-8">
        {!user?.isVerified && (
          <Badge variant={"destructive"} className="p-4 mb-4">
            You are not a verified user. You cannot proceed further this page
            unless you verify your profile
            <Link href="/profile/verify">
              <Button>Go to verify</Button>
            </Link>
          </Badge>
        )}
        <Card className="relative">
          <CardHeader>
            <CardTitle className="text-2xl p-4 text-center">
              Your travel details
            </CardTitle>
            <CardDescription className="text-center">
              Enter your travel details so that we can find a perfect travel
              partner for you. ✌️✌️✌️
            </CardDescription>
          </CardHeader>
          <TravelForm />
          {/* <div className="absolute top-0 left-0 w-full h-full  bg-white bg-opacity-70 rounded-xl"></div> */}
        </Card>
      </div>
    </div>
  );
}

export default page;
