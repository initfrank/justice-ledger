# 🚀 Setup Checklist for New Projects

Use this checklist when creating a new project from this template.

## ✅ Initial Setup

- [ ] Clone or download this template
- [ ] Run `npm install` to install dependencies
- [ ] Verify Node.js version (18 or higher): `node --version`

## ✅ Supabase Configuration

- [ ] Create a new Supabase project at [supabase.com](https://supabase.com)
- [ ] Copy your Project URL from Settings → API
- [ ] Copy your Anon/Public Key from Settings → API
- [ ] Update `src/environments/environment.development.ts` with your credentials
- [ ] Update `src/environments/environment.ts` with your credentials
- [ ] Enable Email authentication in Supabase (Authentication → Providers)

## ✅ Project Customization

- [ ] Update `package.json` name field to your project name
- [ ] Update `README.md` title and description
- [ ] Update `src/index.html` title tag
- [ ] Replace favicon in `public/favicon.ico` (optional)
- [ ] Choose and set DaisyUI theme in `src/index.html` (optional)
- [ ] Update LICENSE copyright holder name (optional)

## ✅ Test Authentication

- [ ] Run `npm start` to start the development server
- [ ] Navigate to `http://localhost:4200/`
- [ ] Click "Sign Up" and create a test account
- [ ] Verify you're redirected to the dashboard
- [ ] Check Supabase dashboard → Authentication → Users to see your new user
- [ ] Test sign out functionality
- [ ] Test sign in with your test account

## ✅ Git Setup

- [ ] Initialize new git repository: `git init`
- [ ] Add remote: `git remote add origin <your-repo-url>`
- [ ] Make initial commit: `git add . && git commit -m "Initial commit from template"`
- [ ] Push to remote: `git push -u origin main`

## ✅ Optional Enhancements

- [ ] Set up CI/CD pipeline (GitHub Actions, etc.)
- [ ] Configure deployment platform (Vercel, Netlify, etc.)
- [ ] Add additional Supabase tables for your project
- [ ] Configure Row Level Security (RLS) policies in Supabase
- [ ] Set up email templates in Supabase
- [ ] Add custom domain
- [ ] Enable social authentication providers (Google, GitHub, etc.)

## ✅ Security Review

- [ ] Verify environment files contain your actual credentials (not placeholders)
- [ ] Ensure `.gitignore` is working correctly
- [ ] Never commit sensitive credentials to version control
- [ ] Review Supabase Row Level Security policies
- [ ] Set up proper CORS settings if needed

## ✅ Development Workflow

- [ ] Review project structure in `src/app/`
- [ ] Understand authentication flow in `src/app/auth/`
- [ ] Review route guards in `src/app/shared/data-access/guards/`
- [ ] Familiarize yourself with Supabase service in `src/app/shared/data-access/`
- [ ] Read [CONTRIBUTING.md](CONTRIBUTING.md) for code style guidelines

## 🎉 Ready to Build!

Once you've completed this checklist, you're ready to start building your application!

### Next Steps:

1. **Add Features**: Create new feature modules following the existing structure
2. **Database Schema**: Design and create your database tables in Supabase
3. **UI Components**: Build out your UI using Tailwind CSS + DaisyUI
4. **Business Logic**: Implement your application-specific logic
5. **Testing**: Write tests for your components and services

### Quick Reference Links:

- **Supabase Docs**: [supabase.com/docs](https://supabase.com/docs)
- **Angular Docs**: [angular.dev](https://angular.dev)
- **Tailwind CSS**: [tailwindcss.com/docs](https://tailwindcss.com/docs)
- **DaisyUI**: [daisyui.com](https://daisyui.com)

---

**Need Help?** Check the [README.md](README.md) troubleshooting section or open an issue on GitHub.
