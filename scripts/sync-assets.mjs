// Run with Node from any directory after changing CSS, JS or brand assets.
// The published HTML is ready to serve without a runtime or build command.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('../public/',import.meta.url));
const check = process.argv.includes('--check');
const image = (name,type) => 'data:image/'+type+';base64,'+readFileSync(resolve(root,'assets/images',name)).toString('base64');
const logo = image('nexaora-header.webp','webp');
const icon = image('nexaora-x-round.svg','svg+xml');
for (const name of ['index.html','products.html','real-estate/index.html']) {
  const file = resolve(root,name);
  const input = readFileSync(file,'utf8');
  const html = input
    .replace(/data-brand src="[^"]*"/g,()=> 'data-brand src="'+logo+'"')
    .replace(/data-icon href="[^"]*"/g,()=> 'data-icon href="'+icon+'"')
    .replace(/<(style|script) data-inline="([^"]+)">[\s\S]*?<\/\1>/g,(_,tag,path)=>{
      const source = resolve(dirname(file),path);
      if (!source.startsWith(root) || !path.endsWith(tag==='style'?'.css':'.js')) throw Error('Invalid asset '+path);
      const content = readFileSync(source,'utf8').trimEnd();
      if (content.toLowerCase().includes('</'+tag) || (tag==='style' && /url\(\s*['"]?\.\.\//.test(content))) throw Error('Unsafe embedded asset '+path);
      return '<'+tag+' data-inline="'+path+'">\n'+content+'\n</'+tag+'>';
    });
  if (!html.includes('data-brand src="'+logo+'"') || !html.includes('data-icon href="'+icon+'"') ||
      !html.includes('<style data-inline=') || !html.includes('<script data-inline=') ||
      /(?:src|href)="\/?assets\/|<link rel="stylesheet"|<script src=/.test(html)) throw Error('Check embedded resources in '+name);
  if (html!==input) {
    if (check) throw Error('Run node scripts/sync-assets.mjs to refresh '+name);
    writeFileSync(file,html);
  }
  console.log('Checked '+name+' ('+Buffer.byteLength(html)+' bytes)');
}
