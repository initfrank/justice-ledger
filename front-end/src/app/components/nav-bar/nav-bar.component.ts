import { Component } from '@angular/core';
import { AuthService } from '../../core/auth/data-access/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-nav-bar',
  imports: [],
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.css'
})
export class NavBarComponent {

  constructor(private authService: AuthService, private router: Router) {}

  async onSignOut() {
    await this.authService.signOut();
    this.router.navigateByUrl('/auth/sign-in');
  }

}
