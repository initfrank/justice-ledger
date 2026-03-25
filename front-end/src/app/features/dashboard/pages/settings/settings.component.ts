import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-settings',
  imports: [],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.css'
})
export default class SettingsComponent {
  emailNotifications = signal(true);
  pushNotifications = signal(false);
  weeklyDigest = signal(true);
  darkMode = signal(false);

  toggleSetting(setting: 'email' | 'push' | 'weekly' | 'dark'): void {
    switch (setting) {
      case 'email':
        this.emailNotifications.update(v => !v);
        break;
      case 'push':
        this.pushNotifications.update(v => !v);
        break;
      case 'weekly':
        this.weeklyDigest.update(v => !v);
        break;
      case 'dark':
        this.darkMode.update(v => !v);
        break;
    }
  }
}
