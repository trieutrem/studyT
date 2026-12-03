export function formatReply(host,text,t){
  const el=(tag,value)=>{const n=document.createElement(tag);if(value)n.textContent=value;return n};
  function inline(node,value){
    for(const part of value.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)){
      if(part.startsWith('**')&&part.endsWith('**'))node.append(el('strong',part.slice(2,-2)));
      else if(part.startsWith('`')&&part.endsWith('`'))node.append(el('code',part.slice(1,-1)));
      else node.append(part);
    }
  }
  for(const [i,part] of text.split('```').entries()){
    if(i%2){
      const split=part.indexOf('\n'),lang=split<0?'':part.slice(0,split),code=split<0?part:part.slice(split+1);
      const block=el('div'),bar=el('div',lang||'Code'),copy=el('button',t('Sao chép','Copy'));
      block.className='code-block';
      copy.onclick=async()=>{try{await navigator.clipboard.writeText(code);copy.textContent=t('Đã sao chép','Copied')}catch{copy.textContent=t('Không sao chép được','Copy failed')}};
      const pre=el('pre');pre.append(el('code',code));bar.append(copy);block.append(bar,pre);host.append(block);continue;
    }
    const lines=part.split('\n');
    for(let j=0;j<lines.length;j++){
      const line=lines[j].trim();
      if(!line)continue;
      if(line.includes('|')&&/^\s*\|?\s*:?-{3}/.test(lines[j+1]||'')){
        const table=el('table'),wrap=el('div');wrap.className='chat-table';
        const add=(value,tag)=>{const row=el('tr');for(const cell of value.replace(/^\||\|$/g,'').split('|')){const c=el(tag);inline(c,cell.trim());row.append(c)}table.append(row)};
        add(line,'th');j+=2;while(j<lines.length&&lines[j].includes('|'))add(lines[j++].trim(),'td');j--;wrap.append(table);host.append(wrap);continue;
      }
      const heading=/^#{1,6}\s+/.test(line),paragraph=el(heading?'h3':'p');
      inline(paragraph,line.replace(/^#{1,6}\s+/,'').replace(/^[-*]\s+/,'• '));host.append(paragraph);
    }
  }
}

export async function combineRegions(blobs){
  if(blobs.length===1)return blobs[0];
  const images=await Promise.all(blobs.map(blob=>createImageBitmap(blob)));
  const canvas=document.createElement('canvas'), widths=images.map(img=>Math.min(img.width,1200));
  const heights=images.map((img,i)=>Math.round(img.height*widths[i]/img.width));
  canvas.width=Math.max(...widths);canvas.height=heights.reduce((a,b)=>a+b+28,0);
  const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='black';ctx.font='18px sans-serif';
  let y=0;
  images.forEach((img,i)=>{ctx.fillText('Region '+(i+1),8,y+20);ctx.drawImage(img,0,y+28,widths[i],heights[i]);y+=28+heights[i];img.close()});
  return new Promise((ok,no)=>canvas.toBlob(blob=>blob?ok(blob):no(Error('NO_PREVIEW')),'image/jpeg',.86));
}
