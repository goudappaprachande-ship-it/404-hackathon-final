import { copyFile } from 'node:fs/promises'

await copyFile('dist/index.html', 'dist/404.html')

console.log('Custom haunted 404 page created successfully.')