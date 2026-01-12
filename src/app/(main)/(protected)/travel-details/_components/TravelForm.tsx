"use client";
import DateSelector from "@/_components/ImprovedDateSelector";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { travelSchema } from "@/lib/zodSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { FaLocationDot } from "react-icons/fa6";
import { z } from "zod";

const MapWithSearch = dynamic(() => import("@/_components/CusMap"), {
  loading: () => <p>Loading...</p>,
  ssr: false,
});
const today = new Date();
today.setDate(today.getDate() + 1);
today.setHours(0, 0, 0, 0);

function TravelForm() {
  const form = useForm<z.infer<typeof travelSchema>>({
    resolver: zodResolver(travelSchema),
    defaultValues: {
      description: "",
      startDate: undefined,
      endDate: undefined,
      locationLat: 0,
      locationLong: 0,
      destination: "",
      fromLocation: "",
    },
  });
  async function setLocation(data: LocationData) {
    form.setValue("destination", data.label);
    form.setValue("locationLat", data.y);
    form.setValue("locationLong", data.x);
  }
  async function setTripFrom(data: LocationData) {
    form.setValue("fromLocation", data.label);
  }

  const startDate = form.watch("startDate");

  const router = useRouter();
  const onSubmit = async (data: z.infer<typeof travelSchema>) => {
    const encodedData = encodeURIComponent(JSON.stringify(data));
    router.push(`/find-match?data=${encodedData}`);
  };
  return (
    <>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="destination"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Destination</FormLabel>
                  <FormControl>
                    <Input disabled {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <MapDialog
              title={"Select your destination"}
              setLocation={setLocation}
            />
            <FormField
              control={form.control}
              name="fromLocation"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Departure Location</FormLabel>
                  <FormControl>
                    <Input disabled {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <MapDialog
              title={"Select your departure location"}
              setLocation={setTripFrom}
            />
            <FormField
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Start Date :</FormLabel>
                  <FormControl>
                    <DateSelector
                      onDateChange={(date) => {
                        field.onChange(date ? new Date(date) : null);
                      }}
                      minDate={today}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="endDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>End Date :</FormLabel>
                  <FormControl>
                    <DateSelector
                      onDateChange={(date) => {
                        field.onChange(date ? new Date(date) : null);
                      }}
                      minDate={startDate || today}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Textarea {...field} className="pr-10" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full">
              Submit
            </Button>
          </form>
        </Form>
      </CardContent>
    </>
  );
}

function MapDialog({
  setLocation,
  title,
}: {
  setLocation?: (data: LocationData) => void;
  title: string;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <div className="flex gap-2 items-center text-purple-500 cursor-pointer">
          <FaLocationDot /> <span>{title}!!!</span>
        </div>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <MapWithSearch setLocation={setLocation} />
        <DialogTrigger asChild>
          <Button>Save changes</Button>
        </DialogTrigger>
      </DialogContent>
    </Dialog>
  );
}

export default TravelForm;
