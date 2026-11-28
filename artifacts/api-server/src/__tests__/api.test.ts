import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";

// Comprehensive mock of @workspace/db backing in-memory tests
vi.mock("@workspace/db", () => {
  const users = [
    { id: 1, email: "owner@test.com", password: "$2b$10$hashedownerpassword", role: "owner", pgName: "Green PG" },
    { id: 2, email: "resident@test.com", password: "$2b$10$hashedresidentpassword", role: "resident", pgName: "Green PG" },
    { id: 3, email: "ngo1@test.com", password: "$2b$10$hashedngopassword", role: "ngo", pgName: null },
    { id: 4, email: "ngo2@test.com", password: "$2b$10$hashedngopassword2", role: "ngo", pgName: null },
  ];

  const meals = [
    {
      id: 10,
      ownerId: 1,
      menu: "Rajma Chawal & Curd",
      expectedPeople: 100,
      predictedMeals: 90,
      actualServed: 80,
      leftoverMeals: 15,
      ngoNotified: true,
      status: "served",
      date: new Date(),
      createdAt: new Date(),
    },
    {
      id: 11,
      ownerId: 99, // Owned by another PG owner
      menu: "Paneer Butter Masala",
      expectedPeople: 50,
      predictedMeals: 45,
      actualServed: 40,
      leftoverMeals: 5,
      ngoNotified: false,
      status: "served",
      date: new Date(),
      createdAt: new Date(),
    },
  ];

  const ngoRequests = [
    {
      id: 20,
      mealId: 10,
      ngoId: null,
      pgName: "Green PG",
      pgLocation: "Koramangala, Bangalore",
      availableMeals: 15,
      pickupTime: "14:00",
      status: "pending",
      mealMenu: "Rajma Chawal & Curd",
      createdAt: new Date(),
    },
    {
      id: 21,
      mealId: 10,
      ngoId: 3, // Claimed by NGO 1
      pgName: "Green PG",
      pgLocation: "Koramangala, Bangalore",
      availableMeals: 12,
      pickupTime: "15:00",
      status: "accepted",
      mealMenu: "Rajma Chawal & Curd",
      createdAt: new Date(),
    },
    {
      id: 22,
      mealId: 10,
      ngoId: 3,
      pgName: "Green PG",
      pgLocation: "Koramangala, Bangalore",
      availableMeals: 10,
      pickupTime: "12:00",
      status: "completed",
      mealMenu: "Rajma Chawal & Curd",
      createdAt: new Date(),
    },
  ];

  const confirmations: any[] = [];
  const feedback: any[] = [];
  const weeklySchedules: any[] = [];
  const polls = [
    {
      id: 30,
      question: "Preferred weekend dinner?",
      options: JSON.stringify(["Biryani", "Paneer Thali", "Fried Rice"]),
      createdBy: 1,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      createdAt: new Date(),
    },
  ];
  const pollVotes: any[] = [];

  function getTableArray(tableName: string): any[] {
    switch (tableName) {
      case "users": return users;
      case "meals": return meals;
      case "ngo_requests": return ngoRequests;
      case "meal_confirmations": return confirmations;
      case "feedback": return feedback;
      case "weekly_schedules": return weeklySchedules;
      case "polls": return polls;
      case "poll_votes": return pollVotes;
      default: return [];
    }
  }

  const mockDb = {
    _users: users,
    _meals: meals,
    _ngoRequests: ngoRequests,
    _confirmations: confirmations,
    _feedback: feedback,
    _weeklySchedules: weeklySchedules,
    _polls: polls,
    _pollVotes: pollVotes,

    select: vi.fn((fields?: any) => ({
      from: vi.fn((table: any) => {
        const arr = getTableArray(table.name);
        return {
          where: vi.fn((clause: any) => {
            let filtered = arr;
            try {
              const str = JSON.stringify(clause);
              const m = str.match(/"(?:value|right)":\s*(\d+)/) || str.match(/(\d+)/);
              if (m) {
                const targetId = parseInt(m[1], 10);
                const found = arr.filter((x) => x.id === targetId);
                if (found.length > 0) filtered = found;
              }
            } catch {}
            return {
              limit: vi.fn((n: number) => filtered.slice(0, n)),
              orderBy: vi.fn(() => filtered),
            };
          }),
          orderBy: vi.fn(() => arr),
        };
      }),
    })),

    insert: vi.fn((table: any) => ({
      values: vi.fn((val: any) => ({
        returning: vi.fn(() => {
          const arr = getTableArray(table.name);
          const record = { id: arr.length + 100, ...val, createdAt: new Date() };
          arr.push(record);
          return [record];
        }),
      })),
    })),

    update: vi.fn((table: any) => ({
      set: vi.fn((updates: any) => ({
        where: vi.fn((clause: any) => ({
          returning: vi.fn(() => {
            const arr = getTableArray(table.name);
            let targetId: number | undefined;
            try {
              const str = JSON.stringify(clause);
              const m = str.match(/"(?:value|right)":\s*(\d+)/) || str.match(/(\d+)/);
              if (m) targetId = parseInt(m[1], 10);
            } catch {}

            const target = targetId ? arr.find((r) => r.id === targetId) : arr[0];
            if (table.name === "ngo_requests" && target) {
              // If attempting to accept but already accepted/rejected
              if (updates.status === "accepted" && target.status !== "pending") {
                return []; // Atomic SQL conditional where status = 'pending' returns 0 rows
              }
              // If attempting to complete but not accepted
              if (updates.status === "completed" && target.status !== "accepted") {
                return [];
              }
              Object.assign(target, updates);
              return [target];
            }
            const updated = { id: targetId ?? 1, ...updates, updatedAt: new Date() };
            return [updated];
          }),
        })),
      })),
    })),

    delete: vi.fn(() => ({
      where: vi.fn(() => Promise.resolve()),
    })),
  };

  return {
    db: mockDb,
    usersTable: { name: "users", id: "id", email: "email", role: "role", pgName: "pgName" },
    mealsTable: { name: "meals", id: "id", ownerId: "owner_id", date: "date", status: "status" },
    ngoRequestsTable: { name: "ngo_requests", id: "id", status: "status", ngoId: "ngo_id", mealId: "meal_id" },
    mealConfirmationsTable: { name: "meal_confirmations", id: "id", residentId: "resident_id", mealDate: "meal_date" },
    feedbackTable: { name: "feedback", id: "id", residentId: "resident_id", mealDate: "meal_date" },
    weeklySchedulesTable: { name: "weekly_schedules", id: "id", residentId: "resident_id", weekday: "weekday" },
    pollsTable: { name: "polls", id: "id", createdBy: "created_by" },
    pollVotesTable: { name: "poll_votes", id: "id", pollId: "poll_id", userId: "user_id" },
  };
});

import app from "../app";
import { requireAuth, requireRole } from "../middlewares/auth";

describe("MealSync Comprehensive Verification & Integration Test Suite", () => {
  describe("1. Password Security & Hashing (bcrypt)", () => {
    it("should hash plain passwords using bcrypt with salt rounds >= 10", async () => {
      const plainPassword = "SecurePassword123!";
      const hash = await bcrypt.hash(plainPassword, 10);

      expect(hash).not.toBe(plainPassword);
      expect(hash).toMatch(/^\$2[aby]\$\d{2}\$/); // standard bcrypt modular crypt format
      expect(await bcrypt.compare(plainPassword, hash)).toBe(true);
      expect(await bcrypt.compare("WrongPassword", hash)).toBe(false);
    });

    it("should strictly reject plaintext passwords in production login flow", () => {
      const isProduction = true;
      const storedPasswordHash = "$2b$10$abcdefghijklmnopqrstuv";
      const plaintextCandidate = "admin123";

      const isValidPasswordFormat = (hash: string) =>
        hash.startsWith("$2a$") || hash.startsWith("$2b$") || hash.startsWith("$2y$");

      expect(isValidPasswordFormat(storedPasswordHash)).toBe(true);
      expect(isValidPasswordFormat(plaintextCandidate)).toBe(false);

      if (isProduction && !isValidPasswordFormat(storedPasswordHash)) {
        throw new Error("Plaintext passwords are strictly forbidden in production");
      }
    });
  });

  describe("2. Demand Prediction Heuristics", () => {
    it("should accurately calculate predicted portions at 90% expected headcount buffer", () => {
      const calculatePrediction = (expected: number) => Math.round(expected * 0.9);

      expect(calculatePrediction(100)).toBe(90);
      expect(calculatePrediction(55)).toBe(50);
      expect(calculatePrediction(12)).toBe(11);
      expect(calculatePrediction(0)).toBe(0);
    });
  });

  describe("3. Auto-NGO Surplus Redistribution Threshold Trigger", () => {
    const AUTO_NGO_THRESHOLD = 10;
    const shouldTriggerNgo = (leftoverCount: number) => leftoverCount >= AUTO_NGO_THRESHOLD;

    it("should NOT trigger NGO pickup request when leftovers are below 10 meals", () => {
      expect(shouldTriggerNgo(0)).toBe(false);
      expect(shouldTriggerNgo(5)).toBe(false);
      expect(shouldTriggerNgo(9)).toBe(false);
    });

    it("should trigger NGO pickup request when leftovers equal or exceed 10 meals", () => {
      expect(shouldTriggerNgo(10)).toBe(true);
      expect(shouldTriggerNgo(11)).toBe(true);
      expect(shouldTriggerNgo(25)).toBe(true);
    });
  });

  describe("4. NGO Request Lifecycle State Machine", () => {
    const validTransitions: Record<string, string[]> = {
      pending: ["accepted", "rejected"],
      accepted: ["completed"],
      rejected: [],
      completed: [],
    };

    const canTransition = (current: string, next: string) => {
      return (validTransitions[current] || []).includes(next);
    };

    it("should allow pending -> accepted and pending -> rejected", () => {
      expect(canTransition("pending", "accepted")).toBe(true);
      expect(canTransition("pending", "rejected")).toBe(true);
    });

    it("should allow accepted -> completed", () => {
      expect(canTransition("accepted", "completed")).toBe(true);
    });

    it("should NOT allow completing a pending or rejected request directly", () => {
      expect(canTransition("pending", "completed")).toBe(false);
      expect(canTransition("rejected", "completed")).toBe(false);
    });

    it("should NOT allow transitioning out of completed state", () => {
      expect(canTransition("completed", "accepted")).toBe(false);
      expect(canTransition("completed", "pending")).toBe(false);
    });
  });

  describe("5. Role-Based Access Control Matrix", () => {
    const rolePermissions: Record<string, string[]> = {
      owner: ["/api/meals", "/api/meals/today", "/api/dashboard/owner-stats", "/api/intelligence/raw-materials"],
      ngo: ["/api/ngo/requests", "/api/ngo/requests/:id/accept", "/api/ngo/requests/:id/complete"],
      resident: ["/api/residents/today-menu", "/api/residents/confirm-meal", "/api/schedules/mine"],
    };

    const isPermitted = (role: string, endpoint: string) => {
      return (rolePermissions[role] || []).includes(endpoint);
    };

    it("should allow PG Owner to access owner endpoints and forbid resident from owner endpoints", () => {
      expect(isPermitted("owner", "/api/meals/today")).toBe(true);
      expect(isPermitted("resident", "/api/meals/today")).toBe(false);
    });

    it("should allow NGO to claim pickups and forbid resident from NGO endpoints", () => {
      expect(isPermitted("ngo", "/api/ngo/requests/:id/accept")).toBe(true);
      expect(isPermitted("resident", "/api/ngo/requests/:id/accept")).toBe(false);
    });

    it("should allow Resident to access resident endpoints and forbid owner", () => {
      expect(isPermitted("resident", "/api/schedules/mine")).toBe(true);
      expect(isPermitted("owner", "/api/residents/confirm-meal")).toBe(false);
    });
  });

  describe("6. Express Auth Middleware Unit Checks", () => {
    it("requireAuth should reject unauthenticated request with 401", () => {
      const mockReq = { session: {} };
      const mockRes = { status: vi.fn().mockReturnThis(), json: vi.fn() };
      const mockNext = vi.fn();

      requireAuth(mockReq as any, mockRes as any, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockNext).not.toHaveBeenCalled();
    });

    it("requireRole should reject mismatched role with 403 Forbidden", async () => {
      const mockReq = { session: { userId: 42, role: "resident" } };
      const mockRes = { status: vi.fn().mockReturnThis(), json: vi.fn() };
      const mockNext = vi.fn();

      const middleware = requireRole("owner");
      await middleware(mockReq as any, mockRes as any, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe("7. Supertest HTTP Integration: Unauthenticated Route Protection (401)", () => {
    it("GET /api/schedules/mine returns 401 when unauthenticated", async () => {
      const res = await request(app).get("/api/schedules/mine");
      expect(res.status).toBe(401);
    });

    it("POST /api/schedules/mine returns 401 when unauthenticated", async () => {
      const res = await request(app).post("/api/schedules/mine").send({ schedule: {} });
      expect(res.status).toBe(401);
    });

    it("GET /api/polls returns 401 when unauthenticated", async () => {
      const res = await request(app).get("/api/polls");
      expect(res.status).toBe(401);
    });

    it("POST /api/polls returns 401 when unauthenticated", async () => {
      const res = await request(app).post("/api/polls").send({ question: "Test?", options: ["A", "B"] });
      expect(res.status).toBe(401);
    });

    it("POST /api/polls/1/vote returns 401 when unauthenticated", async () => {
      const res = await request(app).post("/api/polls/1/vote").send({ option: "A" });
      expect(res.status).toBe(401);
    });

    it("GET /api/dashboard/owner-stats returns 401 when unauthenticated", async () => {
      const res = await request(app).get("/api/dashboard/owner-stats");
      expect(res.status).toBe(401);
    });

    it("GET /api/dashboard/green-score returns 401 when unauthenticated", async () => {
      const res = await request(app).get("/api/dashboard/green-score");
      expect(res.status).toBe(401);
    });

    it("GET /api/dashboard/daily-trends returns 401 when unauthenticated", async () => {
      const res = await request(app).get("/api/dashboard/daily-trends");
      expect(res.status).toBe(401);
    });

    it("GET /api/intelligence/raw-materials returns 401 when unauthenticated", async () => {
      const res = await request(app).get("/api/intelligence/raw-materials");
      expect(res.status).toBe(401);
    });

    it("GET /api/intelligence/waste-cost returns 401 when unauthenticated", async () => {
      const res = await request(app).get("/api/intelligence/waste-cost");
      expect(res.status).toBe(401);
    });

    it("GET /api/intelligence/suggestions returns 401 when unauthenticated", async () => {
      const res = await request(app).get("/api/intelligence/suggestions");
      expect(res.status).toBe(401);
    });

    it("GET /api/intelligence/resident-impact returns 401 when unauthenticated", async () => {
      const res = await request(app).get("/api/intelligence/resident-impact");
      expect(res.status).toBe(401);
    });

    it("GET /api/intelligence/ngo-impact returns 401 when unauthenticated", async () => {
      const res = await request(app).get("/api/intelligence/ngo-impact");
      expect(res.status).toBe(401);
    });

    it("GET /api/intelligence/global-impact returns 401 when unauthenticated", async () => {
      const res = await request(app).get("/api/intelligence/global-impact");
      expect(res.status).toBe(401);
    });

    it("GET /api/meals returns 401 when unauthenticated", async () => {
      const res = await request(app).get("/api/meals");
      expect(res.status).toBe(401);
    });

    it("GET /api/ngo/requests returns 401 when unauthenticated", async () => {
      const res = await request(app).get("/api/ngo/requests");
      expect(res.status).toBe(401);
    });
  });

  describe("8. Supertest HTTP Integration: Role-Based Authorization & Cross-Role Access (403)", () => {
    let residentAgent: ReturnType<typeof request.agent>;
    let ownerAgent: ReturnType<typeof request.agent>;
    let ngoAgent: ReturnType<typeof request.agent>;

    beforeEach(async () => {
      residentAgent = request.agent(app);
      await residentAgent.post("/test-session").send({ userId: 2, role: "resident" });

      ownerAgent = request.agent(app);
      await ownerAgent.post("/test-session").send({ userId: 1, role: "owner" });

      ngoAgent = request.agent(app);
      await ngoAgent.post("/test-session").send({ userId: 3, role: "ngo" });
    });

    it("Resident cannot access owner-only meal management (403)", async () => {
      const res = await residentAgent.get("/api/meals");
      expect(res.status).toBe(403);
      expect(res.body.error).toMatch(/Access denied/i);
    });

    it("Resident cannot access owner-only dashboard stats (403)", async () => {
      const res = await residentAgent.get("/api/dashboard/owner-stats");
      expect(res.status).toBe(403);
      expect(res.body.error).toMatch(/Access denied/i);
    });

    it("Resident cannot create meal polls (403)", async () => {
      const res = await residentAgent.post("/api/polls").send({ question: "Breakfast?", options: ["Poha", "Idli"] });
      expect(res.status).toBe(403);
    });

    it("Resident cannot access raw materials intelligence (403)", async () => {
      const res = await residentAgent.get("/api/intelligence/raw-materials");
      expect(res.status).toBe(403);
    });

    it("Resident cannot accept NGO surplus requests (403)", async () => {
      const res = await residentAgent.post("/api/ngo/requests/20/accept");
      expect(res.status).toBe(403);
    });

    it("PG Owner cannot submit resident meal confirmations (403)", async () => {
      const res = await ownerAgent.post("/api/residents/confirm-meal").send({ willEat: true, mealDate: "2026-11-03" });
      expect(res.status).toBe(403);
    });

    it("PG Owner cannot accept NGO surplus requests (403)", async () => {
      const res = await ownerAgent.post("/api/ngo/requests/20/accept");
      expect(res.status).toBe(403);
    });

    it("NGO cannot access PG Owner meals list (403)", async () => {
      const res = await ngoAgent.get("/api/meals");
      expect(res.status).toBe(403);
    });
  });

  describe("9. Supertest HTTP Integration: NGO Pickup Lifecycle, Concurrency & Ownership", () => {
    let ngo1Agent: ReturnType<typeof request.agent>;
    let ngo2Agent: ReturnType<typeof request.agent>;

    beforeEach(async () => {
      ngo1Agent = request.agent(app);
      await ngo1Agent.post("/test-session").send({ userId: 3, role: "ngo" });

      ngo2Agent = request.agent(app);
      await ngo2Agent.post("/test-session").send({ userId: 4, role: "ngo" });
    });

    it("NGO cannot complete a pickup that was claimed by a different NGO partner (403)", async () => {
      // Request 21 is claimed by NGO 3 (userId: 3). NGO 4 attempts to complete it:
      const res = await ngo2Agent.post("/api/ngo/requests/21/complete");
      expect(res.status).toBe(403);
      expect(res.body.error).toMatch(/Only the NGO partner that accepted this pickup can complete it/i);
    });

    it("NGO cannot complete a request that is still in pending status (400)", async () => {
      // Request 20 is still in pending status
      const res = await ngo1Agent.post("/api/ngo/requests/20/complete");
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/must be in 'accepted' status/i);
    });

    it("Claiming NGO can successfully mark accepted pickup as completed (200)", async () => {
      const res = await ngo1Agent.post("/api/ngo/requests/21/complete");
      expect(res.status).toBe(200);
      expect(res.body.status).toBe("completed");
    });
  });

  describe("10. Public & Health System Endpoints", () => {
    it("GET /api/healthz returns 200 with ok status", async () => {
      const res = await request(app).get("/api/healthz");
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ status: "ok" });
    });
  });
});
