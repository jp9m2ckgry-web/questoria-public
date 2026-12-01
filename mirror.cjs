// Public-distribution copier. Never downloads the source repo, developer UI or credentials.
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const SOURCE='https://questoria-one.vercel.app';
const FIXED=['index.html','style.css','unlock.js','release-check.json','manifest.webmanifest','apple-touch-icon.png','favicon.ico','icons/favicon-32.png','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png'];
async function mirror({repository,output='site',fetcher=fetch}={}){
 if(!/^jp9m2ckgry-web\/[A-Za-z0-9_.-]+$/.test(repository||'')||repository.split('/')[1].includes('..'))throw Error('Expected an owner-controlled public distribution repository');
 const name=repository.split('/')[1],base=name.toLowerCase()==='jp9m2ckgry-web.github.io'?'/':'/'+name+'/';
 async function get(file){if(!FIXED.includes(file)&&!/^game-\d+\.bin$/.test(file))throw Error('Not a public distribution file');const r=await fetcher(SOURCE+'/'+file,{cache:'no-store',redirect:'error'});if(!r.ok)throw Error('Download failed: '+file+' ('+r.status+')');const b=Buffer.from(await r.arrayBuffer());if(!b.length||b.length>10*1024*1024)throw Error('Unexpected file size: '+file);return b;}
 const releaseBytes=await get('release-check.json'),release=JSON.parse(releaseBytes);
 if(release.githubPagesMirror!==1)throw Error('Wait for the Vercel build with GitHub Pages support before publishing');
 const unlock=await get('unlock.js'),match=unlock.toString().match(/Array\.from\(\{length:(\d+)\}/);const count=Number(match?.[1]);if(!Number.isInteger(count)||count<1||count>64||!unlock.includes(Buffer.from('crypto.subtle.decrypt')))throw Error('Invalid encrypted distribution loader');
 const files=new Map([['release-check.json',releaseBytes],['unlock.js',unlock]]);
 for(const file of [...FIXED.filter(f=>!files.has(f)),...Array.from({length:count},(_,i)=>'game-'+i+'.bin')])files.set(file,await get(file));
 if(!(await get('unlock.js')).equals(unlock)||!(await get('release-check.json')).equals(releaseBytes))throw Error('Vercel changed while copying; retry without publishing this build');
 files.set('index.html',Buffer.from(files.get('index.html').toString().replace(/href="\/(manifest\.webmanifest|apple-touch-icon\.png|favicon\.ico|icons\/favicon-32\.png)"/g,(_,f)=>'href="'+base+f+'"')));
 const manifest=JSON.parse(files.get('manifest.webmanifest'));manifest.id=manifest.start_url=manifest.scope=base;for(const icon of manifest.icons)icon.src=base+icon.src.replace(/^\//,'');files.set('manifest.webmanifest',Buffer.from(JSON.stringify(manifest,null,2)+'\n'));
 files.set('.nojekyll',Buffer.alloc(0));
 const record={source:SOURCE,version:release.version,phase:release.phase,basePath:base,copiedAt:new Date().toISOString(),files:Object.fromEntries([...files].map(([f,b])=>[f,crypto.createHash('sha256').update(b).digest('hex')]))};
 // Only replace a dedicated output directory, never a source/repository root.
 const out=path.resolve(output);if(out===process.cwd()||out===path.parse(out).root)throw Error('Use a dedicated output directory');await fs.mkdir(out,{recursive:true});if((await fs.readdir(out)).length)throw Error('Output directory must be empty');
 for(const [f,b]of files){const target=path.join(out,f);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,b)}await fs.writeFile(path.join(out,'mirror-info.json'),JSON.stringify(record,null,2)+'\n');return record;
}
module.exports={mirror};
if(require.main===module)mirror({repository:process.env.GITHUB_REPOSITORY,output:process.env.PAGES_OUTPUT||'site'}).then(r=>console.log('Copied encrypted QUESTORIA '+r.version+' for '+r.basePath)).catch(e=>{console.error(e.message);process.exitCode=1});
