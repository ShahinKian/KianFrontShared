import type {DrmConfig} from "./drm";
export type MediaKind="audio"|"video";
export type Protocol="file"|"hls"|"dash";
export type PlayerSource={url:string;kind:MediaKind;protocol:Protocol;poster?:string;mimeType?:string;live?:boolean;protected?:boolean;drm?:DrmConfig};
export type Track={url:string;language:string;label:string;kind?:"subtitles"|"captions";default?:boolean};
export type PlayerState={phase:"idle"|"loading"|"ready"|"playing"|"paused"|"buffering"|"ended"|"error";position:number;duration:number|null;volume:number;muted:boolean;rate:number;error:string|null};
export type Progress={position:number;duration:number|null;ended:boolean};
export const initialState:PlayerState={phase:"idle",position:0,duration:null,volume:1,muted:false,rate:1,error:null};
export const rates=[0.5,0.75,1,1.25,1.5,1.75,2] as const;
export function safeSeconds(n:number){return Number.isFinite(n)&&n>=0?n:0}
export function durationOf(n:number){return Number.isFinite(n)&&n>0?n:null}
export function clamp(n:number,min:number,max:number){return Number.isFinite(n)?Math.min(max,Math.max(min,n)):min}
export function seekPosition(n:number,duration:number|null){return duration===null?null:clamp(n,0,duration)}
export function progressPercent(position:number,duration:number|null){return duration===null||duration<=0?0:clamp(position/duration*100,0,100)}
export function formatTime(seconds:number){const n=Math.floor(safeSeconds(seconds)),h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=n%60;return (h?h+":"+String(m).padStart(2,"0"):String(m))+":"+String(s).padStart(2,"0")}
export function safeMediaUrl(raw:string){try{if(typeof raw!=="string"||!raw||raw!==raw.trim()||/[\u0000-\u0020\u007f\\]/.test(raw))return false;if(raw.startsWith("/")&&!raw.startsWith("//"))return true;const u=new URL(raw);return !u.username&&!u.password&&!u.hash&&(u.protocol==="https:"||(u.protocol==="http:"&&["localhost","127.0.0.1","[::1]"].includes(u.hostname)))}catch{return false}}
export function sourceSupported(s:PlayerSource,canPlay:(mime:string)=>string){if(!safeMediaUrl(s.url)||s.protected)return false;if(s.protocol==="dash")return false;if(s.protocol==="hls")return Boolean(canPlay("application/vnd.apple.mpegurl")||canPlay("application/x-mpegURL"));return s.protocol==="file"&&(!s.mimeType||Boolean(canPlay(s.mimeType)))}
