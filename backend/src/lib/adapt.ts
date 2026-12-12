import type { Request as ExpressRequest, Response as ExpressResponse } from "express";

/**
 * Handlers in src/routes use the standard Web `Request` / `Response` API
 * (same shape as the original Next.js route handlers). This adapter lets
 * Express call them without changing their logic.
 */
export type WebHandler = (request: Request) => Promise<Response> | Response;

export function adapt(handler: WebHandler) {
  return async (req: ExpressRequest, res: ExpressResponse) => {
    try {
      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers)) {
        if (value === undefined) continue;
        headers.set(key, Array.isArray(value) ? value.join(", ") : value);
      }
      // body is re-sent as a Buffer, so let fetch compute the length itself
      headers.delete("content-length");
      headers.delete("transfer-encoding");

      const hasBody =
        req.method !== "GET" &&
        req.method !== "HEAD" &&
        Buffer.isBuffer(req.body) &&
        req.body.length > 0;

      const webRequest = new Request(
        `${req.protocol}://${req.get("host")}${req.originalUrl}`,
        {
          method: req.method,
          headers,
          body: hasBody ? new Uint8Array(req.body as Buffer) : undefined,
        }
      );

      const webResponse = await handler(webRequest);

      res.status(webResponse.status);
      webResponse.headers.forEach((value, key) => res.setHeader(key, value));
      res.send(Buffer.from(await webResponse.arrayBuffer()));
    } catch (error) {
      console.error("Unhandled route error:", error);
      res.status(500).json({ success: false, message: "Internal server error." });
    }
  };
}
