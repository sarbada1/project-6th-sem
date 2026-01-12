import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";

function TripList({ trips }: { trips: Trip[] }) {
  return (
    <>
      <Table className="">
        <TableHeader>
          <TableRow>
            <TableHead>SN</TableHead>
            <TableHead>Destination</TableHead>
            <TableHead>Departure</TableHead>
            <TableHead>Creation date</TableHead>
            <TableHead>Trip duration</TableHead>
            <TableHead>Requests to join</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {trips.map((trip, index) => (
            <TableRow key={trip.id}>
              <TableCell>{index + 1}</TableCell>
              <TableCell>{trip.destination}</TableCell>
              <TableCell>{trip.fromLocation}</TableCell>
              <TableCell>{trip.createdAt.toDateString()}</TableCell>
              <TableCell>
                {trip.startDate.toDateString() +
                  " - " +
                  trip.endDate.toDateString()}
              </TableCell>
              <TableCell>{trip.tripRequests.length}</TableCell>
              <TableCell>
                <Link href={`/my-trips/${trip.id}`}>
                  <Button>See Details</Button>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {trips.length === 0 && (
        <div className="text-center mt-4">No data found</div>
      )}
    </>
  );
}

export default TripList;
