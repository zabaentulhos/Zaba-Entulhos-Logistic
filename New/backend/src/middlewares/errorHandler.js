export function errorHandler(error, _request, response, _next) {
  console.error(error);

  if (error.name === "ZodError") {
    return response.status(400).json({
      message: "Dados invalidados com erro de preenchimento.",
      issues: error.issues
    });
  }

  return response.status(error.statusCode || 500).json({
    message: error.message || "Erro interno do servidor."
  });
}

