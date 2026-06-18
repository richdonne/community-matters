import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { slugify } from '../lib/utils.js';
import { AppError, validateBody } from '../middleware/error-handler.js';
import { requireAuth } from '../middleware/auth.js';
import { optionalAuth } from '../middleware/optional-auth.js';

const router = Router();

const createPostSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1),
  published: z.boolean().optional(),
});

const updatePostSchema = createPostSchema.partial();

router.get('/', async (_req, res, next) => {
  try {
    const posts = await prisma.post.findMany({
      where: { published: true },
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

router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError(400, 'Invalid post id');
    }

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
    });

    if (!post || (!post.published && req.user?.userId !== post.authorId && req.user?.role !== 'ADMIN')) {
      throw new AppError(404, 'Post not found');
    }

    res.json({ post });
  } catch (error) {
    next(error);
  }
});

router.post('/', requireAuth, validateBody(createPostSchema), async (req, res, next) => {
  try {
    const { title, content, published = true } = req.body;
    const baseSlug = slugify(title) || 'post';
    let slug = baseSlug;
    let suffix = 1;

    while (await prisma.post.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const post = await prisma.post.create({
      data: {
        title,
        content,
        published,
        slug,
        authorId: req.user!.userId,
      },
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
    });

    res.status(201).json({ post });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', requireAuth, validateBody(updatePostSchema), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError(400, 'Invalid post id');
    }

    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, 'Post not found');
    }

    if (existing.authorId !== req.user!.userId && req.user!.role !== 'ADMIN') {
      throw new AppError(403, 'Not allowed to edit this post');
    }

    const data: Record<string, unknown> = { ...req.body };
    if (req.body.title) {
      data.slug = slugify(req.body.title) || existing.slug;
    }

    const post = await prisma.post.update({
      where: { id },
      data,
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
    });

    res.json({ post });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new AppError(400, 'Invalid post id');
    }

    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, 'Post not found');
    }

    if (existing.authorId !== req.user!.userId && req.user!.role !== 'ADMIN') {
      throw new AppError(403, 'Not allowed to delete this post');
    }

    await prisma.post.delete({ where: { id } });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

export default router;
