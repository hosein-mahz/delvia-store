const apiKey = process.env.DELVIA_ADMIN_API_KEY;
if (!apiKey) {
  console.error("DELVIA_ADMIN_API_KEY is not set. Load it from .env before running this script.");
  process.exit(1);
}

const baseUrl = (process.env.DELVIA_ADMIN_API_BASE_URL || "http://localhost:3000").replace(/\/+$/, "");
try {
  const response = await fetch(`${baseUrl}/api/admin/categories`, {
    headers: { "x-api-key": apiKey },
    cache: "no-store",
  });
  const body = await response.text();
  if (!response.ok) {
    console.error(`GET /api/admin/categories failed (${response.status}): ${body}`);
    process.exit(1);
  }

  console.log(JSON.stringify(JSON.parse(body), null, 2));
} catch (error) {
  console.error("Unable to reach the Delvia API:", error instanceof Error ? error.message : error);
  process.exit(1);
}
