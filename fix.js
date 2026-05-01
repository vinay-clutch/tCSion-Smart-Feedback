const fs = require('fs');
const files = [
  'backend/server.js',
  'frontend/src/App.jsx',
  'frontend/src/components/FeedbackForm.jsx',
  'frontend/src/components/Dashboard.jsx',
  'frontend/src/services/api.js'
];
for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/\\\$/g, '$');
  content = content.replace(/\\`/g, '`');
  fs.writeFileSync(file, content);
}
