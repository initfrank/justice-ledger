# Angular Supabase Template

[![Angular](https://img.shields.io/badge/Angular-20-red?logo=angular)](https://angular.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-2.50-green?logo=supabase)](https://supabase.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1-38bdf8?logo=tailwindcss)](https://tailwindcss.com)
[![DaisyUI](https://img.shields.io/badge/DaisyUI-5.0-5a0ef8)](https://daisyui.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A modern, production-ready Angular template with Supabase authentication, Tailwind CSS, and DaisyUI.

> 📋 **Quick Start**: See [SETUP_CHECKLIST.md](SETUP_CHECKLIST.md) for a step-by-step setup guide!

## 🚀 Features

- **User Authentication**: Sign up, sign in, and secure session management
- **Dashboard**: Centralized inventory management interface
- **Responsive Design**: Built with Tailwind CSS and DaisyUI components
- **Route Protection**: Guard-protected routes for authenticated and public access
- **Modern Architecture**: Feature-based modular structure with data-access layers
- **Real-time Backend**: Powered by Supabase for authentication and data management

## 🛠️ Tech Stack

- **Frontend Framework**: Angular 19.2.0
- **Language**: TypeScript 5.7.2
- **Styling**: Tailwind CSS 4.1.11 + DaisyUI 5.0.43
- **Backend**: Supabase (Authentication, Database)
- **Reactive Programming**: RxJS 7.8.0
- **Build Tools**: Angular CLI 19.2.10

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- **Node.js** (version 18 or higher)
- **npm** (comes with Node.js)
- **Angular CLI**: `npm install -g @angular/cli`
- **Supabase Account**: Sign up at [supabase.com](https://supabase.com) (free tier available)

## 🚦 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd angular-supabase-template
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

#### Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **"New Project"**
3. Fill in your project details:
   - **Name**: Choose any name for your project
   - **Database Password**: Create a strong password (save this!)
   - **Region**: Select the closest region to your users
4. Click **"Create new project"** and wait for setup to complete (1-2 minutes)

#### Get Your API Credentials

1. In your Supabase project dashboard, go to **Settings** (gear icon) → **API**
2. Find your credentials:
   - **Project URL**: Copy the URL under "Project URL"
   - **Anon/Public Key**: Copy the key under "Project API keys" → "anon public"

#### Enable Email Authentication

1. In your Supabase dashboard, go to **Authentication** → **Providers**
2. Make sure **Email** is enabled (it should be by default)
3. Configure email settings or use Supabase's built-in email service for development

### 4. Configure Environment Variables

Update the environment files with your Supabase credentials:

**For Development** (`src/environments/environment.development.ts`):
```typescript
export const environment = {
    production: false,
    SUPABASE_URL: "https://your-project-id.supabase.co",
    SUPABASE_KEY: "your-anon-public-key-here"
};
```

**For Production** (`src/environments/environment.ts`):
```typescript
export const environment = {
    production: true,
    SUPABASE_URL: "https://your-project-id.supabase.co",
    SUPABASE_KEY: "your-anon-public-key-here"
};
```

> ⚠️ **Security Note**: The anon/public key is safe to use in frontend applications. Supabase uses Row Level Security (RLS) to protect your data.

### 5. Run the Application

```bash
# Development server
npm start

# Or alternatively
ng serve
```

The application will be available at `http://localhost:4200/`

### 6. Test the Application

1. Navigate to `http://localhost:4200/`
2. You'll see the welcoming landing page
3. Click "Get Started" to create a new account
4. After signing up, you'll be redirected to the dashboard
5. Check your Supabase dashboard → **Authentication** → **Users** to see your new user!

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start the development server |
| `npm run build` | Build the project for production |
| `npm run watch` | Build in watch mode for development |
| `npm test` | Run unit tests with Karma |
| `ng serve` | Alternative way to start development server |

## 🏗️ Project Structure

```
src/
├── app/
│   ├── auth/                     # Authentication module
│   │   ├── data-access/          # Auth services and data layer
│   │   └── features/             # Auth components (sign-in, sign-up)
│   ├── dashboard/                # Dashboard module
│   │   └── features/             # Dashboard components and routing
│   ├── shared/                   # Shared utilities and services
│   │   └── data-access/          # Shared services (Supabase, guards)
│   ├── components/               # Reusable UI components
│   ├── app.component.*           # Root application component
│   ├── app.config.ts            # Application configuration
│   └── app.routes.ts            # Application routing
├── environments/                 # Environment configurations
└── styles.css                   # Global styles
```

## 🔐 Authentication

The application includes a complete authentication system with:

- **Sign Up**: New user registration
- **Sign In**: User login with email/password
- **Session Management**: Automatic session handling
- **Route Guards**: Protected routes for authenticated users
- **Sign Out**: Secure logout functionality

## 🛡️ Route Protection

The application uses Angular guards to protect routes:

- **Public Routes** (`/auth/*`): Accessible only when not authenticated
- **Private Routes** (`/dashboard/*`): Accessible only when authenticated

## 🎨 UI/UX

- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **DaisyUI**: Component library built on Tailwind CSS
- **Responsive Design**: Mobile-first approach ensuring compatibility across devices
- **Modern Interface**: Clean and intuitive user experience

## 🔧 Development

### Code Style

The project follows Angular style guide conventions:
- Feature-based module organization
- Separation of concerns with data-access layers
- TypeScript strict mode enabled
- Component-based architecture

## 🎨 Customization

### Tailwind CSS + DaisyUI

This template uses Tailwind CSS v4 with DaisyUI for styling.

**Change Theme:**
Edit `src/styles.css` to change the DaisyUI theme:
```css
@import "tailwindcss";
@import "daisyui";

@theme {
  /* Your custom theme configurations */
}
```

**Available DaisyUI Themes:**
- light, dark, cupcake, bumblebee, emerald, corporate, synthwave, retro, cyberpunk, valentine, halloween, garden, forest, aqua, lofi, pastel, fantasy, wireframe, black, luxury, dracula, cmyk, autumn, business, acid, lemonade, night, coffee, winter, dim, nord, sunset

**Use a theme:**
Add `data-theme` attribute to your HTML in `src/index.html`:
```html
<html lang="en" data-theme="dark">
```

### Project Structure

To add a new feature module:
1. Create a new folder under `src/app/`
2. Add `data-access/` for services and data logic
3. Add `features/` for components
4. Create routing file for lazy-loaded routes

## 🐛 Troubleshooting

### Common Issues

**"Error: Invalid Supabase URL or Key"**
- Make sure you've updated both environment files
- Verify your credentials in Supabase dashboard → Settings → API
- Check for extra spaces or quotes in your environment files

**"Auth state not persisting"**
- Supabase uses localStorage by default
- Make sure your browser allows localStorage
- Check browser console for any errors

**"Build errors with Tailwind CSS"**
- Make sure you're using the correct Tailwind CSS v4 syntax
- Clear the Angular cache: `rm -rf .angular/cache`
- Reinstall dependencies: `rm -rf node_modules && npm install`

**"Routes not working after refresh"**
- This is expected with Angular routing
- For production, configure your server to redirect all routes to `index.html`

### Getting Help

- **Supabase Docs**: [supabase.com/docs](https://supabase.com/docs)
- **Angular Docs**: [angular.dev](https://angular.dev)
- **Tailwind CSS Docs**: [tailwindcss.com/docs](https://tailwindcss.com/docs)
- **DaisyUI Docs**: [daisyui.com](https://daisyui.com)

## 🚀 Deployment

### Building for Production

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

### Deployment Platforms

This Angular app can be deployed to:
- **Vercel**: `npm i -g vercel && vercel`
- **Netlify**: Drag and drop the `dist/` folder
- **Firebase Hosting**: Follow [Angular Firebase guide](https://angular.dev/ecosystem/deployment/firebase)
- **GitHub Pages**: Use [angular-cli-ghpages](https://github.com/angular-schule/angular-cli-ghpages)
- **Any Static Host**: Upload the contents of `dist/` directory

### Environment Variables for Production

Make sure to update `src/environments/environment.ts` with your production Supabase credentials before building.

## 📝 What's Included

✅ Complete authentication flow (sign up, sign in, sign out)  
✅ Protected routes with Angular guards  
✅ Session management  
✅ Supabase integration  
✅ Tailwind CSS + DaisyUI styling  
✅ Responsive navigation bar  
✅ TypeScript strict mode  
✅ Feature-based architecture  
✅ Lazy-loaded routes  
✅ Modern Angular practices (standalone components)

## 🗺️ Roadmap / Future Enhancements

Potential features to add:
- [ ] Password reset functionality
- [ ] Email verification flow
- [ ] User profile page
- [ ] Social authentication (Google, GitHub)
- [ ] Database CRUD operations example
- [ ] Real-time subscriptions example
- [ ] File upload with Supabase Storage
- [ ] Dark mode toggle
- [ ] Internationalization (i18n)

## 📚 Documentation

- **[SETUP_CHECKLIST.md](SETUP_CHECKLIST.md)** - Complete setup checklist for new projects
- **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** - Quick reference for common tasks and commands
- **[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)** - Detailed architecture and structure guide
- **[CONTRIBUTING.md](CONTRIBUTING.md)** - Contribution guidelines and best practices

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on how to contribute to this project.

## ⭐ Show Your Support

If you find this template helpful, please consider giving it a star on GitHub! It helps others discover the project.

## 📧 Contact & Support

- **Issues**: Report bugs or request features via [GitHub Issues](../../issues)
- **Discussions**: Ask questions or share ideas in [GitHub Discussions](../../discussions)

---

**Built with ❤️ using Angular, Supabase, Tailwind CSS, and DaisyUI**
