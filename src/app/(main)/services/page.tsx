import { Button } from "@/components/ui/button";
import { getUser } from "@/lib/auth";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Compass, Heart, MapPin, Book, Users, Mountain } from "lucide-react";
import Link from "next/link";

export default async function ServicesPage() {
  const user = await getUser();
  return (
    <>
      <main className="flex-grow container mx-auto px-2 sm:px-4 py-4 sm:py-8">
        <h1 className="text-4xl font-bold text-center mb-8">Our Services</h1>

        <p className="text-center text-muted-foreground mb-8">
          Discover Nepal&apos;s hidden gems, find your perfect travel companion,
          and embark on unforgettable adventures with Travel Matchmaking Site.
        </p>

        <Tabs
          defaultValue="destinations"
          className="mb-8 [&>div[role=tablist]]:p-0"
        >
          <TabsList className="flex flex-col sm:flex-row w-full h-auto gap-2 bg-transparent">
            <TabsTrigger
              value="destinations"
              className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-md"
            >
              Popular Destinations
            </TabsTrigger>
            <TabsTrigger
              value="matchmaking"
              className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-md"
            >
              Travel Companion Matchmaking
            </TabsTrigger>
            <TabsTrigger
              value="explore"
              className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-md"
            >
              Explore New Places
            </TabsTrigger>
          </TabsList>
          <TabsContent value="destinations">
            <Card>
              <CardHeader>
                <CardTitle>Popular Nepal Destinations</CardTitle>
                <CardDescription>
                  Discover the most beloved places in Nepal
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Mountain className="text-primary" />
                  <span>Breathtaking Himalayan vistas</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="text-primary" />
                  <span>Ancient cities and cultural landmarks</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Compass className="text-primary" />
                  <span>Lush national parks and wildlife reserves</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button>
                  <Link href="/popular-destinations">
                    Explore Popular Destinations
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
          <TabsContent value="matchmaking">
            <Card>
              <CardHeader>
                <CardTitle>Travel Companion Matchmaking</CardTitle>
                <CardDescription>
                  Find your perfect travel partner for Nepali adventures
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Heart className="text-primary" />
                  <span>Personality-based matching algorithm</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Compass className="text-primary" />
                  <span>Nepal travel preference compatibility</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="text-primary" />
                  <span>Connect with fellow Nepal enthusiasts</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button>
                  <Link href={user ? "/travel-details" : "/login"}>
                    Find Your Travel Buddy
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
          <TabsContent value="explore">
            <Card>
              <CardHeader>
                <CardTitle>Explore New Places</CardTitle>
                <CardDescription>
                  Discover hidden gems and off-the-beaten-path locations in
                  Nepal
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <MapPin className="text-primary" />
                  <span>Curated lists of lesser-known destinations</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Book className="text-primary" />
                  <span>Insider tips and local recommendations</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Compass className="text-primary" />
                  <span>Unique cultural experiences and adventures</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button>
                  <Link href="/explore-new-places">Discover Hidden Gems</Link>
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-12 space-y-8">
          <h2 className="text-3xl font-bold text-center">
            Why Choose Travel Matchmaking Site?
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="text-primary" />
                  Local Expertise
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>
                  Our team of Nepal travel experts provides insider knowledge
                  and authentic recommendations.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="text-primary" />
                  Community-Driven
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>
                  Connect with a vibrant community of travelers passionate about
                  exploring Nepal.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="text-primary" />
                  Personalized Experiences
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>
                  Tailored recommendations and matchmaking based on your unique
                  preferences and travel style.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="mt-12 text-center">
          <h2 className="text-2xl font-bold mb-4">
            Ready to Explore Nepal and Find Your Travel Companion?
          </h2>
          <Button size="lg">
            <Link href="/signup">Start Your Nepal Adventure</Link>
          </Button>
        </div>
      </main>
    </>
  );
}
