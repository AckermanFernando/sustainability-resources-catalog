function traduzir(v) {
  const p = v.params ?? {};
  switch (v.keyword) {
    case "required":
      return "é obrigatório";
    case "type":
      return p.type === "integer"
        ? "deve ser um número inteiro"
        : `deve ser do tipo ${p.type}`;
    case "minimum":
      return `deve ser maior ou igual a ${p.limit}`;
    case "maximum":
      return `deve ser menor ou igual a ${p.limit}`;
    case "minLength":
      return "não pode ser vazio";
    case "maxLength":
      return `deve ter no máximo ${p.limit} caracteres`;
    case "pattern":
      return "não pode conter apenas espaços"; // só o campo q usa pattern
    default:
      return v.message ?? "valor inválido";
  }
}

export function registrarErros(app) {
  app.setNotFoundHandler((req, reply) => {
    reply.code(404).send({
      erro: "rota_nao_encontrada",
      mensagem: `A rota ${req.method} ${req.url.split("?")[0]} não existe.`,
    });
  });

  app.setErrorHandler((error, req, reply) => {
    if (error.validation) {
      const detalhes = error.validation.map((v) => ({
        campo: v.instancePath.replace(/^\//, "") || v.params?.missingProperty,
        mensagem: traduzir(v),
      }));
      return reply.code(400).send({
        erro: "parametros_invalidos",
        mensagem: "Um ou mais parâmetros são inválidos.",
        detalhes,
      });
    }

    const status = error.statusCode ?? 500;
    if (status >= 500) {
      req.log.error(error);
      return reply.code(500).send({
        erro: "erro_interno",
        mensagem: "Erro interno do servidor.",
      });
    }
    return reply
      .code(status)
      .send({ erro: "requisicao_invalida", mensagem: error.message });
  });
}
