import { openapi } from "@/lib/openapi";

export const { GET, POST, PUT, DELETE, PATCH, HEAD } = openapi.createProxy();
