import { getTrip } from "@/actions/actions";
import { format } from "date-fns";
import { Calendar, Clock, MapPin, MessageCircle, Users } from "lucide-react";
import { notFound } from "next/navigation";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import MapModal from "./_components/MapModal";
import { getInitials } from "@/utils/utils";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import UpdateStatus from "./_components/UpdateStatus";

async function page({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  const trip = await getTrip(id);
  if (!trip) {
    notFound();
  }
  return (
    <div className="container mx-auto py-8">
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">
            {trip.destination}
          </CardTitle>
          <CardDescription>{trip.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center">
              <MapPin className="mr-2 h-5 w-5 text-muted-foreground" />
              <span>
                <MapModal tripData={trip} />
              </span>
            </div>
            <div className="flex items-center">
              <Calendar className="mr-2 h-5 w-5 text-muted-foreground" />
              <span>
                {format(trip.startDate, "MMM d, yyyy")} -{" "}
                {format(trip.endDate, "MMM d, yyyy")}
              </span>
            </div>
            <div className="flex items-center">
              <Clock className="mr-2 h-5 w-5 text-muted-foreground" />
              <span>Created: {format(trip.createdAt, "MMM d, yyyy")}</span>
            </div>
            <div className="flex items-center">
              <Users className="mr-2 h-5 w-5 text-muted-foreground" />
              <span>{trip.tripRequests.length} Requests</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Trip Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {trip.tripRequests.map((request) => (
              <div
                key={request.requester.id}
                className="flex items-center justify-between border-b pb-4 last:border-b-0"
              >
                <div className="flex items-center space-x-4">
                  <Avatar>
                    <AvatarFallback>
                      {getInitials(request.requester.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">
                      {request.requester.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Requested on {format(request.createdAt, "MMM d, yyyy")}
                    </p>
                  </div>
                </div>
                <Link href={`/messages/${id}?user=${request.requester.id}`}>
                  <Button>
                    <MessageCircle /> Messages
                  </Button>
                </Link>
                <UpdateStatus requestId={request.id} status={request.status} />
              </div>
            ))}
            {trip.tripRequests.length === 0 && (
              <div className="text-center">No Requests found</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default page;
