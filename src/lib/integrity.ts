import type { CollectionAfterDeleteHook, CollectionBeforeDeleteHook } from 'payload'

// Normalize a hasMany relationship value (depth:0 ids, or populated docs) to ids.
const toIds = (arr: unknown): Array<number | string> =>
  ((arr as unknown[]) ?? []).map((m) =>
    m && typeof m === 'object' ? (m as { id: number | string }).id : (m as number | string),
  )

// Required references must go BEFORE the row they point at. Payload's Postgres
// foreign keys are ON DELETE SET NULL, but tenures.member_id, tenures.org_id and
// teams.org_id are NOT NULL (required fields). So the DB refuses the parent
// delete while a child row still points at it, and an afterDelete hook never
// gets the chance to clean up ("null value in column member_id violates not-null
// constraint"). These beforeDelete hooks run inside the same transaction as the
// delete (they pass `req`), so a failed delete rolls the children back too.
//
// They run with `overrideAccess`: this is system cleanup, not a user action, and
// must succeed whoever triggered the delete (access to the parent was already
// checked).
export const deleteMemberTenures: CollectionBeforeDeleteHook = async ({ id, req }) => {
  // A stint with no member is meaningless.
  await req.payload.delete({
    collection: 'tenures',
    where: { member: { equals: id } },
    overrideAccess: true,
    req,
  })
}

export const deleteOrgChildren: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const { payload } = req
  await payload.delete({ collection: 'tenures', where: { org: { equals: id } }, overrideAccess: true, req })
  // Deleting teams runs their own cleanupTeamRefs (nulls optional team refs).
  await payload.delete({ collection: 'teams', where: { org: { equals: id } }, overrideAccess: true, req })
}

// After a Member is gone: pull its id out of the hasMany lists on Achievements
// and Brands, so trophy winner-avatars and brand attributions never point at a
// ghost (and the docs' own afterChange revalidation fires).
export const cleanupMemberRefs: CollectionAfterDeleteHook = async ({ id, req }) => {
  const { payload } = req

  for (const collection of ['achievements', 'brands'] as const) {
    const affected = await payload.find({
      collection,
      where: { members: { in: [id] } },
      depth: 0,
      limit: 1000,
      overrideAccess: true,
      req,
    })

    for (const doc of affected.docs) {
      // depth:0 → members are numeric ids; normalize (in case of populated docs)
      // and drop the deleted member.
      const current = ((doc as { members?: unknown[] }).members ?? []) as Array<
        number | { id: number }
      >
      const members = current
        .map((m) => (typeof m === 'object' && m ? m.id : m))
        .filter((mid) => mid !== id)
      await payload.update({
        collection,
        id: doc.id,
        data: { members },
        overrideAccess: true,
        req,
      })
    }
  }
}

// Organization delete → tenures + teams already went in deleteOrgChildren. Here:
// org is an optional single on achievements (null it) and a hasMany on brands
// (pull it; if that would empty `orgs` — minRows 1 — the brand has no family org
// left, so delete it). Members whose current org this was still block the delete
// (members.org is required): reassign them first.
export const cleanupOrgRefs: CollectionAfterDeleteHook = async ({ id, req }) => {
  const { payload } = req

  const achs = await payload.find({
    collection: 'achievements',
    where: { org: { equals: id } },
    depth: 0,
    limit: 1000,
    overrideAccess: true,
    req,
  })
  for (const d of achs.docs) {
    await payload.update({ collection: 'achievements', id: d.id, data: { org: null }, overrideAccess: true, req })
  }

  const brands = await payload.find({
    collection: 'brands',
    where: { orgs: { in: [id] } },
    depth: 0,
    limit: 1000,
    overrideAccess: true,
    req,
  })
  for (const b of brands.docs) {
    const remaining = toIds((b as { orgs?: unknown[] }).orgs).filter((x) => String(x) !== String(id))
    if (remaining.length === 0) {
      await payload.delete({ collection: 'brands', id: b.id, overrideAccess: true, req })
    } else {
      await payload.update({
        collection: 'brands',
        id: b.id,
        data: { orgs: remaining as number[] },
        overrideAccess: true,
        req,
      })
    }
  }
}

// Team delete → `team` is an optional single everywhere (tenures, achievements,
// brands), so just null the references; the rows themselves stay valid.
export const cleanupTeamRefs: CollectionAfterDeleteHook = async ({ id, req }) => {
  const { payload } = req
  for (const collection of ['tenures', 'achievements', 'brands'] as const) {
    const { docs } = await payload.find({
      collection,
      where: { team: { equals: id } },
      depth: 0,
      limit: 1000,
      overrideAccess: true,
      req,
    })
    for (const d of docs) {
      await payload.update({ collection, id: d.id, data: { team: null }, overrideAccess: true, req })
    }
  }
}
