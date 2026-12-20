import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Lets only logged in users open a page and sends everyone else to the login. */
export const authGuard: CanActivateFn = async () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    if (await authService.isLoggedIn()) {
        return true;
    }
    return router.parseUrl('/login');
};
