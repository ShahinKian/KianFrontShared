import {nativeEngine,type PlaybackEngine,type EngineContext} from "./engine";
import {safeMediaUrl} from "./model";
import {qualityLabel} from "./quality";
const aborted=()=>new Error("Playback attachment cancelled");
export const adaptiveEngine:PlaybackEngine={
 name:"adaptive",
 supports(element,source){return safeMediaUrl(source.url)&&!source.protected&&(source.protocol==="file"?nativeEngine.supports(element,source):source.protocol==="hls"||source.protocol==="dash")},
 async attach(context){const {element,source,signal}=context;if(signal.aborted||!this.supports(element,source))throw aborted();if(source.protocol==="file"||(source.protocol==="hls"&&nativeEngine.supports(element,source)))return nativeEngine.attach(context);return source.protocol==="hls"?attachHls(context):attachDash(context)}
};
async function attachHls({element,source,signal,onFatal,onQuality}:EngineContext){
 const {default:Hls}=await import("hls.js");if(signal.aborted)throw aborted();if(!Hls.isSupported())throw Error("HLS unavailable");
 const hls=new Hls({enableWorker:true,capLevelToPlayerSize:true,debug:false});
 let disposed=false,recovered=false,selected="auto";
 const stop=()=>{if(disposed)return;disposed=true;signal.removeEventListener("abort",stop);hls.destroy();onQuality?.(null)};
 signal.addEventListener("abort",stop,{once:true});
 const publish=()=>{if(disposed)return;onQuality?.({selected,options:[{id:"auto",label:"خودکار"},...hls.levels.map((l,i)=>({id:String(i),label:qualityLabel(l.height,l.bitrate)}))],select(id){if(disposed)return;const n=Number(id);if(id!=="auto"&&(!Number.isInteger(n)||n<0||n>=hls.levels.length))return;hls.currentLevel=id==="auto"?-1:n;selected=id;publish()}})};
 hls.on(Hls.Events.MANIFEST_PARSED,publish);
 hls.on(Hls.Events.ERROR,(_event,data)=>{if(disposed||!data.fatal)return;if(data.type===Hls.ErrorTypes.MEDIA_ERROR&&!recovered){recovered=true;hls.recoverMediaError();return}onFatal?.("خطای پخش HLS؛ منبع یا ارتباط را بررسی کنید.");stop()});
 try{hls.attachMedia(element);hls.loadSource(source.url);return stop}catch(e){stop();throw e}
}
// Narrow runtime contract isolates the compiled Shaka distribution from application types.
type Variant={id:number;height?:number|null;bandwidth?:number;active?:boolean};
type ShakaInstance={attach:(el:HTMLMediaElement)=>Promise<void>;load:(url:string)=>Promise<void>;destroy:()=>Promise<void>;configure:(config:unknown)=>boolean;getVariantTracks:()=>Variant[];selectVariantTrack:(track:Variant,clearBuffer?:boolean)=>void;addEventListener:(name:string,handler:EventListener)=>void};
type ShakaModule={polyfill:{installAll:()=>void};Player:{new():ShakaInstance;isBrowserSupported:()=>boolean}};
async function attachDash({element,source,signal,onFatal,onQuality}:EngineContext){
 const imported=await import("shaka-player/dist/shaka-player.compiled.js");const shaka=(imported.default??imported) as unknown as ShakaModule;if(signal.aborted)throw aborted();shaka.polyfill.installAll();if(!shaka.Player.isBrowserSupported())throw Error("DASH unavailable");
 const player=new shaka.Player();let disposed=false,selected="auto";
 const stop=()=>{if(disposed)return;disposed=true;signal.removeEventListener("abort",stop);onQuality?.(null);void player.destroy().catch(()=>{})};
 signal.addEventListener("abort",stop,{once:true});
 const publish=()=>{if(disposed)return;const tracks=player.getVariantTracks();onQuality?.({selected,options:[{id:"auto",label:"خودکار"},...tracks.map(t=>({id:String(t.id),label:qualityLabel(t.height??0,t.bandwidth??0)}))],select(id){if(disposed)return;if(id==="auto"){player.configure({abr:{enabled:true}})}else{const t=player.getVariantTracks().find(x=>String(x.id)===id);if(!t)return;player.configure({abr:{enabled:false}});player.selectVariantTrack(t,true)}selected=id;publish()}})};
 player.addEventListener("error",event=>{const detail=(event as CustomEvent<{severity?:number}>).detail;if(!disposed&&detail?.severity===2){onFatal?.("خطای پخش DASH؛ منبع یا ارتباط را بررسی کنید.");stop()}});
 player.addEventListener("trackschanged",publish);
 try{await player.attach(element);if(signal.aborted||disposed)throw aborted();await player.load(source.url);if(signal.aborted||disposed)throw aborted();publish();return stop}catch(e){stop();throw e}
}
