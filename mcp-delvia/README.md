# Delvia MCP Server

A local stdio MCP server that connects Goose to the Delvia internal admin API.

## Requirements

- Node.js 20 or later
- Delvia running at `DELVIA_API_BASE_URL`
- A valid `DELVIA_ADMIN_API_KEY` accepted by the Delvia admin API

## Configure and build

From the repository root:

```sh
cd mcp-delvia
npm install
npm run build
```

This compiles `src/index.ts` to `dist/index.js`. Do not start the compiled server directly in a terminal for normal use; Goose launches it over stdio.

## Environment variables

- `DELVIA_API_BASE_URL` — absolute base URL of the Delvia site, e.g. `http://localhost:3000`
- `DELVIA_ADMIN_API_KEY` — API key sent as the `x-api-key` header

## Tools

- `get_categories` — fetch active categories.
- `upload_image` — upload a local JPEG, PNG, WebP, GIF, or AVIF image (maximum 10 MB).
- `create_product` — create a product. The API forces new products to `DRAFT` and inactive; this tool does not publish.
- `publish_product` — explicitly publish a product by ID. This is a separate, deliberate tool call.
- `list_products` — list products with optional pagination and filters.

The server communicates over stdio; stdout is reserved for MCP protocol messages.
