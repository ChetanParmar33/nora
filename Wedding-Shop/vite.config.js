import { pages } from './src/pages.ts'
export default { root:'.pages', base:'./', publicDir:'../public', server:{fs:{allow:['..']}},
  build:{ outDir:'../dist', emptyOutDir:true, rolldownOptions:{input:Object.keys(pages).map(n=>new URL('.pages/'+n,import.meta.url).pathname)} } }
