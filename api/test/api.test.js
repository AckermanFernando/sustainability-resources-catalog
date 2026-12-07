import "./setup-env.js"; // PRECISA ser o primeiro import
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { buildApp } from "../src/app.js";
import { carregarDados } from "./fixtures.js";

describe("API do catálogo", () => {
  let app;

  before(async () => {
    carregarDados();
    app = await buildApp();
    await app.ready();
  });

  after(() => app.close());

  async function get(url) {
    const res = await app.inject({ method: "GET", url });
    return { status: res.statusCode, corpo: res.json() };
  }
  const buscaUrl = (q) => `/api/v1/busca?q=${encodeURIComponent(q)}`;
  const titulos = (corpo) => corpo.dados.map((r) => r.titulo);

  describe("listagem com paginação", () => {
    it("devolve a primeira página com o meta correto", async () => {
      const { status, corpo } = await get("/api/v1/recursos?por_pagina=2");
      assert.equal(status, 200);
      assert.equal(corpo.dados.length, 2);
      assert.deepEqual(corpo.meta, {
        total: 5,
        pagina: 1,
        por_pagina: 2,
        total_paginas: 3,
      });
    });

    it("ordena por título ignorando acentos", async () => {
      const { corpo } = await get("/api/v1/recursos?por_pagina=2");
      assert.deepEqual(titulos(corpo), ["Águas subterrâneas", "Ciclo da água"]);
    });

    it("devolve a última página incompleta", async () => {
      const { corpo } = await get("/api/v1/recursos?pagina=3&por_pagina=2");
      assert.deepEqual(titulos(corpo), ["Plástico nos oceanos"]);
    });

    it("além do fim devolve lista vazia com o total real", async () => {
      const { status, corpo } = await get("/api/v1/recursos?pagina=99");
      assert.equal(status, 200);
      assert.deepEqual(corpo.dados, []);
      assert.equal(corpo.meta.total, 5);
    });

    it("usa os valores padrão de paginação", async () => {
      const { corpo } = await get("/api/v1/recursos");
      assert.equal(corpo.meta.pagina, 1);
      assert.equal(corpo.meta.por_pagina, 10);
      assert.equal(corpo.meta.total_paginas, 1);
    });

    it("traz tema, formato, faixa etária e licença em cada recurso", async () => {
      const { corpo } = await get("/api/v1/recursos");
      const r = corpo.dados[0];
      assert.equal(r.tema.slug, "agua");
      assert.equal(r.formato.slug, "video");
      assert.equal(r.faixa_etaria.slug, "livre");
      assert.equal(r.licenca.slug, "cc-by-4");
    });
  });

  describe("filtros", () => {
    it("filtra por tema", async () => {
      const { corpo } = await get("/api/v1/recursos?tema=energia");
      assert.equal(corpo.meta.total, 2);
      assert.ok(corpo.dados.every((r) => r.tema.slug === "energia"));
    });

    it("filtra por formato", async () => {
      const { corpo } = await get("/api/v1/recursos?formato=video");
      assert.equal(corpo.meta.total, 2);
      assert.ok(corpo.dados.every((r) => r.formato.slug === "video"));
    });

    it("combina tema e formato", async () => {
      const { corpo } = await get("/api/v1/recursos?tema=agua&formato=texto");
      assert.deepEqual(titulos(corpo), [
        "Ciclo da água",
        "Plástico nos oceanos",
      ]);
    });

    it("slug inexistente devolve lista vazia, não erro", async () => {
      const { status, corpo } = await get("/api/v1/recursos?tema=banana");
      assert.equal(status, 200);
      assert.equal(corpo.meta.total, 0);
      assert.equal(corpo.meta.total_paginas, 0);
    });
  });

  describe("detalhe", () => {
    it("devolve o recurso existente", async () => {
      const { status, corpo } = await get("/api/v1/recursos/1");
      assert.equal(status, 200);
      assert.equal(corpo.dados.titulo, "Ciclo da água");
    });

    it("mantém licenca.url nula quando a licença não tem link", async () => {
      const { corpo } = await get("/api/v1/recursos/4");
      assert.equal(corpo.dados.licenca.slug, "dominio-publico");
      assert.equal(corpo.dados.licenca.url, null);
    });

    it("responde 404 para um id que não existe", async () => {
      const { status, corpo } = await get("/api/v1/recursos/9999");
      assert.equal(status, 404);
      assert.equal(corpo.erro, "nao_encontrado");
    });

    it("responde 400 para um id que não é número", async () => {
      const { status, corpo } = await get("/api/v1/recursos/abc");
      assert.equal(status, 400);
      assert.equal(corpo.erro, "parametros_invalidos");
    });
  });

  describe("busca por palavra-chave", () => {
    it("acha sem exigir acento", async () => {
      const { status, corpo } = await get(buscaUrl("agua"));
      assert.equal(status, 200);
      assert.deepEqual(titulos(corpo), ["Águas subterrâneas", "Ciclo da água"]);
    });

    it("ignora maiúsculas", async () => {
      const { corpo } = await get(buscaUrl("AGUA"));
      assert.equal(corpo.meta.total, 2);
    });
    
    it("combina a busca com o filtro de formato", async () => {
      const { corpo } = await get(`${buscaUrl("eletricidade")}&formato=video`);
      assert.deepEqual(titulos(corpo), ["Energia eólica"]);
    });

    it("combina a busca com o filtro de tema, sem resultado quando não casam", async () => {
      const { status, corpo } = await get(`${buscaUrl("agua")}&tema=energia`);
      assert.equal(status, 200);
      assert.equal(corpo.meta.total, 0);
    });

    it("com várias palavras, exige todas (título ou descrição)", async () => {
      const { corpo } = await get(buscaUrl("agua oceanos"));
      assert.deepEqual(titulos(corpo), ["Ciclo da água"]);
    });

    it("acha palavras que só aparecem na descrição", async () => {
      const { corpo } = await get(buscaUrl("eletricidade"));
      assert.deepEqual(titulos(corpo), ["Energia eólica", "Energia solar"]);
    });

    it("sem correspondência devolve 200 e lista vazia", async () => {
      const { status, corpo } = await get(buscaUrl("xyzxyz"));
      assert.equal(status, 200);
      assert.equal(corpo.meta.total, 0);
    });

    it("trata % como caractere comum, não como curinga", async () => {
      const { corpo } = await get(buscaUrl("%"));
      assert.equal(corpo.meta.total, 0);
    });

    it("devolve o termo sem espaços nas pontas em meta.q", async () => {
      const { corpo } = await get(buscaUrl("  agua  "));
      assert.equal(corpo.meta.q, "agua");
    });

    it("responde 400 sem o parâmetro q", async () => {
      const { status, corpo } = await get("/api/v1/busca");
      assert.equal(status, 400);
      assert.equal(corpo.detalhes[0].campo, "q");
    });

    it("responde 400 quando q tem só espaços", async () => {
      const { status } = await get(buscaUrl("   "));
      assert.equal(status, 400);
    });
  });

  describe("temas e formatos", () => {
    it("lista os temas em ordem alfabética, com o total de recursos", async () => {
      const { corpo } = await get("/api/v1/temas");
      assert.deepEqual(corpo.dados, [
        { nome: "Água", slug: "agua", total: 3 },
        { nome: "Energia", slug: "energia", total: 2 },
      ]);
    });

    it("lista os formatos com o total de recursos", async () => {
      const { corpo } = await get("/api/v1/formatos");
      assert.deepEqual(corpo.dados, [
        { nome: "Texto", slug: "texto", total: 3 },
        { nome: "Vídeo", slug: "video", total: 2 },
      ]);
    });
  });

  describe("erros e documentação", () => {
    it("página 0 responde 400 e aponta o campo", async () => {
      const { status, corpo } = await get("/api/v1/recursos?pagina=0");
      assert.equal(status, 400);
      assert.equal(corpo.erro, "parametros_invalidos");
      assert.equal(corpo.detalhes[0].campo, "pagina");
    });

    it("por_pagina acima do limite responde 400", async () => {
      const { status } = await get("/api/v1/recursos?por_pagina=1000");
      assert.equal(status, 400);
    });

    it("rota inexistente segue o formato de erro da API", async () => {
      const { status, corpo } = await get("/api/v1/nada");
      assert.equal(status, 404);
      assert.equal(corpo.erro, "rota_nao_encontrada");
    });

    it("a rota de saúde responde ok", async () => {
      const { status, corpo } = await get("/api/v1/saude");
      assert.equal(status, 200);
      assert.equal(corpo.status, "ok");
    });

    it("a especificação OpenAPI lista os endpoints", async () => {
      const { status, corpo } = await get("/docs/json");
      assert.equal(status, 200);
      assert.ok(corpo.paths["/api/v1/recursos"]);
      assert.ok(corpo.paths["/api/v1/busca"]);
    });
  });
});
