import { getUserById, getUserData } from "@/lib/auth";
import SendMessage from "./SendMessage";
import { getTrip } from "@/actions/actions";

async function page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string }>;
}) {
  const currUser = await getUserData();
  const id = (await params).id;
  const userId = (await searchParams).user;
  const userDetails = await getUserById(userId);
  const trip = await getTrip(id);
  if (!trip) {
    return <div>Invalid trip id</div>;
  }
  if (!userId) {
    return <div>No user found...</div>;
  }

  return (
    <div className="container mx-auto py-8">
      <div className="w-full max-w-2xl mx-auto rounded-lg shadow-lg p-5">
        <div className="p-4 ">
          <h2 className="text-xl font-semibold">Trip : {trip.destination} </h2>
        </div>
        <SendMessage
          userDetails={userDetails}
          userId={userId}
          currUser={currUser}
          tripId={id}
        />
      </div>
    </div>
  );
}

export default page;
