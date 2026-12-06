/* Shared A5 landscape voucher generator. Runs entirely on the visitor's device. */
(function(){
"use strict";
const copy={
 it:{voucher:"Buono regalo",title:["Esperienze per","il tuo viaggio"],recipient:"Per Anna",chosen:"Esperienze scelte",message:"Messaggio",from:"Da",region:"SUD-EST ASIATICO",legal:"Buono simbolico — non costituisce un pagamento o una prenotazione.",filename:"Buono-regalo-viaggio.pdf",error:"Non è stato possibile creare il PDF. Riprova.",busy:"Creazione del PDF…"},
 es:{voucher:"Vale regalo",title:["Experiencias para","tu viaje"],recipient:"Para Anna",chosen:"Experiencias elegidas",message:"Mensaje",from:"De",region:"SUDESTE ASIÁTICO",legal:"Vale simbólico — no constituye un pago ni una reserva.",filename:"Vale-regalo-viaje.pdf",error:"No se ha podido crear el PDF. Inténtalo de nuevo.",busy:"Creando el PDF…"},
 en:{voucher:"Gift voucher",title:["Experiences for","your trip"],recipient:"For Anna",chosen:"Selected experiences",message:"Message",from:"From",region:"SOUTHEAST ASIA",legal:"Symbolic voucher — not a payment or booking.",filename:"Travel-gift-voucher.pdf",error:"The PDF could not be created. Please try again.",busy:"Creating PDF…"}
};
const themes={
 blue:{name:"Into the blue",ink:"#174e58",accent:"#367d83",pale:"#d8e9e7"},
 slow:{name:"Slow days",ink:"#60503d",accent:"#a47760",pale:"#eee0d5"},
 nature:{name:"Off the beaten track",ink:"#354d3a",accent:"#667e59",pale:"#dfe5d4"},
 food:{name:"Local flavours",ink:"#793d29",accent:"#b56b45",pale:"#f0ded0"},
 stay:{name:"Somewhere to stay",ink:"#544b38",accent:"#9c8055",pale:"#ebe2d0"},
 road:{name:"On the road",ink:"#364c61",accent:"#66829a",pale:"#dce4ec"},
 mixed:{name:"The adventure collection",ink:"#344d3c",accent:"#a35d42",pale:"#e3e7d8"}
};
function category(g){const s=g.en[0].toLowerCase();if(g.category&&themes[g.category])return g.category;
 if(/snorkel|ha long|boat ride in bangkok|cruise|sailing|diving/.test(s))return "blue";
 if(/massage|spa|pool|yoga|wellness/.test(s))return "slow";
 if(/cooking|dinner|street food|coffee|food tour/.test(s))return "food";
 if(/night among|bungalow|hotel|accommodation/.test(s))return "stay";
 if(/train|internet|flight|transport/.test(s))return "road";
 return "nature";
}
function themeFor(items){const keys=[...new Set(items.map(category))];return themes[keys.length===1?keys[0]:"mixed"];}
function photosFor(items){const keys=new Set();const chosen=[];for(const g of items){const k=category(g);if(!keys.has(k)){keys.add(k);chosen.push(g);}}for(const g of items){if(chosen.length>=3)break;if(!chosen.includes(g))chosen.push(g);}return chosen.slice(0,3);}
function loadPhoto(g){return new Promise(resolve=>{if(!g.imageUrl){resolve(null);return;}let settled=false;const img=new Image();const finish=value=>{if(settled)return;settled=true;clearTimeout(timer);resolve(value);};const timer=setTimeout(()=>finish(null),4500);img.crossOrigin="anonymous";img.onload=()=>finish(img);img.onerror=()=>finish(null);img.src=g.imageUrl;});}
const W=595.28,H=419.53,SCALE=3;
function paintPage(items,all,photos,language,sender,message,index,count){
 const t=themeFor(all),c=copy[language]||copy.it;
 const canvas=document.createElement("canvas");canvas.width=Math.round(W*SCALE);canvas.height=Math.round(H*SCALE);
 const ctx=canvas.getContext("2d");ctx.scale(canvas.width/W,canvas.height/H);
 function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
 function line(x1,y1,x2,y2,color="#d4cbbd"){ctx.strokeStyle=color;ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
 function font(size,face="sans",bold=false){return (bold?"bold ":"")+size+"px "+(face==="serif"?"Georgia, serif":"Arial, sans-serif");}
 function text(s,x,y,size,color=t.ink,face="sans",bold=false){ctx.font=font(size,face,bold);ctx.fillStyle=color;ctx.textBaseline="top";ctx.fillText(String(s),x,y);}
 function wrap(s,max,size,face="sans",bold=false){ctx.font=font(size,face,bold);const result=[];for(const paragraph of String(s).replace(/\r/g,"").split("\n")){let current="";for(const word of paragraph.split(/\s+/)){if(!word)continue;let w=word;if(current&&ctx.measureText(current+" "+w).width>max){result.push(current);current="";}while(ctx.measureText(w).width>max){let cut=1;while(cut<w.length&&ctx.measureText(w.slice(0,cut+1)).width<=max)cut++;result.push(w.slice(0,cut));w=w.slice(cut);}if(w)current+=(current?" ":"")+w;}result.push(current);}return result;}
 function lines(arr,x,y,size,step,color,face,bold){for(const s of arr){text(s,x,y,size,color,face,bold);y+=step;}return y;}
 function photo(img,x,y,w,h){if(!img)return false;const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;if(!iw||!ih)return false;const ratio=Math.max(w/iw,h/ih),sw=w/ratio,sh=h/ratio;ctx.drawImage(img,(iw-sw)/2,(ih-sh)/2,sw,sh,x,y,w,h);return true;}
 function fallback(x,y,w,h){rect(x,y,w,h,t.pale);ctx.fillStyle=t.accent;ctx.globalAlpha=.55;ctx.beginPath();ctx.arc(x+w*.72,y+h*.24,Math.min(w,h)*.1,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;for(let i=0;i<3;i++){ctx.fillStyle=[t.pale,t.accent,t.ink][i];ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x,y+h*(.62+i*.07));ctx.quadraticCurveTo(x+w*.22,y+h*(.05+i*.13),x+w*.48,y+h*(.68+i*.08));ctx.quadraticCurveTo(x+w*.77,y+h*(.27+i*.12),x+w,y+h*(.5+i*.14));ctx.lineTo(x+w,y+h);ctx.closePath();ctx.fill();}}
 rect(0,0,W,H,"#faf5eb");rect(0,0,208,H,t.pale);rect(0,0,W,5,t.ink);
 text(c.region,17,18,8,t.ink,"sans",true);
 const photoY=39,photoH=275,photoX=12,photoW=184;
 const valid=photos.filter(p=>p.img);
 if(valid.length){const gap=3,ph=(photoH-gap*(valid.length-1))/valid.length;valid.forEach((p,i)=>{if(!photo(p.img,photoX,photoY+i*(ph+gap),photoW,ph))fallback(photoX,photoY+i*(ph+gap),photoW,ph);});}else fallback(photoX,photoY,photoW,photoH);
 let leftY=325;leftY=lines(wrap(t.name,180,15,"serif"),16,leftY,15,17,t.ink,"serif",false);
 for(const p of valid){if(p.g.license&&p.g.license.includes("CC BY")){const credit=(p.g.author||"Wikimedia Commons")+" · "+p.g.license;leftY=lines(wrap(credit,181,5.6),16,leftY+2,5.6,6.6,t.ink,"sans",false);const src=p.g.sourceUrl.replace(/^https?:\/\//,"");leftY=lines(wrap(src,181,5.2),16,leftY,5.2,6,t.ink,"sans",false);leftY=lines(wrap("creativecommons.org/licenses/by/2.5/",181,5.2),16,leftY,5.2,6,t.ink,"sans",false);}}
 const X=229,R=574,MAX=R-X;
 text(c.voucher.toUpperCase()+"  /  "+c.recipient.toUpperCase(),X,21,9,t.accent,"sans",true);
 lines(c.title,X,38,27,29,t.ink,"serif",false);
 line(X,101,R,101);text(c.chosen.toUpperCase(),X,112,8.5,t.accent,"sans",true);
 let y=129;
 for(const g of items){rect(X,y+5,3.8,3.8,t.accent);y=lines(wrap(g[language][0],MAX-13,12.2),X+12,y,12.2,14,t.ink,"sans",false)+5;}
 if(index===count-1){
  if(message){y+=8;text(c.message.toUpperCase(),X,y,8.5,t.accent,"sans",true);y+=15;y=lines(wrap(message,MAX,10.5),X,y,10.5,13,t.ink,"sans",false);}
  if(sender){y+=8;text(c.from.toUpperCase(),X,y,8.5,t.accent,"sans",true);y+=14;y=lines(wrap(sender,MAX,12),X,y,12,14,t.ink,"sans",true);}
 }
 line(X,392,R,392);
 text(c.legal,X,400,7.1,"#5b635b");
 if(count>1)text((index+1)+"/"+count,550,381,8,t.accent,"sans",true);
 return canvas;
}
function pdfFromCanvases(canvases){
 const objects=["<< /Type /Catalog /Pages 2 0 R >>",""];
 const pageIds=[];
 for(const canvas of canvases){
  const jpeg=atob(canvas.toDataURL("image/jpeg",.92).split(",")[1]);
  const hex=Array.from(jpeg,ch=>ch.charCodeAt(0).toString(16).padStart(2,"0")).join("")+">";
  const pageId=objects.length+1,imgId=pageId+1,streamId=pageId+2;pageIds.push(pageId);
  objects.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+W+" "+H+"] /Resources << /XObject << /Im0 "+imgId+" 0 R >> >> /Contents "+streamId+" 0 R >>");
  objects.push("<< /Type /XObject /Subtype /Image /Width "+canvas.width+" /Height "+canvas.height+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter [/ASCIIHexDecode /DCTDecode] /Length "+hex.length+" >>\nstream\n"+hex+"\nendstream");
  const stream="q\n"+W+" 0 0 "+H+" 0 0 cm\n/Im0 Do\nQ\n";
  objects.push("<< /Length "+stream.length+" >>\nstream\n"+stream+"endstream");
 }
 objects[1]="<< /Type /Pages /Kids ["+pageIds.map(id=>id+" 0 R").join(" ")+"] /Count "+pageIds.length+" >>";
 let pdf="%PDF-1.4\n",offsets=[0];objects.forEach((o,i)=>{offsets.push(pdf.length);pdf+=(i+1)+" 0 obj\n"+o+"\nendobj\n";});
 const start=pdf.length;pdf+="xref\n0 "+offsets.length+"\n0000000000 65535 f \n"+offsets.slice(1).map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+start+"\n%%EOF\n";
 return new Blob([pdf],{type:"application/pdf"});
}
async function create(items,language,sender="",message=""){
 if(!items.length)throw Error("No experiences selected");
 const photos=await Promise.all(photosFor(items).map(async g=>({g,img:await loadPhoto(g)})));
 // Four per card; a separate final card for long dedications if necessary.
 const chunks=[];for(let i=0;i<items.length;i+=4)chunks.push(items.slice(i,i+4));
 if((message.length>150||message.split(/\n/).length>4)&&chunks.at(-1).length>2){const tail=chunks.at(-1).splice(2);chunks.push(tail);}
 const paragraphs=message.replace(/\r/g,"").split("\n").map(s=>s.trim()).filter(Boolean);const safeMessage=paragraphs.length<=3?paragraphs.join("\n"):[...paragraphs.slice(0,2),paragraphs.slice(2).join(" ")].join("\n");
 function draw(p){return pdfFromCanvases(chunks.map((chunk,i)=>paintPage(chunk,items,p,language,sender,safeMessage,i,chunks.length)));}
 try{return draw(photos);}catch(e){return draw([]);}
}
window.TravelVoucher={create,copy,category,themeFor};
})();