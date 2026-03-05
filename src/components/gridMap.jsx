import { MapContainer, TileLayer } from "react-leaflet";
import GridLines from "./gridLines";
import GridMarkers from "./gridMarkers";
import "../styles/map.css";

function GridMap() {
  return (
    <MapContainer
      center={[40.716, -74.000]}
      zoom={14}
      style={{ height: "100vh", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />

      <GridLines />
      <GridMarkers />
    </MapContainer>
  );
}

export default GridMap;