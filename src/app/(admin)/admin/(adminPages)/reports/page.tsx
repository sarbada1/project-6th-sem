import { getReportedUsers } from "@/actions/report";
import React from "react";
import ReportTable from "./_components/ReportTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

async function page() {
  const reports = await getReportedUsers();
  return (
    <div>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold mb-4">
            User Reports
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ReportTable reports={reports} />
        </CardContent>
      </Card>
    </div>
  );
}

export default page;
