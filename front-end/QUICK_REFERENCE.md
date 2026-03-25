# Quick Reference Guide

A cheat sheet for common tasks and commands in this Angular Supabase Template.

## 🚀 Common Commands

```bash
# Install dependencies
npm install

# Start development server
npm start
# or
ng serve

# Build for production
npm run build

# Run tests
npm test

# Watch mode (auto-rebuild on changes)
npm run watch

# Generate new component
ng generate component feature/component-name --standalone

# Generate new service
ng generate service feature/service-name
```

## 🔐 Authentication Quick Reference

### Sign Up
```typescript
const { data, error } = await this.authService.signUp({
  email: 'user@example.com',
  password: 'securePassword123'
});
```

### Sign In
```typescript
const { data, error } = await this.authService.signIn({
  email: 'user@example.com',
  password: 'securePassword123'
});
```

### Sign Out
```typescript
await this.authService.signOut();
```

### Get Current Session
```typescript
const { data } = await this.authService.session();
const user = data.session?.user;
```

### Check Auth State
```typescript
this.supabase.auth.onAuthStateChange((event, session) => {
  console.log('Auth event:', event);
  console.log('Session:', session);
});
```

## 🗄️ Supabase Database Operations

### Query Data
```typescript
const { data, error } = await this.supabase
  .from('table_name')
  .select('*');
```

### Insert Data
```typescript
const { data, error } = await this.supabase
  .from('table_name')
  .insert({ column: 'value' });
```

### Update Data
```typescript
const { data, error } = await this.supabase
  .from('table_name')
  .update({ column: 'new_value' })
  .eq('id', 123);
```

### Delete Data
```typescript
const { data, error } = await this.supabase
  .from('table_name')
  .delete()
  .eq('id', 123);
```

### Real-time Subscription
```typescript
const channel = this.supabase
  .channel('table_changes')
  .on('postgres_changes', 
    { event: '*', schema: 'public', table: 'table_name' },
    (payload) => console.log('Change received!', payload)
  )
  .subscribe();
```

## 🛣️ Routing

### Navigate Programmatically
```typescript
// Inject Router
private router = inject(Router);

// Navigate
this.router.navigate(['/dashboard/home']);
// or
this.router.navigateByUrl('/dashboard/home');
```

### Add Route Guard
```typescript
// In routing file
{
  path: 'protected',
  canActivate: [privateGuard],
  loadComponent: () => import('./protected.component')
}
```

### Get Route Parameters
```typescript
// Inject ActivatedRoute
private route = inject(ActivatedRoute);

// Get params
this.route.params.subscribe(params => {
  const id = params['id'];
});

// Get query params
this.route.queryParams.subscribe(params => {
  const search = params['search'];
});
```

## 🎨 Styling with Tailwind & DaisyUI

### Common Utility Classes
```html
<!-- Layout -->
<div class="flex items-center justify-center">
<div class="grid grid-cols-3 gap-4">
<div class="container mx-auto px-4">

<!-- Spacing -->
<div class="p-4 m-2">  <!-- padding, margin -->
<div class="mt-8 mb-4"> <!-- margin top, bottom -->

<!-- Typography -->
<h1 class="text-3xl font-bold">
<p class="text-gray-600 text-sm">

<!-- Colors -->
<div class="bg-blue-500 text-white">
<div class="border border-gray-300">

<!-- Responsive -->
<div class="w-full md:w-1/2 lg:w-1/3">
```

### DaisyUI Components
```html
<!-- Buttons -->
<button class="btn">Default</button>
<button class="btn btn-primary">Primary</button>
<button class="btn btn-secondary">Secondary</button>
<button class="btn btn-accent">Accent</button>
<button class="btn btn-ghost">Ghost</button>
<button class="btn btn-link">Link</button>

<!-- Forms -->
<input type="text" class="input input-bordered" />
<textarea class="textarea textarea-bordered"></textarea>
<select class="select select-bordered">
  <option>Option 1</option>
</select>

<!-- Cards -->
<div class="card bg-base-100 shadow-xl">
  <div class="card-body">
    <h2 class="card-title">Card Title</h2>
    <p>Card content</p>
    <div class="card-actions">
      <button class="btn btn-primary">Action</button>
    </div>
  </div>
</div>

<!-- Alerts -->
<div class="alert alert-info">Info message</div>
<div class="alert alert-success">Success message</div>
<div class="alert alert-warning">Warning message</div>
<div class="alert alert-error">Error message</div>

<!-- Loading -->
<span class="loading loading-spinner"></span>
<span class="loading loading-dots"></span>

<!-- Modal -->
<dialog class="modal" id="my_modal">
  <div class="modal-box">
    <h3 class="font-bold text-lg">Modal Title</h3>
    <p>Modal content</p>
    <div class="modal-action">
      <button class="btn">Close</button>
    </div>
  </div>
</dialog>
```

## 📝 Forms with Reactive Forms

### Basic Form
```typescript
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

// In component
private fb = inject(FormBuilder);

form = this.fb.group({
  email: ['', [Validators.required, Validators.email]],
  password: ['', [Validators.required, Validators.minLength(6)]]
});

onSubmit() {
  if (this.form.valid) {
    console.log(this.form.value);
  }
}
```

### Template
```html
<form [formGroup]="form" (ngSubmit)="onSubmit()">
  <input 
    type="email" 
    formControlName="email" 
    class="input input-bordered"
  />
  <div *ngIf="form.get('email')?.invalid && form.get('email')?.touched">
    Email is required
  </div>
  
  <input 
    type="password" 
    formControlName="password" 
    class="input input-bordered"
  />
  
  <button type="submit" [disabled]="form.invalid" class="btn btn-primary">
    Submit
  </button>
</form>
```

## 🔧 Environment Variables

### Access Environment Variables
```typescript
import { environment } from '../environments/environment';

const apiUrl = environment.SUPABASE_URL;
const apiKey = environment.SUPABASE_KEY;
const isProduction = environment.production;
```

### Add New Environment Variable
```typescript
// In environment.ts and environment.development.ts
export const environment = {
  production: false,
  SUPABASE_URL: "...",
  SUPABASE_KEY: "...",
  NEW_VARIABLE: "value" // Add here
};
```

## 🐛 Debugging Tips

### Console Logging (Development Only)
```typescript
if (!environment.production) {
  console.log('Debug info:', data);
}
```

### Angular DevTools
Install Angular DevTools browser extension for:
- Component inspection
- Performance profiling
- Change detection tracking

### Supabase Debugging
```typescript
// Check auth state
const { data: { session } } = await this.supabase.auth.getSession();
console.log('Current session:', session);

// Check database query
const { data, error } = await this.supabase.from('table').select('*');
console.log('Data:', data);
console.log('Error:', error);
```

## 📦 Project Structure Shortcuts

```
src/app/
├── auth/data-access/          → Authentication services
├── auth/features/             → Auth components (sign-in, sign-up)
├── dashboard/features/        → Dashboard components
├── shared/data-access/        → Shared services (Supabase, guards)
├── components/                → Reusable UI components
└── app.routes.ts             → Main routing config
```

## 🔗 Useful Links

- **Angular Docs**: https://angular.dev
- **Supabase Docs**: https://supabase.com/docs
- **Tailwind CSS**: https://tailwindcss.com/docs
- **DaisyUI**: https://daisyui.com
- **TypeScript**: https://www.typescriptlang.org/docs

## 💡 Pro Tips

1. **Use Angular Signals** for reactive state management
2. **Leverage Supabase RLS** for database security
3. **Use DaisyUI themes** for quick styling changes
4. **Keep components small** (< 200 lines)
5. **Use services for data logic**
6. **Write tests** as you build features
7. **Use lazy loading** for better performance
8. **Follow TypeScript strict mode**

---

**Need more details?** Check out:
- [README.md](README.md) - Full documentation
- [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) - Architecture guide
- [SETUP_CHECKLIST.md](SETUP_CHECKLIST.md) - Setup guide
