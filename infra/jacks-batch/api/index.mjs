import { createApp } from "./app.mjs";
import { createAwsStore } from "./store-aws.mjs";

const app = createApp({
  store: createAwsStore({ table: process.env.TABLE, bucket: process.env.BUCKET }),
  settings: {
    password: process.env.SITE_PASSWORD,
    secret: process.env.TOKEN_SECRET,
  },
});

// CORS headers are added by the Function URL configuration.
export async function handler(event) {
  let body = {};
  if (event.body) {
    try {
      body = JSON.parse(event.isBase64Encoded ? Buffer.from(event.body, "base64").toString() : event.body);
    } catch {
      return { statusCode: 400, body: JSON.stringify({ error: "bad-json" }) };
    }
  }
  const res = await app({
    method: event.requestContext.http.method,
    path: event.rawPath,
    ip: event.requestContext.http.sourceIp,
    token: (event.headers.authorization ?? "").replace(/^Bearer /, ""),
    query: event.queryStringParameters ?? {},
    body,
  });
  if (res.jpeg) {
    return {
      statusCode: 200,
      headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=86400" },
      isBase64Encoded: true,
      body: res.jpeg.toString("base64"),
    };
  }
  return {
    statusCode: res.status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
    body: JSON.stringify(res.json),
  };
}
