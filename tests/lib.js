/* Testien apufunktiot: sovellus iframessa (390 px), painallukset data-action-attribuutein, valetietokanta (fetch korvattu). */
'use strict';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const T={win:null,doc:null,errors:[],calls:[],respond:()=>({status:200,body:'{"home":0,"away":0,"status":"live"}'})};

// Lataa sivun iframeen ja asentaa virheiden keruun sekä valetietokannan.
function load(src,frame){
  frame=frame||document.getElementById('app');
  return new Promise(res=>{
    frame.onload=()=>{
      const w=frame.contentWindow;T.win=w;T.doc=w.document;
      w.addEventListener('error',e=>T.errors.push('error: '+e.message));
      w.addEventListener('unhandledrejection',e=>T.errors.push('rejection: '+(e.reason&&e.reason.message||e.reason)));
      const ce=w.console.error.bind(w.console);w.console.error=(...a)=>{T.errors.push('console.error: '+a.join(' '));ce(...a);};
      w.fetch=(url,opt)=>{
        if(!/\/rest\/v1\/rpc\//.test(url))return fetch(url,opt);
        T.calls.push({url,headers:opt.headers,body:JSON.parse(opt.body)});
        const r=T.respond(url,opt);return Promise.resolve(new Response(r.body,{status:r.status}));
      };
      res(w);
    };
    frame.src=src;
  });
}
const $$=(sel)=>Array.from(T.doc.querySelectorAll(sel));
function el(sel){const e=T.doc.querySelector(sel);if(!e)throw new Error('ei löydy: '+sel);return e;}
async function act(action,data){
  let sel='[data-action="'+action+'"]';Object.entries(data||{}).forEach(([k,v])=>{sel+='[data-'+k+'="'+v+'"]';});
  el(sel).click();await sleep(30);
}
// Valitsee valintaikkunasta painikkeen, jonka teksti alkaa annetulla (pelinumero tai nimi).
async function pick(text){
  const b=$$('[data-action="pick"]').find(x=>x.textContent.trim().startsWith(text));
  if(!b)throw new Error('valintaa ei löydy: '+text+' / '+$$('[data-action="pick"]').map(x=>x.textContent).join(' | '));
  b.click();await sleep(30);
}
async function pickNumber(n){el('#numIn').value=n;el('form[data-form="num"] button[type=submit]').click();await sleep(30);}
async function confirm(){el('[data-action="askBtn"]').click();await sleep(30);}
const S=()=>T.win.eval('S');
const shiftClock=min=>T.win.eval('S.clock.at-='+(min*60000)+';save();tick()');
function tkLink(page,payload){
  const b=new TextEncoder().encode(JSON.stringify(payload));let s='';b.forEach(x=>{s+=String.fromCharCode(x);});
  return page+'#tk='+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
const PAYLOAD={v:1,sport:'football',
  game:{id:'11111111-2222-3333-4444-555555555555',label:'TESTI-cup · P12 · Lohko A',court:'Kenttä 1',start:'2027-05-01T09:00:00Z'},
  home:{name:'TESTI Kotka',color:'#0057b8',players:[{no:'4',name:'Testi Neljä'},{no:'10',name:'<img src=x onerror=alert(1)>'},{no:'abc',name:'Väärä'}]},
  away:{name:'TESTI Haukka',color:'javascript:alert(1)',players:[{no:'9',name:'Testi Yhdeksän'},{no:'00',name:'Testi Nolla'}]},
  rules:{periods:2,periodMin:20,breakMin:5,otMin:5,tie:'et_pk',onField:11},
  officials:{referees:[{id:'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',name:'Testi Tuomari'}]},
  back:'https://example.invalid/#/admin/t/x?tab=results&game=1',
  live:{url:'https://example.supabase.co',key:'anon-key-1234567890',game:'11111111-2222-3333-4444-555555555555',token:'ab'.repeat(32)}};
