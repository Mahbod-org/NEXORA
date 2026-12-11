export const ROLE = {
  ADMIN: 'ADMIN',
  EDITOR: 'EDITOR',
  VIEWER: 'VIEWER',
} as const;

export type RoleName = (typeof ROLE)[keyof typeof ROLE];

export const ROLE_NAMES: RoleName[] = [ROLE.ADMIN, ROLE.EDITOR, ROLE.VIEWER];

/** Roles allowed to create/edit/delete content (projects, blog, services, ...). */
export function canManageContent(role: string): boolean {
  return role === ROLE.ADMIN || role === ROLE.EDITOR;
}

/** Only administrators manage users, settings, languages and translations. */
export function canManageSettings(role: string): boolean {
  return role === ROLE.ADMIN;
}

export function canManageUsers(role: string): boolean {
  return role === ROLE.ADMIN;
}

export function canUploadMedia(role: string): boolean {
  return role === ROLE.ADMIN || role === ROLE.EDITOR;
}
