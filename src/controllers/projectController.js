import mongoose from 'mongoose';
import { validationResult } from 'express-validator';
import { Project } from '../models/Project.js';
import { File } from '../models/File.js';
import { buildPath } from '../utils/fileUtils.js';

async function seedDefaultTemplate(projectId) {
  // Minimal Vite-like structure
  const files = [];

  // public/index.html
  files.push({
    projectId,
    parentId: null,
    name: 'public',
    type: 'folder',
    path: 'public'
  });
  // src folder
  files.push({ projectId, parentId: null, name: 'src', type: 'folder', path: 'src' });
  // package.json
  files.push({ projectId, parentId: null, name: 'package.json', type: 'file', path: 'package.json', content: '{\n  "name": "cipherstudio-project",\n  "version": "1.0.0"\n}\n' });

  const created = await File.insertMany(files);
  const publicFolder = created.find(f => f.path === 'public');
  const srcFolder = created.find(f => f.path === 'src');

  await File.insertMany([
    {
      projectId,
      parentId: publicFolder._id,
      name: 'index.html',
      type: 'file',
      path: buildPath('public', 'index.html'),
      content: '<!doctype html>\n<html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/></head><body><div id="root"></div></body></html>'
    },
    {
      projectId,
      parentId: srcFolder._id,
      name: 'App.jsx',
      type: 'file',
      path: buildPath('src', 'App.jsx'),
      content: 'export default function App(){\n  return <h1>Hello CipherStudio</h1>\n}\n'
    },
    {
      projectId,
      parentId: srcFolder._id,
      name: 'main.jsx',
      type: 'file',
      path: buildPath('src', 'main.jsx'),
      content: "import React from 'react';\nimport { createRoot } from 'react-dom/client';\nimport App from './App.jsx';\nconst root = createRoot(document.getElementById('root'));\nroot.render(<App />);\n"
    }
  ]);
}

export async function getProjects(req, res, next) {
  try {
    const projects = await Project.find({ userId: req.user.id }).sort({ updatedAt: -1 }).lean();
    res.json({ projects });
  } catch (err) { next(err); }
}

export async function createProject(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const err = new Error('Validation failed');
      err.status = 400;
      err.errors = errors.array();
      throw err;
    }
    const { name, description = '' } = req.body;
    const project = await Project.create({ name, description, userId: req.user.id });
    await seedDefaultTemplate(project._id);
    res.status(201).json({ project });
  } catch (err) { next(err); }
}

export async function getProjectById(req, res, next) {
  try {
    const project = await Project.findOne({ _id: req.params.id, userId: req.user.id }).lean();
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json({ project });
  } catch (err) { next(err); }
}

export async function updateProject(req, res, next) {
  try {
    const { name, description } = req.body;
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: { ...(name && { name }), ...(description !== undefined && { description }) } },
      { new: true }
    ).lean();
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json({ project });
  } catch (err) { next(err); }
}

export async function deleteProject(req, res, next) {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, userId: req.user.id }).lean();
    if (!project) return res.status(404).json({ message: 'Project not found' });
    await File.deleteMany({ projectId: project._id });
    res.json({ success: true });
  } catch (err) { next(err); }
}
