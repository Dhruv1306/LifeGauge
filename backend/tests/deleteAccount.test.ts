import { describe, it, expect, vi, beforeEach } from "vitest";
import { Response } from "express";
import { AuthenticatedRequest } from "../src/types";

const mockTx = {
  deletedUser: {
    create: vi.fn(),
  },
  user: {
    delete: vi.fn(),
  },
};

vi.mock("../src/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
    $transaction: vi.fn(async (cb: (tx: typeof mockTx) => Promise<void>) => cb(mockTx)),
  },
}));

import { prisma } from "../src/lib/prisma";
import { deleteAccount } from "../src/controllers/authController";

function mockRes(): Response {
  const res: Partial<Response> = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res as Response;
}

describe("Delete Account Controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when request is unauthenticated", async () => {
    const req = {} as AuthenticatedRequest;
    const res = mockRes();

    await deleteAccount(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  it("returns 404 when user does not exist", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(null);
    const req = { user: { id: "user-missing", email: "x@test.com" } } as AuthenticatedRequest;
    const res = mockRes();

    await deleteAccount(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(mockTx.deletedUser.create).not.toHaveBeenCalled();
    expect(mockTx.user.delete).not.toHaveBeenCalled();
  });

  it("archives name, email, and accountCreatedAt to deleted_users and deletes user atomically", async () => {
    const createdAt = new Date("2026-10-01T10:00:00.000Z");
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({
      id: "user-123",
      name: "Dhruv",
      email: "dhruv@example.com",
      createdAt,
    } as never);

    const req = { user: { id: "user-123", email: "dhruv@example.com" } } as AuthenticatedRequest;
    const res = mockRes();

    await deleteAccount(req, res);

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(mockTx.deletedUser.create).toHaveBeenCalledWith({
      data: {
        name: "Dhruv",
        email: "dhruv@example.com",
        accountCreatedAt: createdAt,
      },
    });
    expect(mockTx.user.delete).toHaveBeenCalledWith({
      where: { id: "user-123" },
    });
    expect(res.status).toHaveBeenCalledWith(200);
  });
});
