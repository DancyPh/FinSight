import { syncVN30 } from './services/sync.service.js'
import { prisma } from './db.js'

await syncVN30();
await prisma.$disconnect();