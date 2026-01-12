"use client";
import { getLatestTrips, sendTripRequest } from "@/actions/actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { getInitials } from "@/utils/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { ReloadIcon } from "@radix-ui/react-icons";
import { MapPin, MoveRight, Verified, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";
import { PostData } from "./types";

const MapForPost = dynamic(() => import("@/_components/MapForPost"), {
  loading: () => <p>Loading...</p>,
  ssr: false,
});

export default function Post({
  user,
  postData,
  currUser,
}: {
  user: PostData["user"];
  postData: PostData;
  currUser: User;
}) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Card className="max-w-4xl mx-auto shadow-xl w-100% my-5">
      <CardHeader className="space-y-4">
        <div className="flex flex-col sm:flex-row lg:justify-between sm:items-center mb-4 gap-3">
          <div className="flex items-center space-x-4">
            <Avatar className="w-16 h-16 border-2 border-primary">
              <AvatarImage
                className="object-cover w-full h-full rounded-full"
                src={user?.picture || ""}
                alt={user?.name || ""}
              />
              <AvatarFallback>{getInitials(user?.name)}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-2xl font-bold">{user?.name}</h2>
              <p className="text-sm text-muted-foreground">
                Travelling to: {postData.destination}
              </p>
              <p className="text-sm text-muted-foreground">
                Travelling from: {postData.fromLocation}
              </p>
            </div>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="flex items-center gap-2">
                <MapPin className="w-4 h-4 mr-2" />
                See on Map
              </Button>
            </DialogTrigger>
          </Dialog>
        </div>
      </CardHeader>

      <CardContent className="">
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent className="sm:max-w-[50vw] sm:max-h-[90vh] p-0 overflow-auto">
            <DialogHeader className="p-6 pb-2">
              <DialogTitle className="text-2xl font-bold text-center">
                Loaction On Map
              </DialogTitle>
            </DialogHeader>
            <div className=" rounded-lg overflow-hidden m-6 mt-2">
              <MapForPost
                locationName={postData.destination}
                longitude={postData.locationLong || 0}
                latitude={postData.locationLat || 0}
              />
              <div className="absolute top-4 left-4 bg-background/80 backdrop-blur-sm rounded-full py-2 px-4 flex items-center"></div>
              <div className="py-10">
                <Button
                  variant="default"
                  className=" w-full"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="w-4 h-4 mr-2" />
                  Close Map
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <div className="space-y-4">
          <p>{postData.description}</p>
        </div>
      </CardContent>

      <Separator />

      <CardFooter className="flex justify-between items-center pt-6 flex-wrap-reverse">
        {currUser?.isVerified ? (
          <SendRequest user={currUser} trip={postData} />
        ) : (
          <>
            <Badge>
              Verify Your profile to send trip request
              <Link href="/profile/verify">
                <Button variant={"ghost"} className="ml-5">
                  Verify now <MoveRight />
                </Button>
              </Link>
            </Badge>
          </>
        )}

        <p className="text-sm text-muted-foreground">
          Posted on: {new Date(postData.createdAt).toUTCString().slice(0, 16)}
        </p>
      </CardFooter>
    </Card>
  );
}

function SendRequest({ trip, user }: { trip: PostData; user: User }) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false); // Add this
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
    setLoading(true);
    try {
      await sendTripRequest(trip.id, data.description);
      toast({
        title: "Success",
        description: "Request sent successfully",
      });
      setOpen(false); // Close dialog
      form.reset(); // Reset form
      router.refresh();
    } catch (error: unknown) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Error sending request",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {user ? (
        <DialogTrigger asChild>
          <Button className="text-wrap h-max">
            Send them travel collaboration request
          </Button>
        </DialogTrigger>
      ) : (
        <Link href="/login">
          <Button>Login to send request</Button>
        </Link>
      )}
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
        <div>Departure location : {trip.fromLocation}</div>
        <div>Trip dates : {formatDateRange(trip.startDate, trip.endDate)}</div>
        <Separator />
        <FormProvider {...form}>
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
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}

function formatDateRange(startDate: Date, endDate: Date): string {
  return `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`;
}
