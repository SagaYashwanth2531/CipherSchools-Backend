import { Router } from 'express';
import { body } from 'express-validator';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { listProjectFiles, createFile, updateFile, deleteFile } from '../controllers/fileController.js';

const router = Router();

router.use(requireAuth);

router.get('/projects/:projectId/files', validateObjectId('projectId'), listProjectFiles);
router.post(
  '/projects/:projectId/files',
  [
    validateObjectId('projectId'),
    body('name').isString().isLength({ min: 1, max: 120 }),
    body('type').isIn(['file', 'folder'])
  ],
  createFile
);
router.put('/files/:fileId', validateObjectId('fileId'), updateFile);
router.delete('/files/:fileId', validateObjectId('fileId'), deleteFile);

export default router;
