import { Card, CardContent } from "@/components/ui/card";
import React from "react";
import Verify from "./Verify";
import { getUserData } from "@/lib/auth";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MdOutlineVerified } from "react-icons/md";
async function page() {
  const user = await getUserData();
  const hasSentVerificationID = !!(
    user?.verificationSelfieUrl && user?.verificationIdUrl
  );
  const showVerifyContent =
    !hasSentVerificationID ||
    (hasSentVerificationID && user.verificationStatus === "REJECTED");
  if (user?.isVerified) {
    return (
      <div className="flex flex-col gap-3 items-center">
        <h1 className="text-2xl mt-10 text-center flex gap-2 items-center">
          You are already verified
          <MdOutlineVerified className="text-blue-400" />
        </h1>
        <Link href="/profile">
          <Button>Go to profile</Button>
        </Link>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-3">
      <h1 className="text-2xl mt-10 text-center">Verify user</h1>
      <h3 className="text-xl text-center">
        {showVerifyContent
          ? "To verify yourself please upload your photo id and capture your photo with your camera!"
          : "You have already sent your verification id and photo! Please wait for admin response."}
      </h3>
      <Link href="/profile">
        <Button>Go to profile</Button>
      </Link>
      {showVerifyContent && (
        <Card className="my-10">
          <CardContent className="py-4">
            <Verify />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default page;
