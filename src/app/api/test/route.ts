import { geohash, getNeighbors, haversine } from "@/actions/algorithmActions";
import { NextRequest, NextResponse } from "next/server";
interface MockTrip {
  id: string;
  destination: string;
  lat: number;
  lng: number;
}

interface SimpleResult {
  precision: number;
  trips: Array<{
    id: string;
    destination: string;
    distanceKm: number;
    shouldMatch: boolean;
    didMatch: boolean;
  }>;
  summary: {
    total: number;
    shouldMatch: number;
    actuallyMatched: number;
    correctMatches: number;
    incorrectMatches: number;
    missed: number;
  };
}
export async function GET(request: NextRequest) {
  try {
    const searchPoint = { lat: 27.7172, lng: 85.324, name: "Kathmandu Center" };
    const distanceThreshold = 30;
    const mockTrips: MockTrip[] = [
      { id: "trip1", destination: "Thamel", lat: 27.7152, lng: 85.3123 }, // ~1.4km
      { id: "trip2", destination: "Patan", lat: 27.6738, lng: 85.3157 }, // ~5km
      { id: "trip3", destination: "Bhaktapur", lat: 27.671, lng: 85.4298 }, // ~12km
      { id: "trip4", destination: "Nagarkot", lat: 27.7289, lng: 85.5206 }, // ~21km
      { id: "trip5", destination: "Dhulikhel", lat: 27.6257, lng: 85.5543 }, // ~27km
      { id: "trip6", destination: "Narayanghat", lat: 27.6911, lng: 84.4296 }, // ~88km
      { id: "trip7", destination: "Pokhara", lat: 28.2096, lng: 83.9856 }, // ~142km
      { id: "trip8", destination: "Birgunj", lat: 27.01, lng: 84.87 }, // ~90km
      { id: "trip9", destination: "Jomsom", lat: 28.7805, lng: 83.7282 }, // ~208km
      { id: "trip10", destination: "Baluwatar", lat: 27.7289, lng: 85.34 }, // ~1.9km
      {
        id: "trip11",
        destination: "Budhanilkantha",
        lat: 27.7744,
        lng: 85.3612,
      }, // ~8.4km
      {
        id: "trip12",
        destination: "Swayambhunath",
        lat: 27.7149,
        lng: 85.2898,
      }, // ~3.6km
    ];

    const precisionLevels = [3, 4, 5];
    const results: SimpleResult[] = [];

    const tripsWithDistances = await Promise.all(
      mockTrips.map(async (trip) => {
        const distance = await haversine(
          searchPoint.lat,
          searchPoint.lng,
          trip.lat,
          trip.lng
        );
        return {
          ...trip,
          distanceKm: distance,
          shouldMatch: distance <= distanceThreshold,
        };
      })
    );

    for (const precision of precisionLevels) {
      const searchGeohash = await geohash(
        searchPoint.lat,
        searchPoint.lng,
        precision
      );
      const neighbors = await getNeighbors(searchGeohash);
      const searchHashes = [searchGeohash, ...neighbors];

      const tripResults = await Promise.all(
        tripsWithDistances.map(async (trip) => {
          const tripGeohash = await geohash(trip.lat, trip.lng, precision);
          const didMatch = searchHashes.includes(tripGeohash);

          return {
            id: trip.id,
            destination: trip.destination,
            distanceKm: trip.distanceKm,
            shouldMatch: trip.shouldMatch,
            didMatch,
          };
        })
      );

      const shouldMatch = tripResults.filter((t) => t.shouldMatch).length;
      const actuallyMatched = tripResults.filter((t) => t.didMatch).length;
      const correctMatches = tripResults.filter(
        (t) => t.shouldMatch && t.didMatch
      ).length;
      const incorrectMatches = tripResults.filter(
        (t) => !t.shouldMatch && t.didMatch
      ).length;
      const missed = tripResults.filter(
        (t) => t.shouldMatch && !t.didMatch
      ).length;

      results.push({
        precision,
        trips: tripResults,
        summary: {
          total: tripResults.length,
          shouldMatch,
          actuallyMatched,
          correctMatches,
          incorrectMatches,
          missed,
        },
      });
    }
    return NextResponse.json({
      searchPoint,
      results,
    });
  } catch (error) {
    console.error("Verification error:", error);
    return NextResponse.json(
      { error: "Verification failed", detail: error },
      { status: 500 }
    );
  }
}
