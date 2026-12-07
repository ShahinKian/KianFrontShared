import {safeMediaUrl,sourceSupported,type PlayerSource} from "./model";
export type EngineContext={element:HTMLMediaElement;source:PlayerSource;signal:AbortSignal;onFatal?:(message:string)=>void;onQuality?:(quality:QualityControl|null)=>void;onAudio?:(control:QualityControl|null)=>void;onText?:(control:QualityControl|null)=>void};
export type QualityOption={id:string;label:string};
export type QualityControl={options:QualityOption[];selected:string;select:(id:string)=>void};
export interface PlaybackEngine { readonly name:string; supports(element:HTMLMediaElement,source:PlayerSource):boolean; attach(context:EngineContext):Promise<()=>void> }
export const nativeEngine:PlaybackEngine={
 name:"native",
 supports:(element,source)=>sourceSupported(source,mime=>element.canPlayType(mime)),
 async attach({element,source,signal}){if(signal.aborted||!safeMediaUrl(source.url)||!this.supports(element,source))throw Error("Unsupported source");element.src=source.url;element.load();return ()=>{element.pause();element.removeAttribute("src");element.load()}}
};
