# Catálogo de Recursos Educacionais sobre Sustentabilidade

API REST e página web acessível para um catálogo de recursos educacionais sobre sustentabilidade, voltado ao público juvenil. Foi desenvolvido como atividade prática da seleção para a bolsa PCI-DD de Desenvolvimento Web/API.

O repositório tem dois projetos independentes, que se comunicam apenas por HTTP:

| Pasta  | O que é                                          | Porta padrão |
| ------ | ------------------------------------------------ | ------------ |
| `api/` | API REST em Node.js, com banco SQLite e Swagger  | 3000         |
| `web/` | Página em Vue 3 que consome a API                | 5173         |

## Tecnologias

Todas livres e de código aberto.

- **API:** Node.js, [Fastify](https://fastify.dev/) 5, SQLite (`better-sqlite3`), OpenAPI/Swagger (`@fastify/swagger`), testes com o executor nativo do Node (`node:test`).
- **Página:** Vue 3 e Vite, com HTML nativo e CSS próprio (sem biblioteca de componentes visuais).

## Pré-requisitos

- **Node.js 22 ou 24 (versões LTS)** e npm. O projeto foi desenvolvido e testado com Node 24.15.
- Nenhum banco de dados para instalar: o SQLite roda dentro do próprio processo e o arquivo é criado na primeira execução.

## Como executar

### 0. Obter o código

```bash
git clone https://github.com/AckermanFernando/sustainability-resources-catalog.git
cd sustainability-resources-catalog
```

Confira se o Node está instalado com `node --version` (precisa mostrar v22 ou v24).

### Ligar os dois processos

São dois processos, que precisam estar ligados ao mesmo tempo. Abra dois terminais, ambos na pasta do repositório.

### 1. API (terminal 1)

```bash
cd api
npm install
npm run seed     # cria o banco (catalogo.db) e carrega os recursos de exemplo
npm run dev      # inicia a API em http://localhost:3000
```

Use `npm start` em vez de `npm run dev` para executar sem reinício automático.

Confira em `http://localhost:3000/api/v1/saude`, que deve responder com um JSON de status "ok".

Observações:

- Rode os comandos **de dentro da pasta `api/`**: o arquivo `catalogo.db` é criado na pasta em que o comando é executado.
- O seed pode ser repetido sem duplicar recursos. Se o schema (`src/db/schema.sql`) for alterado, apague o `catalogo.db` antes de rodar o seed de novo.
- A porta pode ser trocada com a variável de ambiente `PORT`, e o caminho do banco com `DB_PATH`.
- A pasta `api/` tem um arquivo `.npmrc` com `ignore-scripts=true`. O `better-sqlite3` já traz o binário pronto para as plataformas comuns, e sem essa configuração o npm tentaria compilá-lo, o que falha em máquinas sem as ferramentas de C++. Se o `npm install` mostrar mesmo assim um erro do `node-gyp`, confira a versão do Node e, no Windows, instale o Visual Studio Build Tools com a carga de trabalho "Desenvolvimento para desktop com C++".

### 2. Página web (terminal 2)

```bash
cd web
copy .env.example .env     # no Linux ou macOS: cp .env.example .env
npm install
npm run dev                # abre em http://localhost:5173
```

O arquivo `.env` define `VITE_API_URL`, o endereço da API (por padrão `http://localhost:3000/api/v1`). Se mudar o `.env`, reinicie o `npm run dev`.

Para gerar a versão de produção: `npm run build` (saída em `web/dist/`).

## Testes

```bash
cd api
npm test
```

Os testes usam um banco SQLite **em memória** com dados próprios (`test/fixtures.js`), então não dependem do seed nem alteram o `catalogo.db`. Eles simulam requisições HTTP sem abrir porta e cobrem listagem, paginação, filtros, detalhe, busca (com e sem acento), temas e formatos, erros e a especificação OpenAPI.

## Documentação da API

Com a API rodando:

- **Swagger UI:** <http://localhost:3000/docs> (permite testar cada endpoint)
- **Especificação OpenAPI em JSON:** <http://localhost:3000/docs/json>

### Endpoints

Todos usam `GET` e ficam sob `/api/v1`.

| Endpoint            | Descrição                                                               | Parâmetros                                              |
| ------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------- |
| `/recursos`         | Lista paginada de recursos                                              | `tema`, `formato` (slugs), `pagina`, `por_pagina`       |
| `/recursos/{id}`    | Detalhe de um recurso                                                   | `id`                                                    |
| `/busca`            | Busca por palavra-chave no título e na descrição, sem diferenciar acento nem maiúsculas | `q` (obrigatório), `tema`, `formato`, `pagina`, `por_pagina` |
| `/temas`            | Temas, com o `slug` do filtro e o total de recursos de cada um          |                                                         |
| `/formatos`         | Formatos, com o `slug` do filtro e o total de recursos de cada um       |                                                         |
| `/saude`            | Verifica se a API está no ar                                            |                                                         |

Padrões da paginação: `pagina=1` e `por_pagina=10`, com no máximo 50 itens por página.

Exemplo:

```bash
curl "http://localhost:3000/api/v1/recursos?tema=energia&formato=texto&por_pagina=1"
```

```json
{
  "dados": [
    {
      "id": 4, 
      "titulo": "Tracking global data on electric vehicles",
      "descricao": "Artigo com dados sobre a venda de carros elétricos no mundo e o que isso significa para a transição energética.",
      "link": "https://ourworldindata.org/electric-car-sales",
      "tema": { "nome": "Energia", "slug": "energia" },
      "formato": { "nome": "Texto", "slug": "texto" },
      "faixa_etaria": { "nome": "14 a 17 anos", "slug": "14-17" },
      "licenca": { "nome": "CC BY 4.0", "slug": "cc-by-4", "url": "https://creativecommons.org/licenses/by/4.0/deed.pt-br" }
    }
  ],
  "meta": { "total": 2, "pagina": 1, "por_pagina": 1, "total_paginas": 2 }
}
```

### Erros

Todos os erros seguem o mesmo formato:

```json
{
  "erro": "parametros_invalidos",
  "mensagem": "Um ou mais parâmetros são inválidos.",
  "detalhes": [{ "campo": "pagina", "mensagem": "deve ser maior ou igual a 1" }]
}
```

| Status | `erro`                 | Quando                                              |
| ------ | ---------------------- | --------------------------------------------------- |
| 400    | `parametros_invalidos` | parâmetro fora do formato ou do limite              |
| 404    | `nao_encontrado`       | o recurso pedido não existe                         |
| 404    | `rota_nao_encontrada`  | a rota não existe                                   |
| 4xx    | `requisicao_invalida`  | outros erros do cliente (ex.: JSON malformado)      |
| 500    | `erro_interno`         | falha inesperada (o detalhe vai só para o log)      |

## Estrutura do repositório

```
api/
├── src/
│   ├── app.js            monta a aplicação (plugins, rotas, erros)
│   ├── server.js         liga o servidor
│   ├── erros.js          formato único de erro
│   ├── schemas.js        schemas das respostas (também alimentam o Swagger)
│   ├── db/               conexão, schema.sql, seed.sql e consultas
│   └── routes/           rotas HTTP
└── test/                 testes automatizados
web/
└── src/
    ├── api.js            único ponto de acesso à API
    ├── App.vue           alterna entre lista e detalhe
    ├── views/            lista e detalhe
    └── components/       cartão de recurso
```

## Acessibilidade

A página foi construída com HTML semântico e verificada contra a WCAG 2.2 nível AA nos pontos abaixo.

- Navegação completa por teclado, com link "Pular para o conteúdo" e foco sempre visível.
- Campos com rótulo associado, filtros agrupados e busca como região própria.
- O resultado de busca, filtros e paginação é anunciado a leitores de tela por uma região `role="status"`.
- Ao abrir um recurso, o foco vai para o título e o título da aba é atualizado. Ao voltar, o foco retorna ao cartão aberto.
- Contraste, alvos de toque de pelo menos 44 px e reorganização do conteúdo em zoom de até 500% e em telas de 360 px.
- Verificação automatizada com o axe DevTools (conjunto WCAG 2.1 AA com melhores práticas), sem problemas nas telas testadas.

As justificativas e o que ficou de fora estão no PDF que acompanha a entrega.

## Sobre os recursos de exemplo

Os 10 recursos do seed são links para materiais abertos (artigos do Our World in Data, Show Your Stripes, cadernos da UNESCO e verbetes da Wikipédia). A maioria está em formato texto; ampliar essa variedade é um dos pontos de melhora. A licença registrada em cada um é a do material original, e só entraram conteúdos com licença aberta (CC BY, CC BY-SA ou domínio público). O catálogo guarda apenas o link e os metadados, não uma cópia do conteúdo.

Licenças conferidas nas páginas de origem em: **08/12/2026**.

## Licença

O código deste repositório é distribuído sob a licença [MIT](LICENSE).
