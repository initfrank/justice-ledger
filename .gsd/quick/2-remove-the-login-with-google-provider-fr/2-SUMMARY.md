# Quick Task: remove the login with google provider from the login page

**Date:** 2026-03-17
**Branch:** gsd/quick/2-remove-the-login-with-google-provider-fr

## What Changed
- Removed the Google sign-in button from the sign-in page UI
- Removed the sign-in component method that triggered Google OAuth from the login page
- Updated the login page copy to describe email-only sign-in

## Files Modified
- front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.ts
- front-end/src/app/core/auth/features/auth-sign-in/auth-sign-in.component.html

## Verification
- Read the updated sign-in component TypeScript and template to confirm the Google login action and UI were removed
- Ran `npm run build` in `front-end`; build passed with the pre-existing Angular bundle budget warning
