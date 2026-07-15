const Task = require('../models/Task');
const { client: redisClient } = require('../config/redis');
const env = require('../config/env');

async function createTask(req, res) {
  const { title, inputText, operation } = req.body;

  const task = await Task.create({
    userId: req.userId,
    title,
    inputText,
    operation,
    status: 'pending',
    logs: [{ message: 'Task created, queued for processing' }]
  });

  await redisClient.rPush(env.taskQueueKey, JSON.stringify({ taskId: task._id.toString() }));

  res.status(201).json(task);
}

async function listTasks(req, res) {
  const tasks = await Task.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json(tasks);
}

async function getTask(req, res) {
  const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }
  res.json(task);
}

module.exports = { createTask, listTasks, getTask };
