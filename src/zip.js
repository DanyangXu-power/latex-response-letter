/* A small store-only ZIP writer for the template's UTF-8 files.
   One implementation for the website, offline guide, and release builder. */
function makeZip(files) {
  const encoder=new TextEncoder();
  const table=Uint32Array.from({length:256},(_,n)=>{
    for(let i=0;i<8;i++) n=n&1 ? (n>>>1)^0xedb88320 : n>>>1;
    return n;
  });
  function crc32(data) {
    let c=0xffffffff;
    for(const b of data) c=table[(c^b)&255]^(c>>>8);
    return (c^0xffffffff)>>>0;
  }
  function u16(n){return [n&255,n>>>8&255];}
  function u32(n){return [...u16(n),...u16(n>>>16)];}
  const local=[], index=[];
  let offset=0, total=0;
  for(const [name,source] of Object.entries(files)){
    const path=encoder.encode(name);
    const data=typeof source==='string'?encoder.encode(source):source;
    const fields=[...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(0x5c92),
      ...u32(crc32(data)),...u32(data.length),...u32(data.length),...u16(path.length),0,0];
    const header=Uint8Array.of(80,75,3,4,...fields,...path);
    const record=Uint8Array.of(80,75,1,2,20,0,...fields,0,0,0,0,0,0,0,0,0,0,...u32(offset),...path);
    local.push(header,data); index.push(record);
    total+=record.length;
    offset+=header.length+data.length;
  }
  const end=Uint8Array.of(80,75,5,6,0,0,0,0,...u16(index.length),...u16(index.length),
    ...u32(total),...u32(offset),0,0);
  const result=new Uint8Array(offset+total+end.length);
  let i=0;
  for(const part of [...local,...index,end]){result.set(part,i);i+=part.length;}
  return result;
}
if (typeof module !== 'undefined') module.exports = makeZip;
