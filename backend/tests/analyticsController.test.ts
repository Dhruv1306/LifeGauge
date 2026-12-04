import { describe, it, expect, vi, beforeEach } from "vitest";
import { prisma } from "../src/lib/prisma";
import { getDailyAnalytics } from "../src/controllers/analyticsController";
import { AuthenticatedRequest } from "../src/types";
import { Response } from "express";

vi.mock("../src/lib/prisma", () => ({
  prisma: {
    task: {
      findMany: vi.fn(),
    },
    timeEntry: {
      findMany: vi.fn(),
    },
    habit: {
      findMany: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
  },
}));

function mockResponse() {
  const res = {} as Response;
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe("Daily analytics habit consistency", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("excludes habits after their end date but includes them on the end date", async () => {
    const req = {
      user: { id: "user-123" },
      query: { date: "2026-10-22" },
    } as unknown as AuthenticatedRequest;
    const res = mockResponse();

    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      weightTasks: 40,
      weightFocus: 35,
      weightHabits: 25,
      dailyFocusTargetMin: 120,
    } as never);
    vi.mocked(prisma.task.findMany).mockResolvedValue([]);
    vi.mocked(prisma.timeEntry.findMany).mockResolvedValue([]);
    const activeHabits = Array.from({ length: 6 }, (_, index) => ({
      id: `active-${index}`,
      targetDays: "ALL",
      startDate: "2026-01-01",
      logs: [{ isCompleted: true }],
    }));
    const completedHabit = {
      id: "completed",
      targetDays: "ALL",
      startDate: "2026-01-01",
      endDate: "2026-10-21",
      logs: [{ isCompleted: true }],
    };
    vi.mocked(prisma.habit.findMany)
      .mockResolvedValueOnce(activeHabits as never)
      .mockResolvedValueOnce([...activeHabits, completedHabit] as never);

    await getDailyAnalytics(req, res);

    const response = vi.mocked(res.json).mock.calls[0][0];
    expect(response.metrics.habitsScheduled).toBe(6);
    expect(response.metrics.habitsCompleted).toBe(6);
    expect(prisma.habit.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId: "user-123",
          isActive: true,
          OR: [{ endDate: null }, { endDate: { gte: "2026-10-22" } }],
        },
      })
    );
    expect(prisma.habit.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          OR: [{ endDate: null }, { endDate: { gte: "2026-10-21" } }],
        }),
      })
    );
  });
});
