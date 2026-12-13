import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "delvia",
  version: "1.0.0",
});

const imageContentTypes: Record<string, string> = {
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};
const maxImageSize = 10 * 1024 * 1024;

function apiConfig(): { baseUrl: string; apiKey: string } {
  const baseUrl = process.env.DELVIA_API_BASE_URL?.trim();
  const apiKey = process.env.DELVIA_ADMIN_API_KEY?.trim();
  if (!baseUrl) throw new Error("DELVIA_API_BASE_URL is required.");
  if (!apiKey) throw new Error("DELVIA_ADMIN_API_KEY is required.");

  let parsed: URL;
  try {
    parsed = new URL(baseUrl);
  } catch {
    throw new Error("DELVIA_API_BASE_URL must be a valid absolute URL.");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("DELVIA_API_BASE_URL must use HTTP or HTTPS.");
  }
  if (parsed.search || parsed.hash) {
    throw new Error("DELVIA_API_BASE_URL must not contain a query string or fragment.");
  }

  return { baseUrl: baseUrl.replace(/\/+$/, ""), apiKey };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function jsonResult(value: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(value ?? null, null, 2) }],
  };
}

async function runTool(operation: () => Promise<unknown>) {
  try {
    return jsonResult(await operation());
  } catch (error) {
    return {
      isError: true,
      content: [{ type: "text" as const, text: errorMessage(error) }],
    };
  }
}

async function apiRequest(endpoint: string, init: RequestInit = {}): Promise<unknown> {
  const { baseUrl, apiKey } = apiConfig();
  const headers = new Headers(init.headers);
  headers.set("accept", "application/json");
  headers.set("x-api-key", apiKey);

  const isMultipart = typeof FormData !== "undefined" && init.body instanceof FormData;
  if (init.body != null && !isMultipart && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  const response = await fetch(new URL(`${baseUrl}${endpoint}`), {
    ...init,
    headers,
    signal: AbortSignal.timeout(30_000),
  });
  const responseText = await response.text();
  let responseBody: unknown = responseText;
  if (responseText) {
    try {
      responseBody = JSON.parse(responseText) as unknown;
    } catch {
      // Preserve a non-JSON API response as text for the error/result.
    }
  }

  if (!response.ok) {
    const apiError =
      responseBody && typeof responseBody === "object" && "error" in responseBody && typeof responseBody.error === "string"
        ? responseBody.error
        : typeof responseBody === "string" && responseBody
          ? responseBody
          : response.statusText;
    throw new Error(`Delvia API ${init.method ?? "GET"} ${endpoint} failed (${response.status}): ${apiError}`);
  }

  return responseBody;
}

server.registerTool(
  "get_categories",
  {
    description: "Fetch active product categories from the Delvia admin API.",
    inputSchema: {},
  },
  async () => runTool(() => apiRequest("/api/admin/categories")),
);

server.registerTool(
  "upload_image",
  {
    description: "Upload a local JPEG, PNG, WebP, GIF, or AVIF image and return its final public URL.",
    inputSchema: {
      filePath: z.string().trim().min(1).describe("Path to the local image file."),
    },
  },
  async ({ filePath }) =>
    runTool(async () => {
      const resolvedPath = path.resolve(filePath);
      const fileInfo = await stat(resolvedPath);
      if (!fileInfo.isFile()) throw new Error("filePath must point to a regular file.");
      if (fileInfo.size < 1 || fileInfo.size > maxImageSize) {
        throw new Error("Image size must be between 1 byte and 10 MB.");
      }

      const contentType = imageContentTypes[path.extname(resolvedPath).toLowerCase()];
      if (!contentType) {
        throw new Error("Only JPEG, PNG, WebP, GIF, and AVIF image files are accepted.");
      }

      const fileBytes = await readFile(resolvedPath);
      if (fileBytes.byteLength < 1 || fileBytes.byteLength > maxImageSize) {
        throw new Error("Image size must be between 1 byte and 10 MB.");
      }
      const imageBytes = new Uint8Array(fileBytes.byteLength);
      imageBytes.set(fileBytes);

      const form = new FormData();
      form.append(
        "file",
        new Blob([imageBytes], { type: contentType }),
        path.basename(resolvedPath),
      );
      return apiRequest("/api/admin/upload", { method: "POST", body: form });
    }),
);

const createProductInput = {
  faName: z.string().trim().min(1).describe("Persian product name."),
  enName: z.string().trim().min(1).describe("English product name."),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).describe("URL-safe lowercase product slug."),
  price: z.number().nonnegative(),
  compareAtPrice: z.number().nonnegative().nullable().optional(),
  stock: z.number().int().nonnegative(),
  categoryId: z.string().min(1),
  vertical: z.enum(["food", "apparel", "beauty"]),
  brandName: z.string().optional(),
  descriptionFa: z.string().optional(),
  descriptionEn: z.string().optional(),
  sku: z.string().optional(),
  originCountry: z.string().optional(),
  dietaryAttributes: z.union([z.string(), z.array(z.string())]).optional(),
  shelfLife: z.string().optional(),
  shippingRestrictions: z.string().optional(),
  perceivedValueNotes: z.string().optional(),
  targetCustomerPsychology: z.string().optional(),
  salesAngle: z.string().optional(),
  images: z.array(z.string()).optional(),
  // The API currently creates new products as DRAFT and inactive regardless.
  status: z.literal("DRAFT").optional(),
  isActive: z.literal(false).optional(),
};

server.registerTool(
  "create_product",
  {
    description: "Create a product through the Delvia admin API. The API stores new products as DRAFT and inactive.",
    inputSchema: createProductInput,
  },
  async (input) =>
    runTool(() =>
      apiRequest("/api/admin/products", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    ),
);

server.registerTool(
  "publish_product",
  {
    description: "Publish a product by ID through the Delvia admin API.",
    inputSchema: {
      id: z.string().trim().min(1).describe("Product ID to publish."),
    },
  },
  async ({ id }) =>
    runTool(() => apiRequest(`/api/admin/products/${encodeURIComponent(id)}/publish`, { method: "PATCH" })),
);

server.registerTool(
  "list_products",
  {
    description: "List products from the Delvia admin API, with optional pagination and filters.",
    inputSchema: {
      page: z.number().int().positive().optional(),
      limit: z.number().int().positive().max(100).optional(),
      q: z.string().optional(),
      categoryId: z.string().optional(),
      vertical: z.enum(["food", "apparel", "beauty"]).optional(),
      status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
    },
  },
  async ({ page, limit, q, categoryId, vertical, status }) =>
    runTool(() => {
      const query = new URLSearchParams();
      if (page !== undefined) query.set("page", String(page));
      if (limit !== undefined) query.set("limit", String(limit));
      if (q !== undefined) query.set("q", q);
      if (categoryId !== undefined) query.set("categoryId", categoryId);
      if (vertical !== undefined) query.set("vertical", vertical);
      if (status !== undefined) query.set("status", status);
      const queryString = query.toString();
      const suffix = queryString ? `?${queryString}` : "";
      return apiRequest(`/api/admin/products${suffix}`);
    }),
);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

void main().catch((error: unknown) => {
  // Keep stdout reserved for the MCP stdio protocol.
  console.error(`Delvia MCP server failed to start: ${errorMessage(error)}`);
  process.exitCode = 1;
});
