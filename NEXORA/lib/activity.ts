import prisma from '@/lib/db';

export type ActivityInput = {
  entityType?: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  ipHash?: string | null;
};

/**
 * Append an entry to the activity log. Never throws: auditing must not be
 * able to break the business operation it records.
 */
export async function logActivity(
  userId: string | null,
  action: string,
  input: ActivityInput = {}
): Promise<void> {
  try {
    await prisma.activityLog.create({
      data: {
        userId,
        action,
        entityType: input.entityType ?? null,
        entityId: input.entityId ?? null,
        metadata: (input.metadata ?? undefined) as never,
        ipHash: input.ipHash ?? null,
      },
    });
  } catch {
    // intentionally swallowed
  }
}
