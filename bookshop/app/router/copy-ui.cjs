// Build step for the approuter module (run by `mbt build`):
// copies the Fiori app and the book images into ./resources, which the approuter serves.
const fs = require('fs')
const path = require('path')

const out = path.join(__dirname, 'resources')
fs.rmSync(out, { recursive: true, force: true })
fs.cpSync(path.join(__dirname, '..', 'books', 'webapp'), out, { recursive: true })
fs.cpSync(path.join(__dirname, '..', 'images'), path.join(out, 'images'), { recursive: true })
console.log('copied Fiori app and images to', out)
