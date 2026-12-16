// Génère le hash du mot de passe (PBKDF2-SHA256). Le mot de passe n'est jamais enregistré nulle part.
import { pbkdf2Sync, randomBytes } from 'node:crypto';
import readline from 'node:readline';
const arg = process.argv.find(a => a.startsWith('--iter='));
const iter = arg ? parseInt(arg.split('=')[1], 10) : 100000;
function ask(q) {
  return new Promise(res => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = s => rl.output.write(rl.muted && !s.includes('\n') ? '*' : s);
    rl.question(q, a => { rl.close(); console.log(); res(a); });
    rl.muted = true;
  });
}
let pw = process.env.QG_PASSWORD;
if (!pw) {
  pw = await ask('Nouveau mot de passe (14 caractères minimum, une phrase de passe est idéale) : ');
  const again = await ask('Retape-le : ');
  if (pw !== again) { console.error('Les deux saisies sont différentes.'); process.exit(1); }
}
if (pw.length < 14) { console.error('Trop court : 14 caractères minimum.'); process.exit(1); }
const salt = randomBytes(16);
const hash = pbkdf2Sync(pw, salt, iter, 32, 'sha256');
console.log('\nCopie cette ligne entière, puis colle-la quand wrangler te demande la valeur de PASSWORD_HASH :\n');
console.log(`pbkdf2$sha256$${iter}$${salt.toString('base64')}$${hash.toString('base64')}\n`);
