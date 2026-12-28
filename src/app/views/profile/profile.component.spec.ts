import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { IconSetService } from '@coreui/icons-angular';

import { AuthUser, ProfileUpdateResponse } from '../../models/auth';
import { AuthService } from '../authentication/login/service/auth.service';
import { ToastService } from '../../services/toast.service';
import { iconSubset } from '../../icons/icon-subset';
import { ProfileComponent } from './profile.component';

const profile: AuthUser = {
  id: '4',
  name: 'Ana Pérez',
  email: 'ana@example.com',
  role: 'Super-Admin',
  permissions: [],
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-06-01T00:00:00.000Z',
};

const updateResponse: ProfileUpdateResponse = {
  success: true,
  message: 'Perfil actualizado correctamente.',
  data: {
    user: {
      id: 4,
      name: 'Ana Pérez',
      email: 'ana@example.com',
      role: 'Super-Admin',
      created_at: profile.created_at,
      updated_at: '2026-06-02T00:00:00.000Z',
    },
    access_token: 'replacement-token',
    token_type: 'bearer',
    expires_in: 3600,
  },
};

describe('ProfileComponent', () => {
  let component: ProfileComponent;
  let fixture: ComponentFixture<ProfileComponent>;
  let authService: {
    getUser: ReturnType<typeof vi.fn>;
    updateProfile: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    authService = {
      getUser: vi.fn().mockReturnValue(of(profile)),
      updateProfile: vi.fn().mockReturnValue(of(updateResponse)),
    };

    await TestBed.configureTestingModule({
      imports: [ProfileComponent],
      providers: [
        IconSetService,
        provideRouter([]),
        { provide: AuthService, useValue: authService },
        { provide: ToastService, useValue: { show: vi.fn() } },
      ],
    }).compileComponents();

    TestBed.inject(IconSetService).icons = { ...iconSubset };
    fixture = TestBed.createComponent(ProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads account information as disabled fields', () => {
    const nameInput = fixture.nativeElement.querySelector('#profile-name') as HTMLInputElement;
    const emailInput = fixture.nativeElement.querySelector('#profile-email') as HTMLInputElement;

    expect(nameInput.value).toBe('Ana Pérez');
    expect(emailInput.value).toBe('ana@example.com');
    expect(nameInput.disabled).toBe(true);
    expect(emailInput.disabled).toBe(true);
    expect(component.profile?.role).toBe('Super-Admin');
  });

  it('submits only the new password and its confirmation', () => {
    component.profileForm.controls.password.setValue('New-password1!');
    component.profileForm.controls.password_confirmation.setValue('New-password1!');
    component.save();

    expect(authService.updateProfile).toHaveBeenCalledWith({
      password: 'New-password1!',
      password_confirmation: 'New-password1!',
    });
    expect(component.profileForm.pristine).toBe(true);
    expect(component.profileForm.untouched).toBe(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.invalid-feedback')).toBeNull();
  });

  it('does not submit when the password confirmation differs', () => {
    component.profileForm.controls.password.setValue('New-password1!');
    component.profileForm.controls.password_confirmation.setValue('Different-password2!');
    component.save();

    expect(authService.updateProfile).not.toHaveBeenCalled();
  });

  it('requires uppercase, numeric and symbol characters', () => {
    const password = component.profileForm.controls.password;

    password.setValue('lowercase1!');
    expect(component.passwordRequirements.map((requirement) => requirement.met)).toEqual([
      true, false, true, true,
    ]);

    password.setValue('Uppercase!');
    expect(component.passwordRequirements.map((requirement) => requirement.met)).toEqual([
      true, true, false, true,
    ]);

    password.setValue('Uppercase1');
    expect(component.passwordRequirements.map((requirement) => requirement.met)).toEqual([
      true, true, true, false,
    ]);

    expect(password.invalid).toBe(true);
  });
});
