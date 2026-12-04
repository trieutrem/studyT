const maxSide=1600;

function canvasFor(width,height){
  const scale=Math.min(maxSide/Math.max(width,height),2);
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(width*scale));
  canvas.height=Math.max(1,Math.round(height*scale));
  return {canvas,scale};
}

export async function sourceForQuestion(file,url,video,position,forcePosition=false){
  if(file.type.startsWith('image/')){
    if(!forcePosition&&file.type!=='image/gif'&&file.size<=4_000_000)return file;
    const image=await createImageBitmap(file);
    try{
      const {canvas}=canvasFor(image.width,image.height);
      const context=canvas.getContext('2d');
      context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);
      context.drawImage(image,0,0,canvas.width,canvas.height);
      return await jpeg(canvas);
    }finally{image.close()}
  }
  if(!forcePosition&&file.size<=14*1024*1024)return file;
  if(video){
    if(video.readyState<2||!video.videoWidth)throw Error('VIDEO_NOT_READY');
    const {canvas}=canvasFor(video.videoWidth,video.videoHeight);
    canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
    return jpeg(canvas);
  }
  const pdfjs=await import('./vendor/pdfjs/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdfjs/pdf.worker.min.mjs',import.meta.url).href;
  const task=pdfjs.getDocument({url,isEvalSupported:false,disableStream:true,disableAutoFetch:true});
  try{
    const doc=await task.promise;
    if(position>doc.numPages)throw Error('INVALID_PAGE');
    const page=await doc.getPage(position);
    const size=page.getViewport({scale:1});
    const {canvas,scale}=canvasFor(size.width,size.height);
    await page.render({canvasContext:canvas.getContext('2d'),viewport:page.getViewport({scale})}).promise;
    return await jpeg(canvas);
  }finally{await task.destroy()}
}

function jpeg(canvas){
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('NO_PREVIEW')),'image/jpeg',0.9));
}
