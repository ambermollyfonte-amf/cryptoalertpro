import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from '@prisma/client'

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const dbPath = path.join(rootDir, 'prisma', 'dev.db')

const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` })

const prisma = new PrismaClient({ adapter })

export default prisma
