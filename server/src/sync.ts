import { syncHistory } from './services/price.service.js'
import { prisma } from './db.js'

console.log('Da luu', await syncHistory('FPT'), 'phien')
await prisma.$disconnect()