const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const contentPath = path.join(rootDir, 'content.json');
const templatePath = path.join(rootDir, 'template.html');
const docsDir = path.join(rootDir, 'docs');
const outputPath = path.join(docsDir, 'index.html');
const envPath = path.join(rootDir, '.env');

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return;
  }

  const envContent = fs.readFileSync(filePath, 'utf8');
  const lines = envContent.split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) {
      continue;
    }

    const equalIndex = trimmed.indexOf('=');
    const key = trimmed.slice(0, equalIndex).trim();
    const value = trimmed.slice(equalIndex + 1).trim().replace(/^['\"]|['\"]$/g, '');

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildServicesHtml(services) {
  if (!Array.isArray(services) || services.length === 0) {
    return '<p>No services listed yet.</p>';
  }

  return services
    .map((service) => {
      const title = escapeHtml(service.title || 'Service');
      const description = escapeHtml(service.description || 'Description coming soon.');

      return `
        <article class="service-card">
          <h3>${title}</h3>
          <p>${description}</p>
        </article>
      `.trim();
    })
    .join('\n');
}

function getLinkedInBlock(linkedinUrl) {
  if (!linkedinUrl) {
    return '';
  }

  const safeUrl = escapeHtml(linkedinUrl);
  return `<a class="btn btn-secondary" href="${safeUrl}" target="_blank" rel="noopener noreferrer">LinkedIn</a>`;
}

async function polishAboutWithClaude(aboutText, apiKey) {
  const prompt = [
    'Rewrite the following consultant bio to sound polished, professional, and concise.',
    'Keep the meaning the same and return only the revised paragraph.',
    '',
    aboutText,
  ].join('\n');

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 220,
      temperature: 0.4,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Anthropic API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const polishedText = data && Array.isArray(data.content)
    ? data.content.find((block) => block.type === 'text')?.text
    : '';

  if (!polishedText || !polishedText.trim()) {
    throw new Error('Anthropic API response did not contain text output.');
  }

  return polishedText.trim();
}

function replaceTokens(template, replacements) {
  return Object.entries(replacements).reduce((result, [token, value]) => {
    return result.split(`{{${token}}}`).join(value);
  }, template);
}

async function buildSite() {
  loadEnvFile(envPath);

  const contentRaw = fs.readFileSync(contentPath, 'utf8');
  const content = JSON.parse(contentRaw);
  const template = fs.readFileSync(templatePath, 'utf8');

  let aboutText = content.about || '';
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (apiKey) {
    try {
      aboutText = await polishAboutWithClaude(aboutText, apiKey);
      console.log('AI enhancement applied to the about section.');
    } catch (error) {
      console.warn('AI enhancement failed; using original about text.');
      console.warn(error.message);
    }
  } else {
    console.log('AI enhancement skipped (no ANTHROPIC_API_KEY found).');
  }

  const outputHtml = replaceTokens(template, {
    name: escapeHtml(content.name || ''),
    tagline: escapeHtml(content.tagline || ''),
    about: escapeHtml(aboutText),
    services: buildServicesHtml(content.services),
    email: escapeHtml(content.email || ''),
    linkedin: escapeHtml(content.linkedin || ''),
    linkedinBlock: getLinkedInBlock(content.linkedin || ''),
    year: String(new Date().getFullYear()),
  });

  fs.mkdirSync(docsDir, { recursive: true });
  fs.writeFileSync(outputPath, outputHtml, 'utf8');

  console.log(`Build complete. Generated ${outputPath}`);
}

buildSite().catch((error) => {
  console.error('Build failed.');
  console.error(error);
  process.exit(1);
});