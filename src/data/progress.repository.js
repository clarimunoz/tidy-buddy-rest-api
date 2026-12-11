import { eq } from 'drizzle-orm'
import { nowIso } from './db.js'
import { cleaningProgress } from './schema.js'

function parseIds(value) {
  try {
    const ids = JSON.parse(value)
    return Array.isArray(ids) ? ids : []
  } catch {
    return []
  }
}

function toProgress(row) {
  return {
    selectedRoomIds: parseIds(row?.selectedRoomIds ?? '[]'),
    completedTaskIds: parseIds(row?.completedTaskIds ?? '[]'),
    updatedAt: row?.updatedAt ?? null,
  }
}

export async function getProgress(db, userId) {
  const [row] = await db
    .select()
    .from(cleaningProgress)
    .where(eq(cleaningProgress.userId, userId))

  return toProgress(row)
}

export async function saveProgress(
  db,
  userId,
  { selectedRoomIds, completedTaskIds },
) {
  const updatedAt = nowIso()

  const [row] = await db
    .insert(cleaningProgress)
    .values({
      userId,
      selectedRoomIds: JSON.stringify(selectedRoomIds),
      completedTaskIds: JSON.stringify(completedTaskIds),
      updatedAt,
    })
    .onConflictDoUpdate({
      target: cleaningProgress.userId,
      set: {
        selectedRoomIds: JSON.stringify(selectedRoomIds),
        completedTaskIds: JSON.stringify(completedTaskIds),
        updatedAt,
      },
    })
    .returning()

  return toProgress(row)
}
