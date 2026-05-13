export function getHealth(_request, response) {
  return response.json({
    status: "ok",
    timestamp: new Date().toISOString()
  });
}

