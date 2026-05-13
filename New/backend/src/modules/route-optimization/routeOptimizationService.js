import axios from "axios";
import { connect } from "../../db/database.js";
import { env } from "../../config/env.js";
import { HttpError } from "../../utils/httpError.js";
import { listServiceOrders } from "../services/serviceRepository.js";
import {
  buildGoogleDirectionsLink,
  enrichStopWithLinks
} from "../../utils/mapLinks.js";

function buildRouteSummary(distanceMeters = 0, durationSeconds = 0) {
  return {
    distanceKm: Number((distanceMeters / 1000).toFixed(1)),
    durationMinutes: Math.round(durationSeconds / 60)
  };
}

function optimizeWithNearestNeighbor(stops) {
  if (stops.length <= 1) {
    return {
      orderedStops: stops,
      routeSummary: buildRouteSummary(0, 0)
    };
  }

  const remainingStops = [...stops];
  const orderedStops = [];
  let currentPoint =
    env.companyOriginLat && env.companyOriginLng
      ? {
          latitude: env.companyOriginLat,
          longitude: env.companyOriginLng
        }
      : remainingStops.shift();

  if (!remainingStops.length && currentPoint?.service_id) {
    return [currentPoint];
  }

  while (remainingStops.length) {
    let nextIndex = 0;
    let nextDuration = Number.POSITIVE_INFINITY;

    remainingStops.forEach((stop, index) => {
      const latitudeFactor = 111.32;
      const longitudeFactor =
        111.32 * Math.cos((currentPoint.latitude * Math.PI) / 180);
      const distanceKm = Math.sqrt(
        ((stop.latitude - currentPoint.latitude) * latitudeFactor) ** 2 +
          ((stop.longitude - currentPoint.longitude) * longitudeFactor) ** 2
      );
      const estimatedDuration = distanceKm / 35;

      if (estimatedDuration < nextDuration) {
        nextDuration = estimatedDuration;
        nextIndex = index;
      }
    });

    const [nextStop] = remainingStops.splice(nextIndex, 1);
    orderedStops.push(nextStop);
    currentPoint = nextStop;
  }

  const finalStops =
    currentPoint?.service_id && orderedStops.length === stops.length - 1
      ? [stops[0], ...orderedStops]
      : orderedStops;

  return {
    orderedStops: finalStops,
    routeSummary: buildRouteSummary(0, finalStops.length * 12 * 60)
  };
}

async function optimizeWithOsrm(stops) {
  if (stops.length <= 1) {
    return {
      orderedStops: stops,
      routeSummary: buildRouteSummary(0, 0)
    };
  }

  const coordinates = stops
    .map((stop) => `${stop.longitude},${stop.latitude}`)
    .join(";");
  const url =
    `https://router.project-osrm.org/trip/v1/driving/${coordinates}` +
    "?source=first&destination=last&roundtrip=false&overview=false&steps=false&annotations=false&geometries=geojson";
  const response = await axios.get(url, {
    timeout: 20000
  });

  if (response.data.code !== "Ok") {
    throw new HttpError("Falha ao calcular a melhor rota do dia.", 400);
  }

  const waypointOrder = response.data.waypoints
    .map((waypoint, inputIndex) => ({
      waypoint,
      inputIndex
    }))
    .sort((a, b) => a.waypoint.waypoint_index - b.waypoint.waypoint_index);
  const orderedStops = waypointOrder
    .map((entry) => stops[entry.inputIndex])
    .filter(Boolean);
  const trip = response.data.trips?.[0];

  return {
    orderedStops: orderedStops.length ? orderedStops : stops,
    routeSummary: buildRouteSummary(trip?.distance || 0, trip?.duration || 0)
  };
}

async function optimizeWithGoogleMaps(stops) {
  if (!env.googleMapsApiKey || stops.length <= 1) {
    try {
      const osrmRoute = await optimizeWithOsrm(stops);

      return {
        orderedStops: osrmRoute.orderedStops,
        routeSummary: osrmRoute.routeSummary,
        googleRouteLink: buildGoogleDirectionsLink(
          osrmRoute.orderedStops,
          env.companyOriginLat && env.companyOriginLng
            ? {
                latitude: env.companyOriginLat,
                longitude: env.companyOriginLng
              }
            : null
        ),
        optimizationSource: "osrm_fastest_route"
      };
    } catch {
      const localRoute = optimizeWithNearestNeighbor(stops);

      return {
        orderedStops: localRoute.orderedStops,
        routeSummary: localRoute.routeSummary,
        googleRouteLink: buildGoogleDirectionsLink(
          localRoute.orderedStops,
          env.companyOriginLat && env.companyOriginLng
            ? {
                latitude: env.companyOriginLat,
                longitude: env.companyOriginLng
              }
            : null
        ),
        optimizationSource: "roteirizacao_local"
      };
    }
  }

  const formatPoint = (stop) => `${stop.latitude},${stop.longitude}`;
  const origin =
    env.companyOriginLat && env.companyOriginLng
      ? `${env.companyOriginLat},${env.companyOriginLng}`
      : formatPoint(stops[0]);
  const destination =
    env.companyOriginLat && env.companyOriginLng
      ? `${env.companyOriginLat},${env.companyOriginLng}`
      : formatPoint(stops[stops.length - 1]);
  const waypointStops =
    env.companyOriginLat && env.companyOriginLng ? stops : stops.slice(1, -1);

  const params = new URLSearchParams({
    origin,
    destination,
    key: env.googleMapsApiKey
  });

  if (waypointStops.length) {
    params.set(
      "waypoints",
      `optimize:true|${waypointStops.map(formatPoint).join("|")}`
    );
  }

  const response = await axios.get(
    `https://maps.googleapis.com/maps/api/directions/json?${params.toString()}`
  );

  if (response.data.status !== "OK" && response.data.status !== "ZERO_RESULTS") {
    throw new HttpError(
      `Falha ao otimizar rota com Google Maps: ${response.data.status}`,
      400
    );
  }

  const waypointOrder = response.data.routes?.[0]?.waypoint_order || [];
  const orderedStops = waypointOrder.length
    ? waypointOrder.map((index) => stops[index])
    : stops;

  return {
    orderedStops,
    routeSummary: buildRouteSummary(
      response.data.routes?.[0]?.legs?.reduce((sum, leg) => sum + leg.distance, 0) || 0,
      response.data.routes?.[0]?.legs?.reduce((sum, leg) => sum + leg.duration, 0) || 0
    ),
    googleRouteLink: buildGoogleDirectionsLink(
      orderedStops,
      env.companyOriginLat && env.companyOriginLng
        ? {
            latitude: env.companyOriginLat,
            longitude: env.companyOriginLng
          }
        : null
    ),
    optimizationSource: "google_maps_directions_api"
  };
}

export async function optimizeRouteByDate(date) {
  const client = await connect();

  try {
    const orders = await listServiceOrders(client);
    const normalizedStops = orders
      .filter((order) => {
        const deliveryDate = new Date(order.delivery_date).toISOString().slice(0, 10);
        const pickupDate = new Date(order.pickup_date).toISOString().slice(0, 10);

        return deliveryDate === date || pickupDate === date;
      })
      .map((order) => {
        const deliveryDate = new Date(order.delivery_date).toISOString().slice(0, 10);
        const pickupDate = new Date(order.pickup_date).toISOString().slice(0, 10);

        return {
          ...order,
          latitude: Number(order.latitude),
          longitude: Number(order.longitude),
          stop_type:
            deliveryDate === date && pickupDate === date
              ? "entrega e retirada"
              : deliveryDate === date
                ? "entrega"
                : "retirada"
        };
      });
    const route = await optimizeWithGoogleMaps(normalizedStops);
    const stopsWithLinks = route.orderedStops.map(enrichStopWithLinks);

    return {
      date,
      totalStops: normalizedStops.length,
      optimizationSource: route.optimizationSource,
      routeSummary: route.routeSummary,
      googleRouteLink: route.googleRouteLink,
      stops: stopsWithLinks
    };
  } finally {
    client.release();
  }
}
