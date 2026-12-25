// Puts the shop and the designs into one folder, ready to upload: npm run site
import { cp, mkdir, readdir, rm } from 'node:fs/promises'
await mkdir('site',{recursive:true});for(const f of await readdir('site'))await rm('site/'+f,{recursive:true})
await cp('dist','site',{recursive:true})
for(const [to,from] of [['mithaas','Wedding-Mithaas'],['panchhi','Wedding-Panchhi'],['gathbandhan','Wedding-Gathbandhan'],['nazrana','Wedding-Nazrana'],['silk','Wedding-Silk'],['lavender','Wedding-Lavender'],['jheel','Wedding-Jheel']])await cp(`../${from}/dist`,`site/${to}`,{recursive:true})
