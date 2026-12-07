import Fastify from "fastify";
import cors from "@fastify/cors";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import { registrarErros } from "./erros.js";
import recursosRoutes from "./routes/recursos.js";
import taxonomiasRoutes from "./routes/taxonomias.js";

export async function buildApp(opts = {}) {
  const app = Fastify({ logger: opts.logger ?? false });

  registrarErros(app);
  await app.register(cors, { origin: true, methods: ["GET"] });

  await app.register(swagger, {
    openapi: {
      openapi: "3.0.3",
      info: {
        title:
          "API do Catálogo de Recursos Educacionais sobre Sustentabilidade",
        description:
          "API aberta e somente de leitura, com recursos educacionais sobre sustentabilidade para o público juvenil.",
        version: "1.0.0",
      },
      tags: [
        { name: "Recursos", description: "Listagem e detalhe dos recursos" },
        { name: "Busca", description: "Busca por palavra-chave" },
        {
          name: "Taxonomias",
          description: "Temas e formatos, para montar os filtros",
        },
        { name: "Sistema", description: "Verificação de funcionamento" },
      ],
    },
  });
  await app.register(swaggerUi, { routePrefix: "/docs" });

  app.get(
    "/api/v1/saude",
    {
      schema: {
        tags: ["Sistema"],
        summary: "Verifica se a API está no ar",
        response: {
          200: { type: "object", properties: { status: { type: "string" } } },
        },
      },
    },
    async () => ({ status: "ok" }),
  );

  await app.register(recursosRoutes, { prefix: "/api/v1" });
  await app.register(taxonomiasRoutes, { prefix: "/api/v1" });

  return app;
}
