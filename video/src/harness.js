/* 把真實 demo 介面放進 iframe，並提供逐格控制 */
(function(root){
  root.loadFrame=(el,src)=>new Promise(ok=>{ el.onload=()=>ok(el.contentWindow); el.src=src; });
  root.ev=(w,code)=>w.eval(code);
  root.PARTY={
    async open(el,{occ='wedding',tpl='forest',game='cards',view='wall',seed=7}={}){
      const w=await loadFrame(el,`gen/party.html?full=1&occ=${occ}&tpl=${tpl}&game=${game}&view=${view}&seed=${seed}`);
      w.QRURL=new URL('gen/qr-party.svg',location.href).href;
      ev(w,`S.sound=false;S.sim=false;S.auto=false; for(const k of ['forest','minimal','retro','classic','logistics','tech']) qrCache[k]=QRURL; S.me={name:'小芸',table:'8',side:null,dept:null};`);
      await w.document.fonts.ready; await new Promise(r=>setTimeout(r,120)); return w;
    },
    // 用示範編輯器真正的相框／標章／貼紙程式合成照片
    comp(w,kind,frame,items){ w.__src=PHOTO.make(kind,960,1200); w.__items=items||[]; w.__frame=frame;
      return ev(w,`(()=>{const E=newEd(__src,S.me.name); E.frame=__frame; E.stickers=__items.map(o=>Object.assign({s:1,r:0},o)); return compToURL(E,1080,.93);})()`); }
  };
})(window);
