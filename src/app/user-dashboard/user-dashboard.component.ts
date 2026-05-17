import {
  Component,
  ComponentRef,
  Injector,
  OnDestroy,
  OnInit,
  ViewChild,
  ViewContainerRef,
  createNgModule,
} from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NewUser, User, UserRole } from '../models/user.model';
import { RoleDistribution, UserService } from '../services/user.service';

@Component({
  selector: 'app-user-dashboard',
  templateUrl: './user-dashboard.component.html',
  styleUrl: './user-dashboard.component.scss',
})
export class UserDashboardComponent implements OnInit, OnDestroy {
  @ViewChild('formOutlet', { read: ViewContainerRef })
  formOutlet!: ViewContainerRef;

  users: User[] = [];
  filteredUsers: User[] = [];
  paginatedUsers: User[] = [];
  roleDistribution: RoleDistribution[] = [];

  searchTerm = '';
  roleFilter: UserRole | 'All' = 'All';
  roleOptions: (UserRole | 'All')[] = ['All', 'Admin', 'Editor', 'Viewer'];

  currentPage = 1;
  pageSize = 5;
  totalPages = 1;

  isTableLoading = false;
  isChartUpdating = false;
  isFormLoading = false;
  showModalBackdrop = false;

  private formRef: ComponentRef<unknown> | null = null;
  private formSubs = new Subscription();
  private destroy$ = new Subject<void>();
  private tableLoaderId: ReturnType<typeof setTimeout> | null = null;
  private chartLoaderId: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private userService: UserService,
    private injector: Injector
  ) {}

  ngOnInit(): void {
    this.userService.users$
      .pipe(takeUntil(this.destroy$))
      .subscribe((users) => {
        this.users = users;
        this.applyFiltersAndPagination();
        this.flashTableLoader();
      });

    this.userService.roleDistribution$
      .pipe(takeUntil(this.destroy$))
      .subscribe((distribution) => {
        this.roleDistribution = distribution;
        this.flashChartLoader();
      });
  }

  ngOnDestroy(): void {
    this.clearLoaders();
    this.destroy$.next();
    this.destroy$.complete();
    this.closeUserForm();
  }

  async openUserForm(): Promise<void> {
    if (this.formRef || this.isFormLoading) {
      return;
    }

    this.isFormLoading = true;
    this.showModalBackdrop = true;

    try {
      const { UserFormModule } = await import('../user-form/user-form.module');
      const { UserFormComponent } = await import('../user-form/user-form.component');
      const moduleRef = createNgModule(UserFormModule, this.injector);

      this.formRef = this.formOutlet.createComponent(UserFormComponent, {
        ngModuleRef: moduleRef,
      });

      const form = this.formRef.instance as {
        userAdded: { subscribe: (fn: (user: NewUser) => void) => Subscription };
        closed: { subscribe: (fn: () => void) => Subscription };
      };

      this.formSubs.unsubscribe();
      this.formSubs = new Subscription();
      this.formSubs.add(
        form.userAdded.subscribe((user) => {
          this.userService.addUser(user);
          this.closeUserForm();
        })
      );
      this.formSubs.add(form.closed.subscribe(() => this.closeUserForm()));
    } finally {
      this.isFormLoading = false;
    }
  }

  closeUserForm(): void {
    this.formSubs.unsubscribe();
    if (this.formRef) {
      this.formRef.destroy();
      this.formRef = null;
    }
    this.showModalBackdrop = false;
    this.formOutlet?.clear();
  }

  onSearchChange(value: string): void {
    this.searchTerm = value;
    this.currentPage = 1;
    this.applyFiltersAndPagination();
    this.flashTableLoader();
  }

  onRoleFilterChange(value: UserRole | 'All'): void {
    this.roleFilter = value;
    this.currentPage = 1;
    this.applyFiltersAndPagination();
    this.flashTableLoader();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }
    this.currentPage = page;
    this.applyFiltersAndPagination();
    this.flashTableLoader();
  }

  private applyFiltersAndPagination(): void {
    let result = [...this.users];
    const term = this.searchTerm.trim().toLowerCase();

    if (term) {
      result = result.filter(
        (u) =>
          u.name.toLowerCase().includes(term) ||
          u.email.toLowerCase().includes(term)
      );
    }

    if (this.roleFilter !== 'All') {
      result = result.filter((u) => u.role === this.roleFilter);
    }

    this.filteredUsers = result;
    this.totalPages = Math.max(1, Math.ceil(result.length / this.pageSize));

    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }

    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedUsers = result.slice(start, start + this.pageSize);
  }

  private flashTableLoader(): void {
    this.isTableLoading = true;
    if (this.tableLoaderId) {
      clearTimeout(this.tableLoaderId);
    }
    this.tableLoaderId = setTimeout(() => {
      this.isTableLoading = false;
      this.tableLoaderId = null;
    }, 220);
  }

  private flashChartLoader(): void {
    this.isChartUpdating = true;
    if (this.chartLoaderId) {
      clearTimeout(this.chartLoaderId);
    }
    this.chartLoaderId = setTimeout(() => {
      this.isChartUpdating = false;
      this.chartLoaderId = null;
    }, 220);
  }

  private clearLoaders(): void {
    if (this.tableLoaderId) {
      clearTimeout(this.tableLoaderId);
    }
    if (this.chartLoaderId) {
      clearTimeout(this.chartLoaderId);
    }
  }
}
