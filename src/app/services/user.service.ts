import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { NewUser, User, UserRole } from '../models/user.model';

export interface RoleDistribution {
  role: UserRole;
  count: number;
}

const DEFAULT_USERS: User[] = [
  { id: '1', name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin' },
  { id: '2', name: 'Bob Smith', email: 'bob@example.com', role: 'Editor' },
  { id: '3', name: 'Carol Lee', email: 'carol@example.com', role: 'Viewer' },
  { id: '4', name: 'David Kumar', email: 'david@example.com', role: 'Admin' },
  { id: '5', name: 'Emma Wilson', email: 'emma@example.com', role: 'Editor' },
  { id: '6', name: 'Frank Miller', email: 'frank@example.com', role: 'Viewer' },
  { id: '7', name: 'Grace Taylor', email: 'grace@example.com', role: 'Editor' },
  { id: '8', name: 'Henry Brown', email: 'henry@example.com', role: 'Admin' },
];

@Injectable({ providedIn: 'root' })
export class UserService {
  private usersSubject = new BehaviorSubject<User[]>(DEFAULT_USERS);

  users$ = this.usersSubject.asObservable();

  roleDistribution$ = this.users$.pipe(
    map((users) => this.computeRoleDistribution(users))
  );

  addUser(newUser: NewUser): void {
    const user: User = {
      id: crypto.randomUUID(),
      ...newUser,
    };
    this.usersSubject.next([...this.usersSubject.getValue(), user]);
  }

  private computeRoleDistribution(users: User[]): RoleDistribution[] {
    const counts: Record<UserRole, number> = {
      Admin: 0,
      Editor: 0,
      Viewer: 0,
    };

    for (const user of users) {
      counts[user.role]++;
    }

    return (['Admin', 'Editor', 'Viewer'] as UserRole[]).map((role) => ({
      role,
      count: counts[role],
    }));
  }
}
