import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Route guard: protects /admin/* routes. Redirects to /admin/login if not authenticated. */
export const authGuard: CanActivateFn = (route, state) => {
  const auth   = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated() && auth.hasValidToken()) {
    return true;
  }

  // Clear stale session signals/tokens if JWT expired mid-session
  if (auth.isAuthenticated()) {
    auth.logout();
  }

  // Store the attempted URL so we can redirect after login
  router.navigate(['/admin/login'], { queryParams: { returnUrl: state.url } });
  return false;
};
