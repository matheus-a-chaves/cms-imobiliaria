import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ImovelListComponent } from './components/imovel-list/imovel-list.component';
import { ImovelFormComponent } from './components/imovel-form/imovel-form.component';
import { ImovelDetailComponent } from './components/imovel-detail/imovel-detail.component';
import { LoginComponent } from './components/login/login.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'imoveis', component: ImovelListComponent, canActivate: [authGuard] },
  { path: 'imoveis/novo', component: ImovelFormComponent, canActivate: [authGuard] },
  { path: 'imoveis/detalhes/:id', component: ImovelDetailComponent, canActivate: [authGuard] },
  { path: 'imoveis/editar/:id', component: ImovelFormComponent, canActivate: [authGuard] }
];
