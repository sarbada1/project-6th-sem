type Trip = {
  id: string;
  userId: string;
  description: string | null;
  destination: string;
  geohash: string | null;
  locationLat: number | null;
  locationLong: number | null;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
  updatedAt: Date;
  tripRequests: TripRequest[];
  fromLocation: string | null;
};

type TripRequest = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  tripId: string;
  requester: Requester;
  status: RequestStatus;
};

type Requester = {
  id: string;
  name: string;
  email: string;
};

type RequestStatus = "PENDING" | "ACCEPTED" | "DECLINED";
