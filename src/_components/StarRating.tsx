"use client";

import * as React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface StarRatingProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  className?: string;
}

export function StarRating({
  rating,
  onRatingChange,
  className,
}: StarRatingProps) {
  const [hoveredRating, setHoveredRating] = React.useState(0);
  function ratingWiseColor(star: number) {
    if (star <= (hoveredRating || rating)) {
      return "yellow";
    } else {
      return "gray";
    }
  }
  return (
    <div className={cn("flex items-center", className)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Button
          key={star}
          variant="ghost"
          size="sm"
          className={
            "p-0 w-8 h-8 disabled:opacity-100 " + ratingWiseColor(star)
          }
          style={{
            color: star <= (hoveredRating || rating) ? "yellow" : "gray",
          }}
          onMouseEnter={() => setHoveredRating(star)}
          onMouseLeave={() => setHoveredRating(0)}
          onClick={() => onRatingChange?.(star)}
          disabled={!onRatingChange}
        >
          <Star className="w-6 h-6 fill-current" />
        </Button>
      ))}
    </div>
  );
}
