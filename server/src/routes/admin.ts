import { Router } from 'express';
import { Role } from '../generated/prisma/client.js';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { sanitizeUser } from '../lib/utils.js';
import { AppError, validateBody } from '../middleware/error-handler.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth, requireAdmin);

const updateRoleSchema = z.object({
  role: z.nativeEnum(Role),
});

router.get('/users', async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });

    res.json({ users: users.map(sanitizeUser) });
  } catch (error) {
    next(error);
  }
});

router.patch('/users/:id/role', validateBody(updateRoleSchema), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError(400, 'Invalid user id');
    }

    const user = await prisma.user.update({
      where: { id },
      data: { role: req.body.role },
    });

    res.json({ user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
});

router.get('/posts', async (_req, res, next) => {
  try {
    const posts = await prisma.post.findMany({
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ posts });
  } catch (error) {
    next(error);
  }
});

router.get('/events', async (_req, res, next) => {
  try {
    const events = await prisma.event.findMany({
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
      },
      orderBy: { startsAt: 'asc' },
    });

    res.json({ events });
  } catch (error) {
    next(error);
  }
});

export default router;
