import { verifyToken } from "@/server/utils/jwt";
import { connectDB } from "@/server/config/db";
import { findUserByIdHandler } from "@/server/controller/auth.controller/auth.controller";

export async function GET(req) {
  const token = req.cookies.get("token")?.value;

  if (!token) {
    return Response.json({ user: null });
  }

  try {
    const decoded = verifyToken(token);
    await connectDB();
    const user = await findUserByIdHandler(decoded.userId);
    return Response.json({ 
      user: { 
        userId: user._id.toString(), 
        role: user.role,
        name: user.name,
        email: user.email 
      } 
    });
  } catch {
    return Response.json({ user: null });
  }
}