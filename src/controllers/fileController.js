import mongoose from 'mongoose';
import { validationResult } from 'express-validator';
import { Project } from '../models/Project.js';
import { File } from '../models/File.js';
import { buildPath, sanitizeName } from '../utils/fileUtils.js';

async function ensureProjectOwned(projectId, userId) {
  const proj = await Project.findOne({ _id: projectId, userId }).lean();
  return !!proj;
}

export async function listProjectFiles(req, res, next) {
  try {
    const { projectId } = req.params;
    const owned = await ensureProjectOwned(projectId, req.user.id);
    if (!owned) return res.status(403).json({ message: 'Forbidden' });
    const files = await File.find({ projectId }).lean();
    res.json({ files });
  } catch (err) { next(err); }
}

export async function createFile(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const err = new Error('Validation failed');
      err.status = 400;
      err.errors = errors.array();
      throw err;
    }
    const { projectId } = req.params;
    if (!(await ensureProjectOwned(projectId, req.user.id))) return res.status(403).json({ message: 'Forbidden' });

    const { parentId = null, name, type, content = '' } = req.body;
    let parentPath = '';
    if (parentId) {
      const parent = await File.findOne({ _id: parentId, projectId }).lean();
      if (!parent || parent.type !== 'folder') return res.status(400).json({ message: 'Invalid parent' });
      parentPath = parent.path;
    }
    const path = buildPath(parentPath, name);
    const doc = await File.create({ projectId, parentId, name: sanitizeName(name), type, content, path });
    res.status(201).json({ file: doc });
  } catch (err) { next(err); }
}

export async function updateFile(req, res, next) {
  try {
    const { fileId } = req.params;
    const file = await File.findById(fileId);
    if (!file) return res.status(404).json({ message: 'File not found' });
    if (!(await ensureProjectOwned(file.projectId, req.user.id))) return res.status(403).json({ message: 'Forbidden' });

    const { name, content } = req.body;

    // Update name (and path cascade) if provided
    if (name) {
      const newName = sanitizeName(name);
      const oldPath = file.path;
      const newPath = buildPath(file.parentId ? (await File.findById(file.parentId)).path : '', newName);
      if (oldPath !== newPath) {
        // Update descendants paths
        const prefix = oldPath + '/';
        const newPrefix = newPath + '/';
        await File.updateMany(
          { projectId: file.projectId, path: { $regex: `^${prefix}` } },
          [
            {
              $set: {
                path: {
                  $concat: [ newPrefix, { $substrCP: ['$path', prefix.length, { $strLenCP: '$path' }] } ]
                }
              }
            }
          ]
        );
        file.name = newName;
        file.path = newPath;
      }
    }

    if (content !== undefined) {
      if (file.type !== 'file') return res.status(400).json({ message: 'Cannot set content on folder' });
      file.content = content;
    }

    await file.save();
    res.json({ file });
  } catch (err) { next(err); }
}

export async function deleteFile(req, res, next) {
  try {
    const { fileId } = req.params;
    const file = await File.findById(fileId);
    if (!file) return res.status(404).json({ message: 'File not found' });
    if (!(await ensureProjectOwned(file.projectId, req.user.id))) return res.status(403).json({ message: 'Forbidden' });

    if (file.type === 'folder') {
      const prefix = file.path + '/';
      await File.deleteMany({ projectId: file.projectId, path: { $regex: `^${prefix}` } });
    }
    await File.deleteOne({ _id: file._id });
    res.json({ success: true });
  } catch (err) { next(err); }
}
