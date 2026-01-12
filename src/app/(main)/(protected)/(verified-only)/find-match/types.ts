type MatchingTrips = {
  distanceFromTarget: number;
  user: {
    id: string;
    name: string;
    email: string;
    picture: string | null;
  };
  locationLat: number | null;
  locationLong: number | null;
  startDate: Date;
  endDate: Date;
  description: string | null;
  destination: string;
  id: string;
  userId: string;
  geohash: string | null;
  createdAt: Date;
  updatedAt: Date;
  fromLocation: string | null;
}[];
