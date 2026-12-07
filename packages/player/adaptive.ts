import {nativeEngine,type PlaybackEngine,type EngineContext} from "./engine";
import {safeMediaUrl} from "./model";
import {validDrm,drmConfiguration,keySystems} from "./drm";
import {qualityLabel} from "./quality";
const aborted=()=>new Error("Playback attachment cancelled");
export const adaptiveEngine:PlaybackEngine={
 name:"adaptive",
 supports(element,source){return safeMediaUrl(source.url)&&(source.protected?validDrm(source.drm,source.protocol):!source.drm&&(source.protocol==="file"?nativeEngine.supports(element,source):source.protocol==="hls"||source.protocol==="dash"))},
 async attach(context){const {element,source,signal}=context;if(signal.aborted||!this.supports(element,source))throw aborted();if(source.protected)return attachDash(context);if(source.protocol==="file"||(source.protocol==="hls"&&nativeEngine.supports(element,source)))return nativeEngine.attach(context);return source.protocol==="hls"?attachHls(context):attachDash(context)}
};
async function attachHls({element,source,signal,onFatal,onQuality,onAudio,onText}:EngineContext){
 const {default:Hls}=await import("hls.js");if(signal.aborted)throw aborted();if(!Hls.isSupported())throw Error("HLS unavailable");
 const hls=new Hls({enableWorker:true,capLevelToPlayerSize:true,debug:false});
 let disposed=false,recovered=false,selected="auto";
 const stop=()=>{if(disposed)return;disposed=true;signal.removeEventListener("abort",stop);hls.destroy();onQuality?.(null);onAudio?.(null);onText?.(null)};
 signal.addEventListener("abort",stop,{once:true});
 const publish=()=>{if(disposed)return;onQuality?.({selected,options:[{id:"auto",label:"خودکار"},...hls.levels.map((l,i)=>({id:String(i),label:qualityLabel(l.height,l.bitrate)}))],select(id){if(disposed)return;const n=Number(id);if(id!=="auto"&&(!Number.isInteger(n)||n<0||n>=hls.levels.length))return;hls.currentLevel=id==="auto"?-1:n;selected=id;publish()}})};
 const publishTracks=()=>{if(disposed)return;onAudio?.({selected:String(hls.audioTrack),options:hls.audioTracks.map((t,i)=>({id:String(i),label:t.name||t.lang||String(i+1)})),select(id){const n=Number(id);if(!disposed&&Number.isInteger(n)&&n>=0&&n<hls.audioTracks.length){hls.audioTrack=n;publishTracks()}}});onText?.({selected:String(hls.subtitleTrack),options:[{id:"-1",label:"خاموش"},...hls.subtitleTracks.map((t,i)=>({id:String(i),label:t.name||t.lang||String(i+1)}))],select(id){const n=Number(id);if(!disposed&&Number.isInteger(n)&&n>=-1&&n<hls.subtitleTracks.length){hls.subtitleTrack=n;hls.subtitleDisplay=n>=0;publishTracks()}}})};
 hls.on(Hls.Events.MANIFEST_PARSED,()=>{publish();publishTracks()});hls.on(Hls.Events.AUDIO_TRACKS_UPDATED,publishTracks);hls.on(Hls.Events.AUDIO_TRACK_SWITCHED,publishTracks);hls.on(Hls.Events.SUBTITLE_TRACKS_UPDATED,publishTracks);hls.on(Hls.Events.SUBTITLE_TRACK_SWITCH,publishTracks);
 hls.on(Hls.Events.ERROR,(_event,data)=>{if(disposed||!data.fatal)return;if(data.type===Hls.ErrorTypes.MEDIA_ERROR&&!recovered){recovered=true;hls.recoverMediaError();return}onFatal?.("خطای پخش HLS؛ منبع یا ارتباط را بررسی کنید.");stop()});
 try{hls.attachMedia(element);hls.loadSource(source.url);return stop}catch(e){stop();throw e}
}
// Narrow runtime contract isolates the compiled Shaka distribution from application types.
type Variant={id:number;height?:number|null;bandwidth?:number;active?:boolean;language?:string;label?:string|null};
type ShakaText={id:number;language:string;label?:string|null;active:boolean};
type Network={registerRequestFilter:(fn:(type:number,request:{uris:string[];headers:Record<string,string>})=>void)=>void};
type ShakaInstance={attach:(el:HTMLMediaElement)=>Promise<void>;load:(url:string)=>Promise<void>;destroy:()=>Promise<void>;configure:(config:unknown)=>boolean;getVariantTracks:()=>Variant[];getTextTracks:()=>ShakaText[];selectTextTrack:(track:ShakaText)=>void;setTextTrackVisibility:(visible:boolean)=>void;isTextTrackVisible:()=>boolean;selectAudioLanguage:(language:string)=>void;getNetworkingEngine:()=>Network|null;keySystem:()=>string;selectVariantTrack:(track:Variant,clearBuffer?:boolean)=>void;addEventListener:(name:string,handler:EventListener)=>void};
type ShakaModule={polyfill:{installAll:()=>void};net:{NetworkingEngine:{RequestType:{LICENSE:number}}};Player:{new():ShakaInstance;isBrowserSupported:()=>boolean}};
async function attachDash({element,source,signal,onFatal,onQuality,onAudio,onText}:EngineContext){
 const imported=await import("shaka-player/dist/shaka-player.compiled.js");const shaka=(imported.default??imported) as unknown as ShakaModule;if(signal.aborted)throw aborted();shaka.polyfill.installAll();if(!shaka.Player.isBrowserSupported())throw Error("DASH unavailable");
 const player=new shaka.Player();let disposed=false,selected="auto";
 const stop=()=>{if(disposed)return;disposed=true;signal.removeEventListener("abort",stop);onQuality?.(null);onAudio?.(null);onText?.(null);void player.destroy().catch(()=>{})};
 signal.addEventListener("abort",stop,{once:true});
 const publish=()=>{if(disposed)return;const tracks=player.getVariantTracks();onQuality?.({selected,options:[{id:"auto",label:"خودکار"},...tracks.map(t=>({id:String(t.id),label:qualityLabel(t.height??0,t.bandwidth??0)}))],select(id){if(disposed)return;if(id==="auto"){player.configure({abr:{enabled:true}})}else{const t=player.getVariantTracks().find(x=>String(x.id)===id);if(!t)return;player.configure({abr:{enabled:false}});player.selectVariantTrack(t,true)}selected=id;publish()}})};
 const publishTracks=()=>{if(disposed)return;const variants=player.getVariantTracks(),languages=[...new Set(variants.map(t=>t.language).filter((x):x is string=>Boolean(x)))];onAudio?.({selected:variants.find(t=>t.active)?.language??languages[0]??"",options:languages.map(l=>({id:l,label:l})),select(id){if(!disposed&&languages.includes(id)){player.selectAudioLanguage(id);publishTracks()}}});const texts=player.getTextTracks();onText?.({selected:player.isTextTrackVisible()?String(texts.find(t=>t.active)?.id??-1):"-1",options:[{id:"-1",label:"خاموش"},...texts.map(t=>({id:String(t.id),label:t.label||t.language}))],select(id){if(disposed)return;if(id==="-1")player.setTextTrackVisibility(false);else{const t=player.getTextTracks().find(x=>String(x.id)===id);if(!t)return;player.selectTextTrack(t);player.setTextTrackVisibility(true)}publishTracks()}})};
 player.addEventListener("error",event=>{const detail=(event as CustomEvent<{severity?:number}>).detail;if(!disposed&&detail?.severity===2){onFatal?.("خطای پخش DASH؛ منبع یا ارتباط را بررسی کنید.");stop()}});
 player.addEventListener("trackschanged",()=>{publish();publishTracks()});player.addEventListener("variantchanged",publishTracks);player.addEventListener("textchanged",publishTracks);
 try{await player.attach(element);if(signal.aborted||disposed)throw aborted();if(source.protected){if(!validDrm(source.drm,source.protocol))throw Error("Invalid DRM configuration");const config=source.drm;if(!player.configure(drmConfiguration(config)))throw Error("DRM configuration rejected");const network=player.getNetworkingEngine();if(!network)throw Error("DRM network unavailable");network.registerRequestFilter((type,request)=>{if(type!==shaka.net.NetworkingEngine.RequestType.LICENSE)return;const expected=new URL(config.licenseUrl,location.origin).href;if(request.uris.length!==1||new URL(request.uris[0],location.origin).href!==expected)throw Error("Unexpected license destination");request.headers["Content-Type"]="application/octet-stream"})}await player.load(source.url);if(signal.aborted||disposed)throw aborted();if(source.protected&&(!source.drm||player.keySystem()!==keySystems[source.drm.system]))throw Error("Expected DRM key system not active");publish();publishTracks();return stop}catch(e){stop();throw e}
}
