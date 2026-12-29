const fs = require('fs');
const path = require('path');

console.log('=== VÉRIFICATION DE L\'INTÉGRITÉ DU PORTFOLIO ===\n');

const html = fs.readFileSync('index.html', 'utf8');

// Extraction des liens et sources
const regex = /(?:href|src)=["']([^"'#:?]+)["']/g;
let match;
const localFiles = new Set();

while ((match = regex.exec(html)) !== null) {
  const file = match[1];
  if (!file.startsWith('http') && !file.startsWith('data:') && !file.startsWith('mailto:') && !file.startsWith('tel:')) {
    localFiles.add(file);
  }
}

let allOk = true;
console.log('Fichiers référencés dans index.html :');
for (const file of localFiles) {
  const exists = fs.existsSync(file);
  console.log(` - ${file}: ${exists ? 'OK (Existe)' : 'ERREUR - INTROUVABLE'}`);
  if (!exists) allOk = false;
}

// Vérifier également cv.html
if (fs.existsSync('cv.html')) {
  console.log(' - cv.html: OK (Existe)');
} else {
  console.log(' - cv.html: INTROUVABLE');
  allOk = false;
}

// Vérifier CV-Nolan-POISSON.pdf (respect de la casse)
if (fs.existsSync('CV-Nolan-POISSON.pdf')) {
  const stats = fs.statSync('CV-Nolan-POISSON.pdf');
  console.log(` - CV-Nolan-POISSON.pdf: OK (${stats.size} octets)`);
} else {
  console.log(' - CV-Nolan-POISSON.pdf: INTROUVABLE');
  allOk = false;
}

console.log('\nRésultat du test :', allOk ? 'SUCCÈS TOTAL' : 'ÉCHEC');
