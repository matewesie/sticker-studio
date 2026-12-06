/* Sticker Studio printer driver
   For YHK-xxxx / X6 mini thermal printers (the ones that use the WalkPrint app).

   What we learned while getting the X6 working (Dec 2026):
   - In Chrome on Android the X6 only works over Bluetooth Low Energy (ISSC service 49535343-…).
   - It speaks receipt-printer (ESC/POS style) commands:
       1D 49 F0 nn   darkness (20 light, 25 medium, 30 dark)
       1B 40         reset
       1D 76 30 00 xL xH yL yH <bits>   raster picture (GS v 0), 1 bit per dot, leftmost dot = highest bit, 1 = black
       0A            feed one line
   - Over BLE it prints ONLY the first row of each GS v 0 command, so we send one row per packet
     and wait for the printer to acknowledge each write. (Thanks to github.com/SiarheiLazakovich/yhk-label-studio.)
   - The print head is 384 dots (48 mm) wide, 8 dots per mm.                                              */
(function(){
'use strict';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const u8=(...a)=>new Uint8Array(a);

const BLE_CANDIDATES=[ // [service, writeCharacteristic]
  ['49535343-fe7d-4ae5-8fa9-9fafd205e455','49535343-8841-43f4-a8d4-ecbe34729bb3'], // YHK / WalkPrint printers (X6)
  ['0000ff00-0000-1000-8000-00805f9b34fb','0000ff02-0000-1000-8000-00805f9b34fb'],
  ['0000ae30-0000-1000-8000-00805f9b34fb','0000ae01-0000-1000-8000-00805f9b34fb'],
  ['000018f0-0000-1000-8000-00805f9b34fb','00002af1-0000-1000-8000-00805f9b34fb'],
  ['e7810a71-73ae-499d-8c15-faa9aef0c3f2','bef8d6c9-9c21-4c9e-b632-bd58c1009f9f'],
  ['0000fee7-0000-1000-8000-00805f9b34fb','0000fec7-0000-1000-8000-00805f9b34fb'],
  ['0000ffe0-0000-1000-8000-00805f9b34fb','0000ffe1-0000-1000-8000-00805f9b34fb'],
  ['0000fff0-0000-1000-8000-00805f9b34fb','0000fff2-0000-1000-8000-00805f9b34fb'],
];

let link=null; // {kind, ble, write(Uint8Array), close()}
const listeners=new Set();
function emit(){ listeners.forEach(f=>{ try{ f(link); }catch(_){ } }); }

function friendly(msg,err){ const e=new Error(msg); if(err){ e.name=err.name; e.detail=err.message; } return e; }

async function connectBle(){
  if(!navigator.bluetooth) throw friendly('This browser can’t use Bluetooth printers. Please open Sticker Studio in Google Chrome.');
  let dev;
  try{
    dev=await navigator.bluetooth.requestDevice({
      filters:[{services:[BLE_CANDIDATES[0][0]]},{namePrefix:'YHK'},{namePrefix:'X6'}],
      optionalServices:BLE_CANDIDATES.map(c=>c[0])});
  }catch(err){
    if(err.name==='NotFoundError') throw friendly('No printer was chosen. Make sure the printer is switched on and close the WalkPrint app, then try again.');
    throw friendly('Bluetooth didn’t start. Check that Bluetooth (and on Android, Location) is switched on.',err);
  }
  const gatt=await dev.gatt.connect();
  let ch=null;
  for(const [s,c] of BLE_CANDIDATES){
    try{ const svc=await gatt.getPrimaryService(s); ch=await svc.getCharacteristic(c); break; }catch(_){ }
  }
  if(!ch){
    for(const [s] of BLE_CANDIDATES){ try{ const svc=await gatt.getPrimaryService(s);
      for(const c of await svc.getCharacteristics()){ if(c.properties.write||c.properties.writeWithoutResponse){ ch=c; break; } } }catch(_){ } if(ch) break; }
  }
  if(!ch){ gatt.disconnect(); throw friendly('Connected to “'+(dev.name||'printer')+'” but couldn’t find where to send the sticker.'); }
  dev.addEventListener('gattserverdisconnected',()=>{ if(link&&link.dev===dev){ link=null; emit(); } });
  const noResp=!ch.properties.write; // with-response writes are slower but nothing gets lost
  return { kind:'Bluetooth', name:dev.name||'Printer', ble:true, dev,
    async write(bytes){ const CH=noResp?100:180; for(let i=0;i<bytes.length;i+=CH){ const part=bytes.slice(i,i+CH);
      if(noResp){ await ch.writeValueWithoutResponse(part); await sleep(25); } else await ch.writeValueWithResponse(part); } },
    async close(){ try{ gatt.disconnect(); }catch(_){ } } };
}

async function connectSerial(){
  if(!('serial' in navigator)) throw friendly('Classic Bluetooth isn’t available in this browser. Switch back to the normal connection.');
  const SPP='00001101-0000-1000-8000-00805f9b34fb';
  let port;
  try{ port=await navigator.serial.requestPort({allowedBluetoothServiceClassIds:[SPP]}); }
  catch(err){ if(err.name==='NotFoundError') throw friendly('No printer was found with Classic Bluetooth. The X6 uses the normal connection, so switch back to that.'); throw err; }
  try{ await port.open({baudRate:115200}); }
  catch(err){ throw friendly('Found the printer but couldn’t open it. Close the WalkPrint app, switch the printer off and on, and try again.',err); }
  const writer=port.writable.getWriter();
  return { kind:'Classic Bluetooth', name:'Printer', ble:false,
    async write(bytes){ for(let i=0;i<bytes.length;i+=512){ await writer.write(bytes.slice(i,i+512)); await sleep(15); } },
    async close(){ try{ writer.releaseLock(); await port.close(); }catch(_){ } } };
}

/* One sticker: {bits, bpr, H}. opts: {density, feed} */
async function printRaster({bits,bpr,H},opts,onRow){
  const dens=Number(opts.density)||25;
  await link.write(u8(0x1D,0x49,0xF0,dens)); await sleep(80); // darkness
  await link.write(u8(0x1B,0x40)); await sleep(80);           // reset
  const BAND=link.ble?1:256; // BLE: one row per packet (see notes at top)
  for(let y=0;y<H;y+=BAND){
    const rows=Math.min(BAND,H-y);
    const head=u8(0x1D,0x76,0x30,0x00, bpr&255, bpr>>8, rows&255, rows>>8);
    const body=bits.subarray(y*bpr,(y+rows)*bpr);
    const pkt=new Uint8Array(head.length+body.length); pkt.set(head); pkt.set(body,head.length);
    await link.write(pkt); if(!link.ble) await sleep(40);
    if(onRow && (y%8===0||y+rows>=H)) onRow((y+rows)/H);
  }
  const n=Number(opts.feed)||0;
  if(n) await link.write(new Uint8Array(n).fill(0x0A));
  await sleep(800);
}

window.Printer={
  get connected(){ return !!link; },
  get info(){ return link?{kind:link.kind,name:link.name}:null; },
  onChange(f){ listeners.add(f); },
  async connect(type){ if(link) await this.disconnect(); link = type==='serial'? await connectSerial() : await connectBle(); emit(); return link; },
  async disconnect(){ if(link){ const l=link; link=null; await l.close(); emit(); } },
  printRaster,
  // for tests
  _setLink(l){ link=l; emit(); },
};
})();
