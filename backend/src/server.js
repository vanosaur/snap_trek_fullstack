import dotenv from "dotenv";
import { createServer } from "node:http";
dotenv.config();

const [{ default: app, allowedOrigins }, { default: prisma }, { Server }, { default: jwt }, auth] = await Promise.all([
  import("./app.js"),
  import("./lib/prisma.js"),
  import("socket.io"),
  import("jsonwebtoken"),
  import("./middlewares/authMiddleware.js"),
]);
const { setRealtimeServer, emitToConversation } = await import("./lib/realtime.js");

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});
setRealtimeServer(io);

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must contain at least 32 characters");
}

io.use((socket, next) => {
  try {
    if (!process.env.JWT_SECRET) throw new Error("Authentication is not configured");
    const origin = socket.handshake.headers.origin;
    if (origin && !allowedOrigins.includes(origin)) throw new Error("Origin not allowed");
    const token = auth.getTokenFromRequest({ headers: socket.request.headers });
    if (!token) throw new Error("Authentication required");
    const user = jwt.verify(token, process.env.JWT_SECRET);
    if (!Number.isInteger(user.id)) throw new Error("Invalid session");
    socket.data.userId = user.id;
    next();
  } catch {
    next(new Error("Unauthorized"));
  }
});

io.on("connection", (socket) => {
  const userId = socket.data.userId;

  socket.on("conversation:join", async (conversationId, acknowledge = () => {}) => {
    if (typeof acknowledge !== "function") acknowledge = () => {};
    const id = Number(conversationId);
    if (!Number.isSafeInteger(id) || id <= 0) return acknowledge({ error: "Invalid conversation" });
    try {
      const membership = await prisma.conversation.findFirst({
        where: { id, participants: { some: { id: userId } } },
        select: { id: true },
      });
      if (!membership) return acknowledge({ error: "Conversation not found" });
      socket.join(`conversation:${id}`);
      return acknowledge({ ok: true });
    } catch {
      return acknowledge({ error: "Could not join conversation" });
    }
  });

  socket.on("message:send", async (payload, acknowledge = () => {}) => {
    if (typeof acknowledge !== "function") acknowledge = () => {};
    const conversationId = Number(payload?.conversationId);
    const text = typeof payload?.text === "string" ? payload.text.trim() : "";
    if (!Number.isSafeInteger(conversationId) || conversationId <= 0 || !text || text.length > 4000) {
      return acknowledge({ error: "A conversation and message of 1–4000 characters are required" });
    }
    try {
      const member = await prisma.conversation.findFirst({
        where: { id: conversationId, participants: { some: { id: userId } } },
        select: { id: true },
      });
      if (!member) return acknowledge({ error: "Conversation not found" });
      const message = await prisma.$transaction(async (tx) => {
        const created = await tx.message.create({
          data: { text, senderId: userId, conversationId },
          include: { sender: { select: { id: true, name: true, avatar: true } } },
        });
        await tx.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });
        return created;
      });
      emitToConversation(conversationId, "message:new", message);
      return acknowledge({ ok: true, message });
    } catch (error) {
      console.error("Socket message failed:", error.message);
      return acknowledge({ error: "Message could not be sent" });
    }
  });
});

const port = Number(process.env.PORT || 8080);
try {
  await prisma.$connect();
  await new Promise((resolve, reject) => {
    httpServer.once("error", reject);
    httpServer.listen(port, resolve);
  });
  console.log(`SnapTrek API and Socket.IO listening on port ${port}`);
} catch (error) {
  console.error("SnapTrek startup failed:", error.message);
  process.exitCode = 1;
  await prisma.$disconnect();
}

async function shutdown() {
  await new Promise((resolve) => io.close(resolve));
  await prisma.$disconnect();
  process.exit(0);
}
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
