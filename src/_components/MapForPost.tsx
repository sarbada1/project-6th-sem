"use client";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import React from "react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import { MapPin } from "lucide-react";

const customIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 40],
  iconAnchor: [15, 40],
  popupAnchor: [0, -40],
});

interface SimpleMapProps {
  latitude: number;
  longitude: number;
  locationName: string;
  height?: string;
  width?: string;
}

const SimpleMap: React.FC<SimpleMapProps> = ({
  latitude,
  longitude,
  locationName,
}) => {
  const location = { lat: latitude, lng: longitude };

  return (
    <div className="w-full">
      <MapContainer
        center={location}
        zoom={13}
        style={{ height: "400px", maxWidth: "100%" }}
        zoomControl={false}
        dragging={false}
        touchZoom={false}
        doubleClickZoom={false}
        scrollWheelZoom={false}
        boxZoom={false}
        keyboard={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <Marker position={location} icon={customIcon} />
      </MapContainer>
      <div className="flex items-center text-sm">
        <div className="mr-2">Location: </div>
        <MapPin className="w-4 h-4 mr-1 text-primary" />
        <span className="text-gray-600 font-medium">{locationName}</span>
      </div>
    </div>
  );
};

export default SimpleMap;
