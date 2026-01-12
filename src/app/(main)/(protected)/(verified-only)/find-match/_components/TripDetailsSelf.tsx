"use client";
import { postTripAction } from "@/actions/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { travelSchema } from "@/lib/zodSchema";
import { ReloadIcon } from "@radix-ui/react-icons";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";

type TripDetails = {
  details: z.infer<typeof travelSchema>;
};
function TripDetailsSelf({ details }: TripDetails) {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl">Your trip details...</h2>
        <span className="text-gray-500">{details.destination}</span>
      </CardHeader>
      <CardContent className="text-gray-500">
        <div>Start Date: {details.startDate.toDateString()}</div>
        <div>End Date: {details.endDate.toDateString()}</div>
        <div>Description: {details.description}</div>
        <div>Departure From: {details.fromLocation}</div>
      </CardContent>
      <CardFooter className="">
        <ConfirmDialog details={details} />
      </CardFooter>
    </Card>
  );
}

function ConfirmDialog({ details }: TripDetails) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  async function postTrip() {
    try {
      setLoading(true);
      await postTripAction(details);
      toast({
        title: "Success",
        description: "Successfully posted your trip",
      });
      router.push("/");
    } catch (error) {
      toast({
        title: "Error",
        description: "Error while posting your trip",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="block w-full">Post your travel instead!!!</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            Would you like to post your travel so that other people can join
            you?
          </DialogTitle>
        </DialogHeader>
        <Button disabled={loading} onClick={postTrip}>
          {loading && <ReloadIcon className="mr-2 h-4 w-4 animate-spin" />}Post
          travel
        </Button>
      </DialogContent>
    </Dialog>
  );
}

export default TripDetailsSelf;
