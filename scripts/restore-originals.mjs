import { execSync } from 'child_process';
import { unlinkSync, existsSync } from 'fs';

const cwd = '/vercel/share/v0-project';

// Files to restore from git (these existed before my changes)
const filesToRestore = [
  'frontend-vercel/src/app/globals.css',
  'frontend-vercel/src/app/layout.tsx',
  'frontend-vercel/src/app/page.tsx',
  'frontend-vercel/src/components/landing/Hero.tsx',
  'frontend-vercel/src/components/landing/BentoFeatures.tsx',
  'frontend-vercel/src/components/landing/Pricing.tsx',
  'frontend-vercel/src/components/landing/Footer.tsx',
  'frontend-vercel/src/components/auth/AuthForm.tsx',
];

// Files that were NEW (didn't exist before) - remove them
const filesToDelete = [
  'frontend-vercel/src/components/landing/Navbar.tsx',
  'frontend-vercel/src/components/landing/Testimonials.tsx',
];

console.log('Restoring original files from git...');

for (const file of filesToRestore) {
  try {
    execSync(`git checkout origin/main -- ${file}`, { cwd });
    console.log(`Restored: ${file}`);
  } catch (e) {
    console.log(`Failed to restore ${file}: ${e.message}`);
  }
}

console.log('\nRemoving new files that did not exist before...');

for (const file of filesToDelete) {
  const fullPath = `${cwd}/${file}`;
  if (existsSync(fullPath)) {
    unlinkSync(fullPath);
    console.log(`Deleted: ${file}`);
  } else {
    console.log(`Already gone: ${file}`);
  }
}

console.log('\nDone! Originals restored. Redesign versions saved in src/redesign/');
