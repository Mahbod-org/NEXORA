// Sandbox-only helper: create a real admin session row and print the token.
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import crypto from 'node:crypto';

const prisma = new PrismaClient();
const user = await prisma.user.findUniqueOrThrow({
  where: { email: 'admin@nexora.test' },
});
const token = crypto.randomBytes(32).toString('hex');
await prisma.session.create({
  data: {
    tokenHash: crypto.createHash('sha256').update(token).digest('hex'),
    userId: user.id,
    expiresAt: new Date(Date.now() + 3_600_000),
  },
});
console.log(token);
await prisma.$disconnect();
