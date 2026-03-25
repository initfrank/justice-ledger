# Project Structure Guide

This document explains the architecture and organization of the Angular Supabase Template.

## 📁 Directory Structure

```
angular-supabase-template/
├── .github/                          # GitHub templates
│   ├── ISSUE_TEMPLATE/              # Issue templates
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   └── PULL_REQUEST_TEMPLATE.md     # PR template
│
├── public/                          # Static assets
│   └── favicon.ico
│
├── src/
│   ├── app/
│   │   ├── landing/                 # Landing page module
│   │   │   └── features/
│   │   │       └── landing-page/    # Landing page component
│   │   │
│   │   ├── auth/                    # Authentication module
│   │   │   ├── data-access/         # Auth services
│   │   │   │   └── auth.service.ts  # Authentication logic
│   │   │   └── features/            # Auth components
│   │   │       ├── auth-shell/      # Auth routing
│   │   │       ├── auth-sign-in/    # Sign-in component
│   │   │       └── auth-sign-up/    # Sign-up component
│   │   │
│   │   ├── dashboard/               # Dashboard module
│   │   │   └── features/
│   │   │       ├── dashboard-shell/ # Dashboard routing
│   │   │       └── home/            # Home component
│   │   │
│   │   ├── shared/                  # Shared resources
│   │   │   └── data-access/
│   │   │       ├── guards/
│   │   │       │   └── auth.guard.ts    # Route guards
│   │   │       └── supabase.service.ts  # Supabase client
│   │   │
│   │   ├── components/              # Reusable components
│   │   │   └── nav-bar/             # Navigation component
│   │   │
│   │   ├── app.component.*          # Root component
│   │   ├── app.config.ts            # App configuration
│   │   └── app.routes.ts            # Root routing
│   │
│   ├── environments/                # Environment configs
│   │   ├── environment.ts           # Production config
│   │   └── environment.development.ts # Development config
│   │
│   ├── index.html                   # Main HTML file
│   ├── main.ts                      # Application entry point
│   └── styles.css                   # Global styles
│
├── .editorconfig                    # Editor configuration
├── .gitignore                       # Git ignore rules
├── angular.json                     # Angular CLI config
├── package.json                     # Dependencies
├── tsconfig.json                    # TypeScript config
├── tsconfig.app.json               # App TypeScript config
├── tsconfig.spec.json              # Test TypeScript config
│
├── CONTRIBUTING.md                  # Contribution guidelines
├── LICENSE                          # MIT License
├── PROJECT_STRUCTURE.md            # This file
├── README.md                        # Main documentation
└── SETUP_CHECKLIST.md              # Setup guide
```

## 🏗️ Architecture Patterns

### Feature-Based Organization

The project follows a feature-based structure where each major feature has its own directory:

```
feature/
├── data-access/        # Services, state management, API calls
└── features/           # Components, UI logic
```

**Benefits:**
- Clear separation of concerns
- Easy to locate related code
- Scalable for large applications
- Encourages code reusability

### Lazy Loading

All feature modules use lazy loading for better performance:

```typescript
{
  path: 'dashboard',
  loadChildren: () => import('./dashboard/features/dashboard-shell/dashboard-routing')
}
```

**Benefits:**
- Faster initial load time
- Reduced bundle size
- Better performance
- Code splitting

### Standalone Components

All components are standalone (no NgModules):

```typescript
@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  // ...
})
```

**Benefits:**
- Simpler architecture
- Less boilerplate
- Better tree-shaking
- Modern Angular approach

## 🔐 Authentication Flow

### Sign Up Flow

1. User enters email/password in `auth-sign-up.component`
2. Component calls `authService.signUp()`
3. Supabase creates user account
4. User is redirected to dashboard (or email confirmation page)

### Sign In Flow

1. User enters credentials in `auth-sign-in.component`
2. Component calls `authService.signIn()`
3. Supabase validates credentials
4. Session is stored in localStorage
5. User is redirected to dashboard

### Route Protection

**Private Routes** (require authentication):
```typescript
{
  path: 'dashboard',
  canActivate: [privateGuard],
  // ...
}
```

**Public Routes** (require no authentication):
```typescript
{
  path: 'auth',
  canActivate: [publicGuard],
  // ...
}
```

## 🎨 Styling Architecture

### Tailwind CSS v4

Uses utility-first CSS approach:

```html
<div class="flex items-center justify-center p-4">
  <button class="btn btn-primary">Click me</button>
</div>
```

### DaisyUI Components

Pre-built components for rapid development:
- Buttons: `btn`, `btn-primary`, `btn-secondary`
- Forms: `input`, `select`, `textarea`
- Layout: `card`, `navbar`, `drawer`
- And many more...

### Global Styles

Located in `src/styles.css`:
```css
@import "tailwindcss";
@import "daisyui";
```

## 🔧 Service Layer

### SupabaseService

Central service for Supabase client:
```typescript
@Injectable({ providedIn: 'root' })
export class SupabaseService {
  supabaseClient: SupabaseClient;
}
```

### AuthService

Handles all authentication operations:
```typescript
@Injectable({ providedIn: 'root' })
export class AuthService {
  signIn()
  signUp()
  signOut()
  session()
}
```

## 🛣️ Routing Structure

```
/                           → Landing page (public, no guard)
├── /auth                   → Public routes (publicGuard)
│   ├── /sign-in           → Sign in page
│   ├── /sign-up           → Sign up page
│   └── /**                → Redirects to /auth/sign-in
│
├── /dashboard             → Private routes (privateGuard)
│   ├── /home              → Dashboard home
│   └── /**                → Add more private routes here
│
└── /**                    → Redirects to landing page
```

## 📦 Adding New Features

### 1. Create Feature Structure

```bash
src/app/your-feature/
├── data-access/
│   └── your-feature.service.ts
└── features/
    ├── your-feature-shell/
    │   └── your-feature-routing.ts
    └── your-component/
        ├── your-component.component.ts
        ├── your-component.component.html
        ├── your-component.component.css
        └── your-component.component.spec.ts
```

### 2. Create Service

```typescript
@Injectable({ providedIn: 'root' })
export class YourFeatureService {
  private supabase = inject(SupabaseService).supabaseClient;
  
  // Your methods here
}
```

### 3. Create Component

```typescript
@Component({
  selector: 'app-your-component',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './your-component.component.html',
  styleUrl: './your-component.component.css'
})
export default class YourComponentComponent {
  // Your logic here
}
```

### 4. Add Route

```typescript
// In app.routes.ts
{
  path: 'your-feature',
  canActivate: [privateGuard], // or publicGuard
  loadChildren: () => import('./your-feature/features/your-feature-shell/your-feature-routing')
}
```

## 🔍 Key Files Explained

### `app.config.ts`
Application-level configuration and providers.

### `app.routes.ts`
Root-level routing configuration.

### `environment.ts` / `environment.development.ts`
Environment-specific configuration (Supabase credentials, API URLs, etc.).

### `angular.json`
Angular CLI configuration for build, serve, test, and other commands.

### `package.json`
Project dependencies and npm scripts.

## 🧪 Testing

Each component has a corresponding `.spec.ts` file for unit tests:

```typescript
describe('AuthSignInComponent', () => {
  // Test cases here
});
```

Run tests with:
```bash
npm test
```

## 📚 Best Practices

1. **Keep components small and focused**
2. **Use services for business logic**
3. **Leverage TypeScript types**
4. **Follow Angular style guide**
5. **Write meaningful comments**
6. **Use lazy loading for features**
7. **Implement proper error handling**
8. **Keep environment configs secure**

## 🔗 Related Documentation

- [README.md](README.md) - Getting started guide
- [SETUP_CHECKLIST.md](SETUP_CHECKLIST.md) - Setup checklist
- [CONTRIBUTING.md](CONTRIBUTING.md) - Contribution guidelines
- [Angular Docs](https://angular.dev)
- [Supabase Docs](https://supabase.com/docs)
