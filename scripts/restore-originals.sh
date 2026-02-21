#!/bin/bash
cd /vercel/share/v0-project

# Restore original files from the main branch
git checkout origin/main -- frontend-vercel/src/app/globals.css
git checkout origin/main -- frontend-vercel/src/app/layout.tsx
git checkout origin/main -- frontend-vercel/src/app/page.tsx
git checkout origin/main -- frontend-vercel/src/components/landing/Hero.tsx
git checkout origin/main -- frontend-vercel/src/components/landing/BentoFeatures.tsx
git checkout origin/main -- frontend-vercel/src/components/landing/Pricing.tsx
git checkout origin/main -- frontend-vercel/src/components/landing/Footer.tsx
git checkout origin/main -- frontend-vercel/src/components/auth/AuthForm.tsx

# Remove the Navbar.tsx and Testimonials.tsx that were NEW files (didn't exist in original)
rm -f frontend-vercel/src/components/landing/Navbar.tsx
rm -f frontend-vercel/src/components/landing/Testimonials.tsx

echo "Original files restored successfully."
echo "Redesign files are saved in frontend-vercel/src/redesign/"
