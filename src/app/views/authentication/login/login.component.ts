import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  ButtonDirective,
  CardBodyComponent,
  CardComponent,
  ColComponent,
  ContainerComponent,
  FormDirective,
  FormLabelDirective,
  InputGroupComponent,
  InputGroupTextDirective,
  RowComponent,
  RowDirective,
  TooltipDirective
} from '@coreui/angular';
import { IconDirective } from '@coreui/icons-angular';
import { AuthService } from './service/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../../services/toast.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  host: {
    class: 'min-vh-100 d-flex flex-row align-items-center'
  },
  imports: [
    ButtonDirective,
    CardBodyComponent,
    CardComponent,
    ColComponent,
    ContainerComponent,
    FormDirective,
    FormLabelDirective,
    IconDirective,
    InputGroupComponent,
    InputGroupTextDirective,
    RowComponent,
    RowDirective,
    TooltipDirective,
    FormsModule,
    CommonModule,
  ]
})
export class LoginComponent implements OnInit {

  user: string = 'superadmin@example.com';
  password: string = '@ContraseñaSuperSegura123###';
  passwordVisible: boolean = false;
  isLoading: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) { }

  ngOnInit(): void { }

  login(): void {
    if (this.isLoading) return;
    this.isLoading = true;
    this.authService.login(this.user, this.password).subscribe({
      next: () => {
        this.isLoading = false;
        console.log('Login successful');
        this.toastService.show('Inicio de sesión exitoso', 'success');
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.isLoading = false;
        const message = err?.error?.message || 'Credenciales incorrectas';
        this.toastService.show(message, 'error');
      },
    });
  }

}
