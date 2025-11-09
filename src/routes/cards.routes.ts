import { Router } from 'express';
import { z } from 'zod';
import prisma from '../config/database.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';

const router = Router();
router.use(authMiddleware);

const createCardSchema = z.object({
  front: z.string().min(1),
  back: z.string().min(1),
  deckId: z.string().uuid(),
});

const updateCardSchema = z.object({
  front: z.string().min(1).optional(),
  back: z.string().min(1).optional(),
});

// Get all cards in a deck
router.get('/deck/:deckId', async (req: AuthRequest, res) => {
  try {
    // Verify deck ownership
    const deck = await prisma.deck.findFirst({
      where: {
        id: req.params.deckId,
        userId: req.user!.userId,
      },
    });

    if (!deck) {
      return res.status(404).json({ error: 'Deck not found' });
    }

    const cards = await prisma.card.findMany({
      where: { deckId: req.params.deckId },
      orderBy: { createdAt: 'desc' },
    });

    res.json(cards);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single card
router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const card = await prisma.card.findFirst({
      where: { id: req.params.id },
      include: { deck: true },
    });

    if (!card || card.deck.userId !== req.user!.userId) {
      return res.status(404).json({ error: 'Card not found' });
    }

    res.json(card);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create card
router.post('/', async (req: AuthRequest, res) => {
  try {
    const data = createCardSchema.parse(req.body);

    // Verify deck ownership
    const deck = await prisma.deck.findFirst({
      where: {
        id: data.deckId,
        userId: req.user!.userId,
      },
    });

    if (!deck) {
      return res.status(404).json({ error: 'Deck not found' });
    }

    const card = await prisma.card.create({
      data: {
        front: data.front,
        back: data.back,
        deckId: data.deckId,
      },
    });

    res.status(201).json(card);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update card
router.patch('/:id', async (req: AuthRequest, res) => {
  try {
    const data = updateCardSchema.parse(req.body);

    // Verify ownership
    const card = await prisma.card.findFirst({
      where: { id: req.params.id },
      include: { deck: true },
    });

    if (!card || card.deck.userId !== req.user!.userId) {
      return res.status(404).json({ error: 'Card not found' });
    }

    const updated = await prisma.card.update({
      where: { id: req.params.id },
      data,
    });

    res.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete card
router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    // Verify ownership
    const card = await prisma.card.findFirst({
      where: { id: req.params.id },
      include: { deck: true },
    });

    if (!card || card.deck.userId !== req.user!.userId) {
      return res.status(404).json({ error: 'Card not found' });
    }

    await prisma.card.delete({
      where: { id: req.params.id },
    });

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
