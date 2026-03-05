import { Marker } from "react-leaflet";
import L from "leaflet";
import { gridNodes } from "../data/gridData";

function createIcon(status) {
  const iconUrl =
    status === "green"
      ? "/markers/green-marker.png"
      : "/markers/orange-marker.png";

  return L.icon({
    iconUrl,
    iconSize: [50, 60],    
    iconAnchor: [25, 60],  
    popupAnchor: [0, -60],
  });
}

function GridMarkers() {
  return (
    <>
      {gridNodes.map((node) => (
        <Marker
          key={node.id}
          position={node.position}
          icon={createIcon(node.status)}
        />
      ))}
    </>
  );
}

export default GridMarkers;