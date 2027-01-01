import schoolNeighborhoodMap from "./school-neighborhood-map.jpg";

export function SchoolNeighborhood() {
  return (
    <img
      className="school-neighborhood-basemap"
      src={schoolNeighborhoodMap}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}
