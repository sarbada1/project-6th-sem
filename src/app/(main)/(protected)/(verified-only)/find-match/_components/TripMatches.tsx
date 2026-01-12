"use client";
import { sendTripRequest } from "@/actions/actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { ReloadIcon } from "@radix-ui/react-icons";
import { CalendarIcon, MapPinIcon, NavigationIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

function TripMatches({ trip }: { trip: MatchingTrips[number] }) {
  const initials = trip.user?.name
    ?.split(" ")
    .map((string) => string.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <Card className="p-4">
      <CardContent className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <Avatar className="w-16 h-16">
          <AvatarImage
            className="object-cover w-full h-full rounded-full"
            src={trip.user.picture || ""}
            alt={trip.user.name}
          />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div className="flex-grow space-y-2">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start">
            <h3 className="font-semibold text-lg">{trip.user.name}</h3>
            <div className="flex items-center text-sm text-muted-foreground">
              <CalendarIcon className="mr-1 h-4 w-4" />
              <Badge variant="secondary">
                {formatDateRange(trip.startDate, trip.endDate)}
              </Badge>
            </div>
          </div>
          <p className="text-sm">{trip.description}</p>
          <div className="flex items-center text-sm text-muted-foreground">
            <MapPinIcon className="mr-1 h-4 w-4" />
            {trip.destination}
          </div>
          <div className="flex items-center text-sm text-muted-foreground mt-1">
            <NavigationIcon className="mr-1 h-4 w-4" />
            {trip.distanceFromTarget.toFixed(1)} km away from your destination
          </div>
          <div className="flex items-center text-sm text-muted-foreground mt-1">
            <MapPinIcon className="mr-1 h-4 w-4" />
            Departure from: {trip.fromLocation}
          </div>
          <SendRequest trip={trip} />
        </div>
      </CardContent>
    </Card>
  );
}

function SendRequest({ trip }: { trip: MatchingTrips[number] }) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const messageSchema = z.object({
    description: z.string().min(10),
  });

  const form = useForm<z.infer<typeof messageSchema>>({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      description: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof messageSchema>) => {
    try {
      await sendTripRequest(trip.id, data.description);
      toast({
        title: "Request sent",
        description: "Request sent successfully",
      });
      router.refresh();
    } catch (error) {
      toast({
        title: "Error",
        description: "Error sending request",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="block w-full">
          Send them travel collaboration request
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            <span className="text-xl">
              Would you like to join them in their trip? Send them a request
              with a message.
            </span>
          </DialogTitle>
        </DialogHeader>
        <div>Trip posted by : {trip.user.name}</div>
        <div>Trip location : {trip.destination}</div>
        <div>Trip dates : {formatDateRange(trip.startDate, trip.endDate)}</div>
        <div>
          Distance from your exact destination :{" "}
          {trip.distanceFromTarget.toFixed(1)} km
        </div>
        <Separator />
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Textarea {...field} className="pr-10" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button disabled={loading} type="submit" className="w-full">
              {loading && <ReloadIcon className="mr-2 h-4 w-4 animate-spin" />}
              Request travel collaboration
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function formatDateRange(startDate: Date, endDate: Date): string {
  return `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`;
}

export default TripMatches;
