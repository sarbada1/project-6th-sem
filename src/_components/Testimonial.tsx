"use client";

import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Quote } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { StarRating } from "./StarRating";
import useEmblaCarousel from "embla-carousel-react";
import { getInitials } from "@/utils/utils";

export default function TestimonialCarousel() {
  const testimonials = Array(6).fill({
    name: "Jane Doe",
    role: "Travel Enthusiast",
    location: "New York, USA",
    text: "Travel Matchmaking Site made finding my travel buddies so easy and enjoyable! I connected with like-minded travelers who matched my vibe and budget. Can't wait for our next adventure together!",
    tags: ["Solo Travel", "Budget-Friendly"],
    trips: 12,
    rating: 5,
  });

  const [emblaRef] = useEmblaCarousel({
    align: "start",
    loop: true,
    slidesToScroll: 1,
    breakpoints: {
      "(min-width: 640px)": { slidesToScroll: 2 },
      "(min-width: 1024px)": { slidesToScroll: 3 },
    },
  });

  return (
    <div className="w-full bg-gradient-to-b from-gray-50 to-white py-16 px-4 mb-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            What Our Travelers Say
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto pb-2">
            Join thousands of happy travelers who found their perfect travel
            companions
          </p>
        </div>

        <div className="mx-auto" style={{ maxWidth: "650px" }}>
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
            ref={emblaRef}
          >
            <CarouselContent>
              {testimonials.map((data, index) => (
                <CarouselItem
                  key={index}
                  className="pl-4 sm:basis-1/2 lg:basis-1/3"
                >
                  <div className="h-full">
                    <TestimonialCard data={data} />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="left-0 -translate-x-4" />
            <CarouselNext className="right-0 translate-x-4" />
          </Carousel>
        </div>
      </div>
    </div>
  );
}

const TestimonialCard = ({ data }: { data: Testimonial }) => (
  <Card className="bg-white relative h-full ">
    <CardContent style={{ padding: "1rem 3rem" }}>
      <div className="flex items-start space-x-4 mb-4 mt-6">
        <Avatar className="h-12 w-12 ring-2 ring-primary/20">
          <AvatarImage src="/api/placeholder/200/200" alt={data.name} />
          <AvatarFallback>{getInitials(data.name)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h3 className="text-base font-semibold text-gray-900">{data.name}</h3>
          <p className="text-sm text-gray-500">{data.role}</p>
          <div className="flex items-center mt-1 text-xs text-gray-500">
            <span className="flex items-center">📍 {data.location}</span>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <p className="text-sm text-gray-700 italic line-clamp-4">{data.text}</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {data.tags.map((tag) => (
          <Badge
            key={tag}
            variant="secondary"
            className="bg-primary/10 text-primary hover:bg-primary/20 text-xs"
          >
            {tag}
          </Badge>
        ))}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100 flex-wrap">
        <div className="flex items-center gap-0.5">
          <StarRating rating={5} />
          <span className="text-xs text-gray-500 ml-2">{data.rating}</span>
        </div>
        <div className="text-xs text-gray-500">{data.trips}trips completed</div>
      </div>
    </CardContent>
  </Card>
);
