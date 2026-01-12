import { getTripRequestsByUser } from "@/actions/actions";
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

type RequestType = Awaited<ReturnType<typeof getTripRequestsByUser>>;

function RequestList({ requests }: { requests: RequestType }) {
  return (
    <>
      <Table className="">
        <TableHeader>
          <TableRow>
            <TableHead>SN</TableHead>
            <TableHead>Destination</TableHead>
            <TableHead>Departure</TableHead>
            <TableHead>Created By</TableHead>
            <TableHead>Creation date</TableHead>
            <TableHead>Trip duration</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.map((request, index) => (
            <TableRow key={request.id}>
              <TableCell>{index + 1}</TableCell>
              <TableCell>{request.trip.destination}</TableCell>
              <TableCell>{request.trip.fromLocation}</TableCell>
              <TableCell>{request.trip.user.name}</TableCell>
              <TableCell>{request.trip.createdAt.toDateString()}</TableCell>
              <TableCell>
                {request.trip.startDate.toDateString() +
                  " - " +
                  request.trip.endDate.toDateString()}
              </TableCell>
              <TableCell>{request.status}</TableCell>

              <TableCell>
                <Link
                  href={`/messages/${request.trip.id}?user=${request.trip.userId}`}
                >
                  <Button>See Conversation</Button>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {requests.length === 0 && (
        <div className="text-center mt-4">No data found</div>
      )}
    </>
  );
}

export default RequestList;
