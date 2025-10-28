import { Router } from 'express';
import { body } from 'express-validator';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { getProjects, createProject, getProjectById, updateProject, deleteProject } from '../controllers/projectController.js';

const router = Router();

router.use(requireAuth);

router.get('/', getProjects);
router.post('/', [body('name').isString().isLength({ min: 1, max: 100 })], createProject);
router.get('/:id', validateObjectId('id'), getProjectById);
router.put('/:id', validateObjectId('id'), updateProject);
router.delete('/:id', validateObjectId('id'), deleteProject);

export default router;
