import { Router } from 'express';
import { body } from 'express-validator';
import { register, login, me } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.post(
  '/register',
  [
    body('username').isString().isLength({ min: 3, max: 30 }),
    body('email').isEmail(),
    body('password').isLength({ min: 8 })
  ],
  register
);

router.post(
  '/login',
  [
    body('emailOrUsername').isString().notEmpty(),
    body('password').isString().notEmpty()
  ],
  login
);

router.get('/me', requireAuth, me);

export default router;
