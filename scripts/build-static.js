'use strict';
// Builds dist/ for GitHub Pages: index.html + checker.js, no server needed.
const fs=require('node:fs'),path=require('node:path');const root=path.join(__dirname,'..');
fs.mkdirSync(path.join(root,'dist'),{recursive:true});
fs.copyFileSync(path.join(root,'public/index.html'),path.join(root,'dist/index.html'));
fs.copyFileSync(path.join(root,'lib/checker.js'),path.join(root,'dist/checker.js'));
console.log('dist/ built: index.html, checker.js');
