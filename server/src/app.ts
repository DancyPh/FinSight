import express from 'express';
import { stockRouter } from './routes/stock.routes.js';
import { screenerRouter } from './routes/screener.routes.js';
import cookieParser from 'cookie-parser'
import { authRouter } from './routes/auth.routes.js'
import { meRouter } from './routes/me.routes.js'
import path from 'node:path'

export const app = express();
app.use(express.json())
app.use(cookieParser())

app.use(express.static(path.join(import.meta.dirname, '../../client/dist')))
app.use('/api/stocks', stockRouter);
app.use('/api/screener', screenerRouter)
app.use('/api/auth', authRouter)
app.use('/api/me', meRouter)