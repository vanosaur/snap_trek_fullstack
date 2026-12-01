import prisma from "../lib/prisma.js";
import { emitToConversation } from "../lib/realtime.js";

export const getConversations = async (req, res) => {
  try {
    const conversations = await prisma.conversation.findMany({
      where: { participants: { some: { id: req.user.id } } },
      include: {
        participants: { select: { id: true, name: true, username: true, avatar: true } },
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { updatedAt: "desc" },
    });
    return res.json(conversations);
  } catch (error) {
    console.error("Conversation list failed:", error.message);
    return res.status(500).json({ message: "Could not load conversations" });
  }
};

export const createConversation = async (req, res) => {
  const receiverId = Number(req.body?.userId);
  if (!Number.isSafeInteger(receiverId) || receiverId <= 0 || receiverId === req.user.id) {
    return res.status(400).json({ message: "Choose a valid user to message" });
  }
  try {
    const recipient = await prisma.user.findUnique({ where: { id: receiverId }, select: { id: true } });
    if (!recipient) return res.status(404).json({ message: "User not found" });
    let conversation = await prisma.conversation.findFirst({
      where: {
        AND: [
          { participants: { some: { id: req.user.id } } },
          { participants: { some: { id: receiverId } } },
        ],
      },
      select: { id: true },
    });
    if (!conversation) conversation = await prisma.conversation.create({
      data: { participants: { connect: [{ id: req.user.id }, { id: receiverId }] } },
      select: { id: true },
    });
    return res.status(200).json(conversation);
  } catch (error) {
    console.error("Conversation creation failed:", error.message);
    return res.status(500).json({ message: "Could not start conversation" });
  }
};

export const getMessages = async (req, res) => {
  const conversationId = Number(req.params.conversationId);
  if (!Number.isSafeInteger(conversationId) || conversationId <= 0) return res.status(400).json({ message: "Invalid conversation" });
  try {
    const conversation = await prisma.conversation.findFirst({
      where: { id: conversationId, participants: { some: { id: req.user.id } } },
      select: { id: true },
    });
    if (!conversation) return res.status(404).json({ message: "Conversation not found" });
    const messages = await prisma.message.findMany({
      where: { conversationId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 500,
      include: { sender: { select: { id: true, name: true, avatar: true } } },
    });
    return res.json(messages.reverse());
  } catch (error) {
    console.error("Message history failed:", error.message);
    return res.status(500).json({ message: "Could not load messages" });
  }
};

export const sendMessage = async (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text || text.length > 4000) return res.status(400).json({ message: "Message must contain 1–4000 characters" });
  const senderId = req.user.id;
  let conversationId = Number(req.body?.conversationId);

  try {
    if (!Number.isSafeInteger(conversationId) || conversationId <= 0) {
      const receiverId = Number(req.body?.receiverId);
      if (!Number.isSafeInteger(receiverId) || receiverId <= 0 || receiverId === senderId) {
        return res.status(400).json({ message: "A valid recipient or conversation is required" });
      }
      const existing = await prisma.conversation.findFirst({
        where: {
          AND: [
            { participants: { some: { id: senderId } } },
            { participants: { some: { id: receiverId } } },
          ],
        },
        select: { id: true },
      });
      if (existing) conversationId = existing.id;
      else {
        const recipient = await prisma.user.findUnique({ where: { id: receiverId }, select: { id: true } });
        if (!recipient) return res.status(404).json({ message: "Recipient not found" });
        const conversation = await prisma.conversation.create({
          data: { participants: { connect: [{ id: senderId }, { id: receiverId }] } },
          select: { id: true },
        });
        conversationId = conversation.id;
      }
    }

    const member = await prisma.conversation.findFirst({
      where: { id: conversationId, participants: { some: { id: senderId } } },
      select: { id: true },
    });
    if (!member) return res.status(404).json({ message: "Conversation not found" });

    const message = await prisma.$transaction(async (tx) => {
      const created = await tx.message.create({
        data: { text, senderId, conversationId },
        include: { sender: { select: { id: true, name: true, avatar: true } } },
      });
      await tx.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });
      return created;
    });
    emitToConversation(conversationId, "message:new", message);
    return res.status(201).json(message);
  } catch (error) {
    console.error("Message send failed:", error.message);
    return res.status(500).json({ message: "Could not send message" });
  }
};
