import schoolNeighborhoodMap from "./school-neighborhood-map.jpg";

const mapLabels = [
  {
    name: "清水河 Qingshui River",
    x: 37,
    y: 34.5,
    angle: -27,
    tone: "water",
  },
  {
    name: "学府路 Xuefu Rd.",
    x: 46,
    y: 36.8,
    angle: -27,
    tone: "road",
  },
  {
    name: "东门街 Dongmen St.",
    x: 31.5,
    y: 66,
    angle: 39,
    tone: "road",
  },
  {
    name: "文苑路 Wenyuan Rd.",
    x: 69.5,
    y: 66,
    angle: -37,
    tone: "road",
  },
  {
    name: "人民公园",
    sub: "People's Park",
    x: 78.5,
    y: 76,
    angle: 0,
    tone: "park",
  },
] as const;

export function SchoolNeighborhood() {
  return (
    <>
      <img
        className="school-neighborhood-basemap"
        src={schoolNeighborhoodMap}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
      {mapLabels.map((label) => (
        <span
          key={label.name}
          className="map-street-label"
          data-tone={label.tone}
          style={{
            left: `${label.x}%`,
            top: `${label.y}%`,
            transform: `translate(-50%, -50%) rotate(${label.angle}deg)`,
          }}
          aria-hidden="true"
        >
          {label.name}
          {"sub" in label && <small>{label.sub}</small>}
        </span>
      ))}
    </>
  );
}
