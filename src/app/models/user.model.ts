export type UserRole = 'Admin' | 'Editor' | 'Viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface NewUser {
  name: string;
  email: string;
  role: UserRole;
}

export const USER_ROLES: UserRole[] = ['Admin', 'Editor', 'Viewer'];
