import { Router } from 'express';
import { z } from 'zod';
import prisma from '../config/database.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';
import { calculateSM2 } from '../algorithms/sm2.js';

const router = Router();
router.use(authMiddleware);

const answerSchema = z.object({
  cardId: z.string().uuid(),
  quality: z.number().int().min(0).max(5),
});

// Get due cards for a deck
router.get('/deck/:deckId/due', async (req: AuthRequest, res) => {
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

    const dueCards = await prisma.card.findMany({
      where: {
        deckId: req.params.deckId,
        dueDate: {
          lte: new Date(),
        },
      },
      orderBy: { dueDate: 'asc' },
      take: 1, // Get one card at a time
    });

    if (dueCards.length === 0) {
      return res.json({ card: null, message: 'No cards due for review' });
    }

    res.json({ card: dueCards[0] });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all due cards for user (across all decks)
router.get('/due', async (req: AuthRequest, res) => {
  try {
    const userDecks = await prisma.deck.findMany({
      where: { userId: req.user!.userId },
      select: { id: true },
    });

    const deckIds = userDecks.map((d) => d.id);

    const dueCards = await prisma.card.findMany({
      where: {
        deckId: { in: deckIds },
        dueDate: {
          lte: new Date(),
        },
      },
      include: { deck: true },
      orderBy: { dueDate: 'asc' },
    });

    res.json({
      count: dueCards.length,
      cards: dueCards,
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Submit answer and update card schedule
router.post('/answer', async (req: AuthRequest, res) => {
  try {
    const { cardId, quality } = answerSchema.parse(req.body);

    // Get card and verify ownership
    const card = await prisma.card.findFirst({
      where: { id: cardId },
      include: { deck: true },
    });

    if (!card || card.deck.userId !== req.user!.userId) {
      return res.status(404).json({ error: 'Card not found' });
    }

    // Calculate new schedule using SM-2
    const result = calculateSM2({
      quality,
      easeFactor: card.easeFactor,
      interval: card.interval,
      repetitions: card.repetitions,
    });

    // Update card with new schedule
    const updatedCard = await prisma.card.update({
      where: { id: cardId },
      data: {
        easeFactor: result.easeFactor,
        interval: result.interval,
        repetitions: result.repetitions,
        dueDate: result.dueDate,
      },
    });

    // Create review record
    await prisma.review.create({
      data: {
        cardId,
        userId: req.user!.userId,
        quality,
      },
    });

    res.json({
      card: updatedCard,
      nextReview: result.dueDate,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get study statistics
router.get('/stats', async (req: AuthRequest, res) => {
  try {
    const userDecks = await prisma.deck.findMany({
      where: { userId: req.user!.userId },
      select: { id: true },
    });

    const deckIds = userDecks.map((d) => d.id);

    const [totalCards, dueCards, reviewsToday] = await Promise.all([
      // Total cards
      prisma.card.count({
        where: { deckId: { in: deckIds } },
      }),
      // Due cards
      prisma.card.count({
        where: {
          deckId: { in: deckIds },
          dueDate: { lte: new Date() },
        },
      }),
      // Reviews today
      prisma.review.count({
        where: {
          userId: req.user!.userId,
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
    ]);

    res.json({
      totalCards,
      dueCards,
      reviewsToday,
      totalDecks: userDecks.length,
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
