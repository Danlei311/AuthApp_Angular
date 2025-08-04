import { Component, inject, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { RoleService } from '../../services/roleService';
import { Observable } from 'rxjs';
import { AsyncPipe, NgIf } from '@angular/common';
import {Role} from '../../interfaces/role';
import {ValidationErrors} from '../../interfaces/validation-errors';
import { Auth } from '../../services/auth';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-register',
  imports: [NgIf, MatInputModule, MatIconModule, MatSelectModule, RouterLink, ReactiveFormsModule, AsyncPipe],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register implements OnInit {
  roleService = inject(RoleService);
  authService = inject(Auth)
  matSnackBar = inject(MatSnackBar);
  roles$!: Observable<Role[]>;
  fb = inject(FormBuilder);
  registerForm!: FormGroup;
  router = inject(Router);
  confirmPasswordHide: boolean = true;
  passwordHide: boolean = true;
  errors!: ValidationErrors[];

  register() { 
    this.authService.register(this.registerForm.value).subscribe({
      next: (response) =>{
        console.log(response);
        this.matSnackBar.open(response.message, 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
        });
        this.router.navigate(['/login']);
      },
      error: (err: HttpErrorResponse) => {
        if(err!.status === 400) {
          this.errors = err!.error;
          this.matSnackBar.open('Validentions error', 'Close', {
            duration: 5000,
            horizontalPosition: 'center',
          });
        }
      },
      complete: () => console.log('Registration completed')
    })
  }

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      emailAddress: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
      fullName: ['', Validators.required],
      roles: [[], Validators.required],
      confirmPassword: ['', Validators.required],
    },
    {
      validator: this.passwordMatchValidator,
    }
  
  );

    this.roles$ = this.roleService.getRoles(); 
  }

  private passwordMatchValidator(control: AbstractControl): {[key: string]: boolean} | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;

    if (password !== confirmPassword) {
      return { passwordMismatch: true };
    }
    return null;
  }

}
