import React from "react";
import { UsersTable } from "./_components/UsersTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getVerificationRequests } from "@/actions/verificationActions";

async function page() {
  const requests = await getVerificationRequests();
  return (
    <div>
      <Card>
        <CardHeader>
          <CardTitle>User Verification</CardTitle>
        </CardHeader>
        <CardContent>
          <UsersTable requests={requests} />
        </CardContent>
      </Card>
    </div>
  );
}

export default page;
