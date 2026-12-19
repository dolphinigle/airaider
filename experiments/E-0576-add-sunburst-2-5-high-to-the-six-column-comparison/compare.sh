#!/bin/bash
set -eu
cd "$(dirname "$0")"
export BROWSER_PATH=/usr/bin/google-chrome
mkdir -p raw/boards
node --input-type=module <<'JS'
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const records=['sheet01S','splash01B','event09B','splash01C','event09C'].map(id=>{
 const r=JSON.parse(fs.readFileSync('raw/'+id+'.json'));
 assert.equal(r.output,createHash('sha256').update(fs.readFileSync('raw/pics/'+id+'.png')).digest('hex'));
 const u=r.usage;
 assert.equal(r.usd,(u.input_tokens_details.text_tokens*5+u.input_tokens_details.image_tokens*8+u.output_tokens*30)/1e6);
 return r;
});
fs.writeFileSync('receipts.json',JSON.stringify(records,null,2)+'\n');
console.log(records.map(r=>[r.id,r.usd]));
JS
(cd ../E-0574-* && node side-by-side.mjs --with-25-high)
(cd ../E-0575-* && node compare.mjs --with-25-high)
