export const dynamic = 'force-dynamic';
export async function GET() {
  return Response.json({ uri: process.env.MONGODB_URI || "Not set" });
}
