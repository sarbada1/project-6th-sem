import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Image from "next/image";

export default function FeatureSection({ reversed = false }) {
  return (
    <section className="relative min-h-[480px] bg-background">
      <div className="container mx-auto px-6 sm:px-10 py-12 sm:py-16">
        <div
          className={`flex flex-col ${
            reversed ? "md:flex-row-reverse" : "md:flex-row"
          } items-center justify-between gap-10`}
        >
          <div className="w-full md:w-[480px] text-left">
            <h2 className="mb-3 text-3xl font-bold tracking-tight">
              Section Title
            </h2>
            <p className="mb-4 text-xl text-muted-foreground">
              Section Subtitle
            </p>
            <div className="flex flex-wrap gap-2">
              <Button>Button Text</Button>
              <Button variant="outline">Button Text</Button>
            </div>
          </div>
          <div className="w-full md:w-auto flex-grow h-[200px]">
            <Card className="w-full h-full flex items-center justify-center text-muted-foreground text-lg font-semibold">
              <Image
                src="https://picsum.photos/1000/200"
                alt="Inline media"
                style={{ height: "100%", width: "auto", objectFit: "cover" }}
                width={800}
                height={200}
              />
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
