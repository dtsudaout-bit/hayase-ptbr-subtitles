import fs from 'node:fs';
const manifest = JSON.parse(fs.readFileSync('index.json', 'utf8'));
if (!Array.isArray(manifest) || manifest.length !== 1) throw new Error('Manifest should be an array with one extension');
const item = manifest[0];
for (const key of ['manifestVersion','name','id','version','type','languages','code']) {
  if (!(key in item)) throw new Error(`Missing manifest field: ${key}`);
}
if (item.type !== 'subtitle') throw new Error('Wrong extension type');
console.log('Manifest JSON OK');
