import { Router } from "express";
import { db } from "@workspace/db";
import { ngoRequestsTable, mealsTable } from "@workspace/db";
import { eq, or, and, inArray } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();

function formatNgoRequest(req: any) {
  return {
    id: req.id,
    pgName: req.pgName,
    pgLocation: req.pgLocation,
    availableMeals: req.availableMeals,
    pickupTime: req.pickupTime,
    status: req.status,
    createdAt: req.createdAt instanceof Date ? req.createdAt.toISOString() : req.createdAt,
    mealMenu: req.mealMenu ?? undefined,
  };
}

// 1. List pending requests - Accessible to NGO partners and PG Owners
router.get("/ngo/requests", requireRole(["ngo", "owner"]), async (_req, res) => {
  const requests = await db
    .select()
    .from(ngoRequestsTable)
    .where(eq(ngoRequestsTable.status, "pending"))
    .orderBy(ngoRequestsTable.createdAt);
  return res.json(requests.map(formatNgoRequest));
});

// 2. Accept a pickup request - Restricted to NGO partners with atomic race prevention
router.post("/ngo/requests/:id/accept", requireRole("ngo"), async (req, res) => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid request ID" });

  // Atomic conditional update ensures only one NGO claims the pickup even under concurrent requests
  const [updated] = await db
    .update(ngoRequestsTable)
    .set({ status: "accepted", ngoId: req.session.userId })
    .where(and(eq(ngoRequestsTable.id, id), eq(ngoRequestsTable.status, "pending")))
    .returning();

  if (!updated) {
    const [existing] = await db
      .select()
      .from(ngoRequestsTable)
      .where(eq(ngoRequestsTable.id, id))
      .limit(1);

    if (!existing) return res.status(404).json({ error: "Request not found" });
    return res.status(409).json({
      error: `Cannot accept request: pickup has already been claimed or is '${existing.status}'`,
    });
  }

  return res.json(formatNgoRequest(updated));
});

// 3. Reject / decline a pickup request - Restricted to NGO partners with concurrency check
router.post("/ngo/requests/:id/reject", requireRole("ngo"), async (req, res) => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid request ID" });

  // Only pending requests can be rejected/declined
  const [updated] = await db
    .update(ngoRequestsTable)
    .set({ status: "rejected" })
    .where(and(eq(ngoRequestsTable.id, id), eq(ngoRequestsTable.status, "pending")))
    .returning();

  if (!updated) {
    const [existing] = await db
      .select()
      .from(ngoRequestsTable)
      .where(eq(ngoRequestsTable.id, id))
      .limit(1);

    if (!existing) return res.status(404).json({ error: "Request not found" });
    return res.status(409).json({
      error: `Cannot reject request with status '${existing.status}' (only pending requests can be rejected)`,
    });
  }

  return res.json(formatNgoRequest(updated));
});

// 4. Mark pickup as completed - Restricted to the claiming NGO partner
router.post("/ngo/requests/:id/complete", requireRole("ngo"), async (req, res) => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid request ID" });

  const [existing] = await db
    .select()
    .from(ngoRequestsTable)
    .where(eq(ngoRequestsTable.id, id))
    .limit(1);

  if (!existing) return res.status(404).json({ error: "Request not found" });
  if (existing.status !== "accepted") {
    return res.status(400).json({
      error: `Request must be in 'accepted' status before it can be marked as completed (current: '${existing.status}')`,
    });
  }

  // Ensure only the claiming NGO can complete it
  if (existing.ngoId && existing.ngoId !== req.session.userId) {
    return res.status(403).json({ error: "Only the NGO partner that accepted this pickup can complete it" });
  }

  const [updated] = await db
    .update(ngoRequestsTable)
    .set({ status: "completed" })
    .where(and(eq(ngoRequestsTable.id, id), eq(ngoRequestsTable.status, "accepted")))
    .returning();

  return res.json(formatNgoRequest(updated));
});

// 5. Get NGO pickup history - Isolated per NGO partner or PG Owner
router.get("/ngo/history", requireRole(["ngo", "owner"]), async (req, res) => {
  const userRole = req.session.role;
  const userId = req.session.userId!;

  if (userRole === "ngo") {
    // Return history for this NGO partner: pickups they accepted or completed
    const history = await db
      .select()
      .from(ngoRequestsTable)
      .where(
        and(
          eq(ngoRequestsTable.ngoId, userId),
          or(
            eq(ngoRequestsTable.status, "accepted"),
            eq(ngoRequestsTable.status, "completed"),
          )!,
        ),
      )
      .orderBy(ngoRequestsTable.createdAt);
    return res.json(history.map(formatNgoRequest));
  }

  // If PG Owner: return only requests associated with meals created by this PG owner
  const ownerMeals = await db
    .select({ id: mealsTable.id })
    .from(mealsTable)
    .where(eq(mealsTable.ownerId, userId));

  const mealIds = ownerMeals.map((m) => m.id);
  if (mealIds.length === 0) {
    return res.json([]);
  }

  const history = await db
    .select()
    .from(ngoRequestsTable)
    .where(
      and(
        inArray(ngoRequestsTable.mealId, mealIds),
        or(
          eq(ngoRequestsTable.status, "accepted"),
          eq(ngoRequestsTable.status, "rejected"),
          eq(ngoRequestsTable.status, "completed"),
        )!,
      ),
    )
    .orderBy(ngoRequestsTable.createdAt);

  return res.json(history.map(formatNgoRequest));
});

export default router;
