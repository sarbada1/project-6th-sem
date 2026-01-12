"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { X } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
const MapForPost = dynamic(() => import("@/_components/MapForPost"), {
  loading: () => <p>Loading...</p>,
  ssr: false,
});
type ModalData = {
  tripData: {
    destination: string;
    locationLong: number | null;
    locationLat: number | null;
  };
};
function MapModal({
  tripData: { destination, locationLong, locationLat },
}: ModalData) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button size="lg" className="flex items-center gap-2">
            Open Map
          </Button>
        </DialogTrigger>
      </Dialog>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[50vw] sm:max-h-[90vh] p-0 overflow-auto">
          <DialogHeader className="p-6 pb-2">
            <DialogTitle className="text-2xl font-bold text-center">
              Loaction On Map
            </DialogTitle>
          </DialogHeader>
          <div className=" rounded-lg overflow-hidden m-6 mt-2">
            <MapForPost
              locationName={destination}
              longitude={locationLong || 0}
              latitude={locationLat || 0}
            />
            <div className="absolute top-4 left-4 bg-background/80 backdrop-blur-sm rounded-full py-2 px-4 flex items-center"></div>
            <div className="py-10">
              <Button
                variant="default"
                className=" w-full"
                onClick={() => setIsOpen(false)}
              >
                <X className="w-4 h-4 mr-2" />
                Close Map
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default MapModal;
