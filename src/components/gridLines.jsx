import { Polyline } from "react-leaflet";
import { gridLines } from "../data/gridData";

function GridLines() {
  return (
    <>
      {gridLines.map((line) => (
        <Polyline
          key={line.id}
          positions={line.positions}
          pathOptions={{
            color: line.color,
            weight: 5,
            opacity: 0.9,
          }}
        />
      ))}
    </>
  );
}

export default GridLines;