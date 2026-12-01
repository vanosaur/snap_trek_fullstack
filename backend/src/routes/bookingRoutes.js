import express from "express";
import prisma from "../lib/prisma.js";
import { protect } from "../middlewares/authMiddleware.js";
import { fixBigInt } from "../utils/serialization.js";

const router = express.Router();

// ----------------------------
// CREATE BOOKING
// ----------------------------
router.post("/", protect, async (req, res) => {
  try {
    const { reelId, guests, bookingDate } = req.body || {};

    if (!/^\d+$/.test(String(reelId || "")) || !bookingDate) {
      return res.status(400).json({ message: "A valid reel and booking date are required" });
    }
    const parsedGuests = Number.parseInt(guests, 10);
    const parsedReelId = BigInt(reelId);
    const date = new Date(bookingDate);
    if (!Number.isInteger(parsedGuests) || parsedGuests < 1 || parsedGuests > 20 || Number.isNaN(date.getTime()) || date <= new Date()) {
      return res.status(400).json({ message: "Choose 1–20 guests and a valid future date" });
    }
    const reel = await prisma.reel.findUnique({ where: { id: parsedReelId }, select: { id: true, price: true, seats: true } });
    if (!reel) return res.status(404).json({ message: "Travel reel not found" });
    if (reel.seats != null && parsedGuests > reel.seats) return res.status(400).json({ message: "Not enough seats are available" });
    const calculatedPrice = Math.max(0, Number(reel.price || 0) * parsedGuests);

    const booking = await prisma.$transaction(async (tx) => {
      if (reel.seats != null) {
        const available = await tx.reel.updateMany({
          where: { id: parsedReelId, seats: { gte: parsedGuests } },
          data: { seats: { decrement: parsedGuests } },
        });
        if (!available.count) {
          const error = new Error("Not enough seats are available");
          error.code = "NO_SEATS";
          throw error;
        }
      }
      return tx.booking.create({
        data: {
          userId: req.user.id,
          reelId: parsedReelId,
          guests: parsedGuests,
          bookingDate: date,
          totalPrice: calculatedPrice,
          status: "CONFIRMED",
        },
      });
    });

    res.status(201).json(fixBigInt(booking));
  } catch (err) {
    if (err.code === "NO_SEATS") return res.status(409).json({ message: err.message });
    console.error("Booking creation failed:", err.message);
    res.status(500).json({ message: "Failed to create booking" });
  }
});

// ----------------------------
// GET USER BOOKINGS
// ----------------------------
router.get("/", protect, async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      include: {
        reel: true, // Include Reel details
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(fixBigInt(bookings));
  } catch (err) {
    console.error("Fetch Bookings Error:", err);
    res.status(500).json({ message: "Failed to fetch bookings" });
  }
});

// ----------------------------
// DELETE BOOKING
// ----------------------------
router.delete("/:id", protect, async (req, res) => {
  try {
    const bookingId = parseInt(req.params.id);
    const userId = req.user.id;

    // Find the booking
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    // Check if booking exists
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Check ownership
    if (booking.userId !== userId) {
      return res.status(403).json({ message: "Not authorized to delete this booking" });
    }

    // Delete the booking
    await prisma.booking.delete({
      where: { id: bookingId },
    });

    res.json({ message: "Booking deleted successfully" });
  } catch (err) {
    console.error("Delete Booking Error:", err);
    res.status(500).json({ message: "Failed to delete booking", error: err.message });
  }
});

export default router;
