import { listarTaxonomia } from "../db/taxonomias.js";
import { taxonomiaSchema } from "../schemas.js";

const resposta = {
  200: {
    type: "object",
    properties: { dados: { type: "array", items: taxonomiaSchema } },
  },
};

export default async function taxonomiasRoutes(app) {
  app.get(
    "/temas",
    {
      schema: {
        tags: ["Taxonomias"],
        summary: "Lista os temas",
        description:
          "Cada tema vem com o `slug` usado no filtro e o `total` de recursos.",
        response: resposta,
      },
    },
    async () => ({ dados: listarTaxonomia("temas") }),
  );
  app.get(
    "/formatos",
    {
      schema: {
        tags: ["Taxonomias"],
        summary: "Lista os formatos",
        description:
          "Cada formato vem com o `slug` usado no filtro e o `total` de recursos.",
        response: resposta,
      },
    },
    async () => ({ dados: listarTaxonomia("formatos") }),
  );
}
