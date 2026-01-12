import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
export default function HeroSection({ user }: { user: User }) {
  return (
    <div className="relative h-screen flex items-center justify-center overflow-hidden">
      <Image
        src="/travel.jpg"
        alt="Travel background"
        height={1080}
        width={1920}
        className="absolute z-0"
        priority
      />
      <div className="absolute inset-0 bg-black/50 z-10" />
      <div className="container relative z-20 mx-auto px-4 text-center text-white">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
          Find Your Perfect Travel Match
        </h1>
        <p className="mt-6 max-w-md mx-auto text-lg sm:text-xl md:mt-8 md:max-w-3xl">
          Discover destinations that match your personality, interests, and
          travel style. Your dream vacation is just a click away!
        </p>
        <div className="mt-10 flex justify-center">
          <Link href={user ? "/travel-details" : "/login"}>
            <Button
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Enter Your Destination
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
