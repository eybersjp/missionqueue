import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import YAML from 'yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const packageRoot = path.resolve(__dirname, '..');

const TEMPLATE_METADATA = {
  'nextjs-app': {
    name: 'Next.js App',
    description: 'Structured workflow for configuring, routing, styling, and compiling Next.js web applications.',
    stack: 'Next.js, TypeScript, Tailwind/CSS Modules'
  },
  'vite-react-app': {
    name: 'Vite React App',
    description: 'Task sequence for client-side React applications compiled using Vite.',
    stack: 'Vite, React, React Router, Vitest'
  },
  'express-api': {
    name: 'Express API',
    description: 'Workflow for developing robust backend Express REST APIs.',
    stack: 'Express, Node.js, Zod/Joi, Supertest'
  },
  'fullstack-saas': {
    name: 'Fullstack SaaS',
    description: 'Comprehensive workflow covering migrations, auth, styling, and end-to-end Playwright/Cypress tests.',
    stack: 'React/Next.js, Node/Express, PostgreSQL, Playwright/Cypress'
  },
  'docs-site': {
    name: 'Docs Site',
    description: 'Simple workflow for managing content, layouts, navigation sidebars, and site link integrity checks.',
    stack: 'Docusaurus, Nextra, Astro, Markdown/MDX'
  }
};

function listTemplates() {
  const isJson = process.argv.includes('--json');
  const templatesDir = path.join(packageRoot, 'templates');
  const list = [];

  if (!fs.existsSync(templatesDir)) {
    if (isJson) {
      console.log(JSON.stringify({ templates: [] }));
    } else {
      console.log('No templates directory found.');
    }
    return;
  }

  const dirs = fs.readdirSync(templatesDir);
  dirs.forEach(dir => {
    const queuePath = path.join(templatesDir, dir, 'queue.yaml');
    if (fs.existsSync(queuePath)) {
      let taskCount = 0;
      try {
        const content = fs.readFileSync(queuePath, 'utf8');
        const parsed = YAML.parse(content);
        if (parsed && Array.isArray(parsed.tasks)) {
          taskCount = parsed.tasks.length;
        }
      } catch (e) {
        // Ignore parsing errors here (will be caught by validate)
      }

      const meta = TEMPLATE_METADATA[dir] || {
        name: dir,
        description: 'Custom template pack.',
        stack: 'Unknown'
      };

      list.push({
        id: dir,
        name: meta.name,
        description: meta.description,
        recommended_stack: meta.stack,
        tasks_count: taskCount,
        relative_path: `templates/${dir}`
      });
    }
  });

  if (isJson) {
    console.log(JSON.stringify({ templates: list }, null, 2));
    return;
  }

  console.log('================================================================================');
  console.log('📋 AVAILABLE MISSIONQUEUE TEMPLATE PACKS');
  console.log('================================================================================');
  list.forEach(t => {
    console.log(`📂 Template:         ${t.name} (${t.id})`);
    console.log(`   Description:      ${t.description}`);
    console.log(`   Recommended Stack: ${t.recommended_stack}`);
    console.log(`   Tasks Count:      ${t.tasks_count} Tasks`);
    console.log(`   Relative Path:    ${t.relative_path}`);
    console.log('--------------------------------------------------------------------------------');
  });
  console.log('Usage: npm run mq -- use-template <template_name>');
  console.log('================================================================================');
}

listTemplates();
