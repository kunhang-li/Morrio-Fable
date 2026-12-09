
const express = require('express');
const router = express.Router();

const { getDb } = require('../db/database');
const auth = require('../middleware/auth');

const TOTAL_STEPS = 4;

function validProgress(currentStep, completedSteps) {
  if (!Number.isInteger(currentStep) ||
      currentStep < 0 ||
      currentStep > TOTAL_STEPS ||
      !Array.isArray(completedSteps)) {
    return false;
  }

  // Completed steps must match the sequential onboarding flow.
  return completedSteps.length === currentStep &&
    completedSteps.every((step, index) => step === index);
}

// GET: Restore previously saved onboarding progress.
router.get('/progress', auth, (req, res) => {
  const db = getDb();

  try {
    const progress = db.prepare(`
      SELECT current_step, completed_steps, updated_at
      FROM onboarding_progress
      WHERE user_id = ?
    `).get(req.userId);

    if (!progress) {
      return res.json({
        current_step: 0,
        completed_steps: []
      });
    }

    return res.json({
      current_step: progress.current_step,
      completed_steps: JSON.parse(progress.completed_steps),
      updated_at: progress.updated_at
    });
  } catch (error) {
    console.error('Failed to load onboarding progress:', error);
    return res.status(500).json({
      error: 'Failed to load progress'
    });
  } finally {
    db.close();
  }
});

// PATCH: Persist completed onboarding steps.
router.patch('/progress', auth, (req, res) => {
  const { current_step, completed_steps } = req.body || {};

  if (!validProgress(current_step, completed_steps)) {
    return res.status(400).json({
      error: 'Invalid onboarding progress'
    });
  }

  const db = getDb();

  try {
    const saveProgress = db.transaction(() => {
      const existing = db.prepare(`
        SELECT current_step
        FROM onboarding_progress
        WHERE user_id = ?
      `).get(req.userId);

      // Prevent outdated requests from moving the user backward.
      if (existing && current_step < existing.current_step) {
        return false;
      }

      db.prepare(`
        INSERT INTO onboarding_progress
          (user_id, current_step, completed_steps, updated_at)
        VALUES (?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(user_id) DO UPDATE SET
          current_step = excluded.current_step,
          completed_steps = excluded.completed_steps,
          updated_at = CURRENT_TIMESTAMP
      `).run(
        req.userId,
        current_step,
        JSON.stringify(completed_steps)
      );

      return true;
    });

    if (!saveProgress()) {
      return res.status(409).json({
        error: 'Outdated progress update'
      });
    }

    const saved = db.prepare(`
      SELECT current_step, completed_steps, updated_at
      FROM onboarding_progress
      WHERE user_id = ?
    `).get(req.userId);

    return res.json({
      current_step: saved.current_step,
      completed_steps: JSON.parse(saved.completed_steps),
      updated_at: saved.updated_at
    });
  } catch (error) {
    console.error('Failed to persist onboarding progress:', error);
    return res.status(500).json({
      error: 'Failed to save progress'
    });
  } finally {
    db.close();
  }
});

module.exports = router;
