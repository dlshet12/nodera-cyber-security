export const gridLines = [
  {
    id: 1,
    color: "#00ff88", // operational
    positions: [
      [40.7128, -74.006],
      [40.716, -74.001],
      [40.719, -73.995],
    ],
  },
  {
    id: 2,
    color: "#ff8800", // warning
    positions: [
       [40.725, -73.985],
      [40.7205, -73.990],
    ],
  },
  {
    id: 3,
    color: "#00ff88",
    positions: [
      [40.719, -73.995],
      [40.725, -73.985],
    ],
  },
   { 
    id: 4,
    color: "#ff8800", // warning
    positions: [
      [40.816, -73.000],
      [40.7205, -73.990],
    ],
  },

];

export const gridNodes = [
  { id: 1, position: [40.7128, -74.006], status: "green" },
  { id: 2, position: [40.716, -74.001], status: "orange" },
  { id: 3, position: [40.719, -73.995], status: "green" },
  { id: 4, position: [40.7205, -73.990], status: "orange" },
  { id: 5, position: [40.725, -73.985], status: "green" },
  { id: 6, position: [40.7206, -73.980], status: "orange" },
];