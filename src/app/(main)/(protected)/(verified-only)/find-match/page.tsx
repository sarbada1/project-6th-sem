import React from "react";
import { travelSchema } from "@/lib/zodSchema";
import { findMatchingTrips } from "@/actions/actions";
import { z } from "zod";
import TripDetailsSelf from "./_components/TripDetailsSelf";
import TripMatches from "./_components/TripMatches";
import { Separator } from "@/components/ui/separator";

async function page({
  searchParams,
}: {
  searchParams: Promise<{ data: string }>;
}) {
  const { data } = await searchParams;
  let validatedData: z.infer<typeof travelSchema> | null = null;

  if (data) {
    try {
      let decodedData = JSON.parse(decodeURIComponent(data));
      const startDate = new Date(decodedData.startDate);
      const endDate = new Date(decodedData.endDate);
      decodedData = { ...decodedData, startDate, endDate };
      validatedData = travelSchema.parse(decodedData);
    } catch (error) {
      throw new Error("Failed to parse data:" + error);
    }
  }

  if (!validatedData) {
    return <div className="text-center">Invalid Data....</div>;
  }

  const matchingTrips = await findMatchingTrips(validatedData);

  if (matchingTrips.length === 0) {
    return (
      <div>
        <div className="text-center flex flex-col gap-1 py-8">
          <div>No matching trips found.... 😥.</div>
          <div>Post about your trip so people can find you 😉.</div>
        </div>
        <TripDetailsSelf details={validatedData} />
        <br />
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-4">
      {matchingTrips.map((item, index) => {
        return (
          <React.Fragment key={item.id}>
            <TripMatches trip={item} />
            {index < matchingTrips.length - 1 && <Separator className="my-4" />}
          </React.Fragment>
        );
      })}
      <TripDetailsSelf details={validatedData} />
      <br />
    </div>
  );
}

export default page;
