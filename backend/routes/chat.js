import express from 'express';
import { queryRAG, searchChunks } from '../controllers/chatController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, queryRAG);
router.post('/search', protect, searchChunks);


export default router;
