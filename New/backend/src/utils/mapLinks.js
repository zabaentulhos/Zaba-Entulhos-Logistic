export function buildMapViewLink(latitude, longitude) {
  return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`;
}

export function buildMapEmbedLink(latitude, longitude) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  const delta = 0.008;
  const bbox = [
    (lng - delta).toFixed(6),
    (lat - delta).toFixed(6),
    (lng + delta).toFixed(6),
    (lat + delta).toFixed(6)
  ].join("%2C");

  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`;
}

export function buildGoogleSearchLink(address, latitude, longitude) {
  const query = latitude && longitude ? `${latitude},${longitude}` : address;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    query
  )}`;
}

export function buildDestinationRouteLink(latitude, longitude) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${latitude},${longitude}`
  )}&travelmode=driving`;
}

export function buildGoogleDirectionsLink(stops, origin = null) {
  if (!stops.length) {
    return "";
  }

  if (!origin && stops.length === 1) {
    return buildDestinationRouteLink(stops[0].latitude, stops[0].longitude);
  }

  const formatPoint = (point) => `${point.latitude},${point.longitude}`;
  const originValue = origin ? formatPoint(origin) : formatPoint(stops[0]);
  const destinationValue = origin
    ? formatPoint(origin)
    : formatPoint(stops[stops.length - 1]);
  const waypointStops = origin ? stops : stops.slice(1, -1);
  const params = new URLSearchParams({
    api: "1",
    origin: originValue,
    destination: destinationValue,
    travelmode: "driving"
  });

  if (waypointStops.length) {
    params.set("waypoints", waypointStops.map(formatPoint).join("|"));
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function enrichStopWithLinks(stop) {
  return {
    ...stop,
    mapViewLink: buildMapViewLink(stop.latitude, stop.longitude),
    mapEmbedLink: buildMapEmbedLink(stop.latitude, stop.longitude),
    googleSearchLink: buildGoogleSearchLink(
      stop.address,
      stop.latitude,
      stop.longitude
    ),
    pickupRouteLink: buildDestinationRouteLink(stop.latitude, stop.longitude)
  };
}
