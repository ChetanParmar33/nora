// Writes the pages of src/pages.ts into .pages/, where Vite picks them up.
import { mkdir, writeFile } from 'node:fs/promises'
import { pages } from './src/pages.ts'
await mkdir('.pages',{recursive:true});for(const [n,html] of Object.entries(pages))await writeFile('.pages/'+n,html)
