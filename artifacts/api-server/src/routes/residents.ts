import { Router } from "express";
import { db } from "@workspace/db";
import { mealConfirmationsTable, feedbackTable, mealsTable, usersTable } from "@workspace/db";
import { ConfirmMealBody, SubmitFeedbackBody } from "@workspace/api-zod";
import { desc, gte, and, eq, inArray } from "drizzle-orm";
import { requireRole } from "../middlewares/auth";

const router = Router();
const requireResident = requireRole("resident");

router.get("/residents/today-menu", requireResident, async (req, res) => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [resident] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.session.userId!))
    .limit(1);

  if (!resident || !resident.pgName) {
    return res.json([]);
  }

  const owners = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(and(eq(usersTable.role, "owner"), eq(usersTable.pgName, resident.pgName)));

  const ownerIds = owners.map((o) => o.id);
  if (ownerIds.length === 0) {
    return res.json([]);
  }

  const meals = await db
    .select()
    .from(mealsTable)
    .where(and(gte(mealsTable.date, todayStart), inArray(mealsTable.ownerId, ownerIds)))
    .orderBy(desc(mealsTable.date))
    .limit(5);

  return res.json(
    meals.map((m) => ({
      id: m.id,
      menu: m.menu,
      breakfastMenu: m.breakfastMenu ?? undefined,
      breakfastTime: m.breakfastTime ?? undefined,
      lunchMenu: m.lunchMenu ?? undefined,
      lunchTime: m.lunchTime ?? undefined,
      dinnerMenu: m.dinnerMenu ?? undefined,
      dinnerTime: m.dinnerTime ?? undefined,
      expectedPeople: m.expectedPeople,
      status: m.status,
      date: m.date instanceof Date ? m.date.toISOString() : m.date,
    })),
  );
});

router.post("/residents/confirm-meal", requireResident, async (req, res) => {
  const parse = ConfirmMealBody.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: "Invalid input" });
  const { willEat, mealDate } = parse.data;

  const residentId = req.session.userId!;

  const [confirmation] = await db
    .insert(mealConfirmationsTable)
    .values({ residentId, willEat, mealDate })
    .returning();

  return res.json({
    id: confirmation.id,
    willEat: confirmation.willEat,
    mealDate: confirmation.mealDate,
    message: willEat ? "Great! Your meal has been confirmed." : "Got it, we'll plan accordingly.",
  });
});

router.post("/residents/feedback", requireResident, async (req, res) => {
  const parse = SubmitFeedbackBody.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: "Invalid input" });
  const { rating, comment, mealDate } = parse.data;

  const residentId = req.session.userId!;

  const [fb] = await db
    .insert(feedbackTable)
    .values({ residentId, rating, comment: comment ?? null, mealDate })
    .returning();

  return res.json({
    id: fb.id,
    rating: fb.rating,
    comment: fb.comment ?? undefined,
    mealDate: fb.mealDate,
    message: "Thank you for your feedback!",
  });
});

export default router;
