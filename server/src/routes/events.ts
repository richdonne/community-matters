import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { AppError, validateBody } from '../middleware/error-handler.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const createEventSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1),
  startsAt: z.coerce.date(),
  location: z.string().min(1).max(255),
});

const updateEventSchema = createEventSchema.partial();

router.get('/', async (_req, res, next) => {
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

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError(400, 'Invalid event id');
    }

    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
      },
    });

    if (!event) {
      throw new AppError(404, 'Event not found');
    }

    res.json({ event });
  } catch (error) {
    next(error);
  }
});

router.post('/', requireAuth, validateBody(createEventSchema), async (req, res, next) => {
  try {
    const { title, description, startsAt, location } = req.body;

    const event = await prisma.event.create({
      data: {
        title,
        description,
        startsAt,
        location,
        createdById: req.user!.userId,
      },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
      },
    });

    res.status(201).json({ event });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', requireAuth, validateBody(updateEventSchema), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError(400, 'Invalid event id');
    }

    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, 'Event not found');
    }

    if (existing.createdById !== req.user!.userId && req.user!.role !== 'ADMIN') {
      throw new AppError(403, 'Not allowed to edit this event');
    }

    const event = await prisma.event.update({
      where: { id },
      data: req.body,
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
      },
    });

    res.json({ event });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError(400, 'Invalid event id');
    }

    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, 'Event not found');
    }

    if (existing.createdById !== req.user!.userId && req.user!.role !== 'ADMIN') {
      throw new AppError(403, 'Not allowed to delete this event');
    }

    await prisma.event.delete({ where: { id } });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

export default router;
