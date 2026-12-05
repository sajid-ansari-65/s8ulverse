import type { Access, CollectionBeforeChangeHook, CollectionBeforeDeleteHook } from 'payload'

// ---------------------------------------------------------------------------
// 4-tier RBAC for S8ULverse.
//
// Until now every collection set only `read: () => true` and left create/update/
// delete at Payload's default (ANY authenticated user) — so any account could
// edit anything, and `Users` had no access block at all, letting a user flip
// their own `role` to owner. These helpers close that hole.
//
//   owner       — full control, incl. user management + granting admin/owner
//   admin       — all content + manage editor/contributor accounts
//   editor      — all content + site text (globals)
//   contributor — data entry only: members, achievements, brands, tenures, media
//
// Reads stay public (the site is public). Writes require a role at or above the
// listed tier. `req.user` carries the full account doc (role included), so no
// extra query is needed.
// ---------------------------------------------------------------------------

export type Role = 'owner' | 'admin' | 'editor' | 'contributor'

const RANK: Record<Role, number> = { owner: 4, admin: 3, editor: 2, contributor: 1 }

// Tolerant of the not-yet-regenerated User type — we only ever read `role`/`id`.
type Actor = { id?: string | number; role?: Role | null } | null | undefined

const rankOf = (user: Actor): number => (user?.role ? (RANK[user.role] ?? 0) : 0)

/** True when the signed-in user's role is at least `min`. */
export const isAtLeast = (user: Actor, min: Role): boolean => rankOf(user) >= RANK[min]

const atLeast =
  (min: Role): Access =>
  ({ req: { user } }) =>
    rankOf(user as Actor) >= RANK[min]

export const adminUp: Access = atLeast('admin') // owner + admin
export const editorUp: Access = atLeast('editor') // owner + admin + editor
export const contributorUp: Access = atLeast('contributor') // any roled account

/** Public read — named so intent is obvious at each call site. */
export const publicRead: Access = () => true

// ---------------------------------------------------------------------------
// Privilege-escalation guards for the Users collection.
//   • the very first account on an empty database becomes the owner
//   • only an owner may create/modify an account whose role is admin or owner
//   • only an owner may edit or delete an EXISTING admin/owner account, so an
//     admin can't demote, re-password or remove the owner and take over
//   • nobody may change their OWN role (blocks self-escalation outright)
//   • an owner can't delete their own account (no lock-out)
// Hooks cover REST, GraphQL and the admin UI alike. Checks that need an acting
// user only run when one is signed in: Payload's own unauthenticated flows
// (first-register, forgot/reset password) are already gated by access rules.
// ---------------------------------------------------------------------------

const isPrivileged = (role: Role | null | undefined) => role === 'owner' || role === 'admin'

export const guardUserRole: CollectionBeforeChangeHook = async ({
  data,
  req,
  originalDoc,
  operation,
}) => {
  const actor = req.user as Actor

  // Payload only offers "create first user" while the users table is empty.
  // Whoever completes it owns the site; otherwise a fresh database has no one
  // who can grant admin or owner.
  if (operation === 'create' && !actor) {
    const { totalDocs } = await req.payload.count({ collection: 'users', req })
    if (totalDocs === 0) return { ...data, role: 'owner' }
  }

  const nextRole = data?.role as Role | undefined
  const prevRole = originalDoc?.role as Role | undefined

  if (isPrivileged(nextRole) && actor?.role !== 'owner') {
    throw new Error('Only an owner can grant the admin or owner role.')
  }

  const editingSelf =
    operation === 'update' && actor?.id != null && actor.id === originalDoc?.id

  if (operation === 'update' && actor && !editingSelf && isPrivileged(prevRole) && actor.role !== 'owner') {
    throw new Error('Only an owner can change an admin or owner account.')
  }

  if (editingSelf && nextRole && nextRole !== prevRole) {
    throw new Error('You cannot change your own role.')
  }

  return data
}

export const guardUserDelete: CollectionBeforeDeleteHook = async ({ req, id }) => {
  const actor = req.user as Actor
  if (!actor) return
  if (actor.id === id && actor.role === 'owner') {
    throw new Error('An owner cannot delete their own account.')
  }
  const target = await req.payload.findByID({ collection: 'users', id, depth: 0, req })
  if (isPrivileged((target as { role?: Role | null }).role) && actor.role !== 'owner') {
    throw new Error('Only an owner can delete an admin or owner account.')
  }
}
