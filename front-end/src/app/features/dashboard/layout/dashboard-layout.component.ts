import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/auth/data-access/auth.service';
import { ReviewerModerationService } from '../data-access/reviewer-moderation.service';

@Component({
  selector: 'app-dashboard-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './dashboard-layout.component.html',
  styleUrl: './dashboard-layout.component.css'
})
export default class DashboardLayoutComponent {
  sidebarCollapsed = signal(false);
  protected readonly moderationService = inject(ReviewerModerationService);
  protected readonly queueCount = computed(() => this.moderationService.queue().length);
  protected readonly publicationReady = computed(() => this.moderationService.queue().filter((item) => item.publicationReady).length);

  private authService = inject(AuthService);
  private router = inject(Router);

  toggleSidebar(): void {
    this.sidebarCollapsed.update(v => !v);
  }

  async onSignOut(): Promise<void> {
    await this.authService.signOut();
    this.router.navigateByUrl('/auth/sign-in');
  }
}
