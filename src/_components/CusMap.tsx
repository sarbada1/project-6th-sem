"use client";
import L from "leaflet";
import { GeoSearchControl, OpenStreetMapProvider } from "leaflet-geosearch";
import "leaflet-geosearch/dist/geosearch.css";
import "leaflet/dist/leaflet.css";
import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";

const customIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 40],
  iconAnchor: [15, 40],
  popupAnchor: [0, -40],
});

const provider = new OpenStreetMapProvider();

const MapWithSearch = ({
  setLocation,
}: {
  setLocation?: (data: LocationData) => void;
}) => {
  const [locationString, setLocationString] = useState("");
  const location = { lat: 27.632264, lng: 85.514153 };
  const GeoSearchControlComponent = () => {
    const map = useMap();

    const mapEvent = async (e: any) => {
      if (e.type === "geosearch/marker/dragend") {
        const { lat, lng } = e.location;
        const result = await provider.search({ query: `${lat}, ${lng}` });
        if (setLocation) {
          setLocation(result[0]);
        }
        setLocationString(result[0].label);
      } else {
        if (setLocation) setLocation(e.location);
        setLocationString(e.location.label);
      }
    };

    useEffect(() => {
      const searchControl = new (GeoSearchControl as any)({
        provider,
        style: "bar",
        autoComplete: true,
        autoCompleteDelay: 250,
        retainZoomLevel: false,
        showMarker: true,
        maxMarkers: 1,
        showPopup: false,
        marker: {
          icon: customIcon,
          draggable: true,
        },
        classNames: "dark:bg-gray-800",
      });
      map.addControl(searchControl);
      map.on("geosearch/showlocation", mapEvent);
      map.on("geosearch/marker/dragend", mapEvent);

      return () => {
        map.removeControl(searchControl);
      };
    }, [map]);

    return null;
  };

  return (
    <>
      <MapContainer
        center={location}
        zoom={13}
        style={{ height: "400px", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        <GeoSearchControlComponent />
      </MapContainer>
      <div>
        Current Selected loaction :
        <span className="text-gray-300">{locationString}</span>
      </div>
    </>
  );
};

export default MapWithSearch;
