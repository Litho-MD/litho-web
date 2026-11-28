import { createOpenAPI } from "fumadocs-openapi/server";

export const openapi = createOpenAPI({
  input: ["./openapi/litho.json"],
  proxyUrl: "/api/proxy",
});
