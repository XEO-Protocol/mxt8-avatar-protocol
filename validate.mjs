import {open} from 'node:fs/promises';
import {maxBytes,parse} from './avatar.mjs';
try {
  if(!process.argv[2]) throw Error('Usage: node validate.mjs avatar.json');
  const file=await open(process.argv[2],'r');
  try {
    const bytes=Buffer.alloc(maxBytes+1);
    let n=0;
    while(n<bytes.length){
      const {bytesRead}=await file.read(bytes,n,bytes.length-n,null);
      if(!bytesRead)break;
      n+=bytesRead;
    }
    if(n>maxBytes) throw Error('Avatar exceeds 8192 bytes.');
    const v=parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,n)));
    console.log(v.version,v.kind,'passed offline validation');
  } finally { await file.close() }
} catch(e) {console.error(e.message);process.exitCode=1}
