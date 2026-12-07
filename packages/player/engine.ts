import {safeMediaUrl,sourceSupported,type PlayerSource} from "./model";
export type EngineContext={element:HTMLMediaElement;source:PlayerSource;signal:AbortSignal;onFatal?:(message:string)=>void;onQuality?:(quality:QualityControl|null)=>void;onAudio?:(control:QualityControl|null)=>void;onText?:(control:QualityControl|null)=>void};
export type QualityOption={id:string;label:string};
export type QualityControl={options:QualityOption[];selected:string;select:(id:string)=>void};
export interface PlaybackEngine { readonly name:string; supports(element:HTMLMediaElement,source:PlayerSource):boolean; attach(context:EngineContext):Promise<()=>void> }
import {attachmentOwners} from "./ownership";
const owners=attachmentOwners<HTMLMediaElement>();
export const nativeEngine:PlaybackEngine={
 name:"native",
 supports:(element,source)=>sourceSupported(source,mime=>element.canPlayType(mime)),
 async attach({element,source,signal}){if(signal.aborted||!safeMediaUrl(source.url)||!this.supports(element,source))throw Error("Unsupported source");const release=owners.claim(element);let stopped=false;const stop=()=>{if(stopped)return;stopped=true;signal.removeEventListener("abort",stop);if(!release())return;element.pause();element.removeAttribute("src");element.load()};signal.addEventListener("abort",stop,{once:true});try{element.src=source.url;element.load();return stop}catch(error){stop();throw error}}
};
