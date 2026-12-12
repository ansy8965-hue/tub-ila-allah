import {mkdirSync,copyFileSync,rmSync,existsSync} from 'node:fs';
const out='www';rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
for(const f of ['index.html','styles.css','v4.css','v5.css','v7.css','app.js','enhancements.js','native-notifications.js','v4.js','v5.js','v7.js','manifest.webmanifest','icon.svg','sw.js'])if(existsSync(f))copyFileSync(f,out+'/'+f);
console.log('Prepared V7 mobile web assets.');
