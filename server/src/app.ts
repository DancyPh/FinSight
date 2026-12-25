import express from 'express';
import { stockRouter } from './routes/stock.routes.js';
import { screenerRouter } from './routes/screener.routes.js';

export const app = express();

app.use(express.static('public'));
app.use('/api/stocks', stockRouter);
app.use('/api/screener', screenerRouter)

