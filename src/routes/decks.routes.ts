import { Router } from 'express';
import { z } from 'zod';
import prisma from '../config/database.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

const createDeckSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
});

const updateDeckSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional(),
});

// Get all decks for user
router.get('/', async (req: AuthRequest, res) => {
  try {
    const decks = await prisma.deck.findMany({
      where: { userId: req.user!.userId },
      include: {
        _count: {
          select: { cards: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(decks);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single deck
router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const deck = await prisma.deck.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.userId,
      },
      include: {
        _count: {
          select: { cards: true },
        },
      },
    });

    if (!deck) {
      return res.status(404).json({ error: 'Deck not found' });
    }

    res.json(deck);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create deck
router.post('/', async (req: AuthRequest, res) => {
  try {
    const data = createDeckSchema.parse(req.body);

    const deck = await prisma.deck.create({
      data: {
        ...data,
        userId: req.user!.userId,
      },
    });

    res.status(201).json(deck);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update deck
router.patch('/:id', async (req: AuthRequest, res) => {
  try {
    const data = updateDeckSchema.parse(req.body);

    const deck = await prisma.deck.updateMany({
      where: {
        id: req.params.id,
        userId: req.user!.userId,
      },
      data,
    });

    if (deck.count === 0) {
      return res.status(404).json({ error: 'Deck not found' });
    }

    const updated = await prisma.deck.findUnique({
      where: { id: req.params.id },
    });

    res.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete deck
router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const result = await prisma.deck.deleteMany({
      where: {
        id: req.params.id,
        userId: req.user!.userId,
      },
    });

    if (result.count === 0) {
      return res.status(404).json({ error: 'Deck not found' });
    }

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
