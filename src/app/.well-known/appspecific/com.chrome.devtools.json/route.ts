// Chrome probes this optional endpoint for automatic local workspace discovery.
// No workspace is advertised; return no content without a noisy missing route.
export const dynamic = "force-dynamic";

export function GET() {
  return new Response(null, { status: 204 });
}
