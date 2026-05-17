import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RoleChartComponent } from './role-chart/role-chart.component';
import { UserDashboardComponent } from './user-dashboard.component';

const routes: Routes = [{ path: '', component: UserDashboardComponent }];

@NgModule({
  declarations: [UserDashboardComponent, RoleChartComponent],
  imports: [CommonModule, RouterModule.forChild(routes)],
})
export class UserDashboardModule {}
