import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { getUser } from "@/lib/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Heart, MapPin, Users } from "lucide-react";
import Link from "next/link";

export default async function page() {
  const user = await getUser();
  return (
    <>
      <main className="flex-grow container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-center mb-8">
          About Travel Matchmaking Site
        </h1>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Our Mission</CardTitle>
            <CardDescription>
              Connecting hearts through shared adventures
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Travel Matchmaking Site is more than just a matchmaking service –
              it&apos;s a platform for adventure seekers to find their perfect
              travel companion and potential life partner. We believe that
              shared experiences create the strongest bonds, and what better way
              to create those experiences than through exploring the world
              together?
            </p>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="text-center">
              <Heart className="w-12 h-12 mx-auto text-primary" />
              <CardTitle>Find Your Match</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-center text-muted-foreground">
                Our advanced algorithm helps you find compatible partners based
                on travel preferences and personal interests.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="text-center">
              <MapPin className="w-12 h-12 mx-auto text-primary" />
              <CardTitle>Plan Adventures</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-center text-muted-foreground">
                Discover exciting destinations and plan your dream trips with
                potential matches.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="text-center">
              <Users className="w-12 h-12 mx-auto text-primary" />
              <CardTitle>Build Connections</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-center text-muted-foreground">
                Foster meaningful relationships through shared travel
                experiences and common interests.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>What Our Users Say</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <Avatar>
                  <AvatarImage src="/placeholder-avatar-1.jpg" alt="Sarah" />
                  <AvatarFallback>SL</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">Sarah L.</p>
                  <p className="text-sm text-muted-foreground">
                    &quot;Thanks to Travel Matchmaking Site, I found my soulmate
                    and travel buddy in one! We&apos;ve already visited 5
                    countries together.&quot;
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <Avatar>
                  <AvatarImage src="/placeholder-avatar-2.jpg" alt="Rahul" />
                  <AvatarFallback>RK</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">Rahul K.</p>
                  <p className="text-sm text-muted-foreground">
                    &quot;Travel Matchmaking Site&apos;s unique approach to
                    matchmaking through travel preferences helped me connect
                    with like-minded adventurers.&quot;
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
          <Button size="lg">
            <Link href={user ? "/" : "/register"}>
              Join Travel Matchmaking Site Today
            </Link>
          </Button>
        </div>
      </main>
    </>
  );
}
