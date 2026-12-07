export type DrmSystem="Widevine"|"PlayReady"|"FairPlay";
export type DrmConfig={system:DrmSystem;licenseUrl:string;certificateUrl?:string};
export const keySystems:Record<DrmSystem,string>={Widevine:"com.widevine.alpha",PlayReady:"com.microsoft.playready",FairPlay:"com.apple.fps"};
// Only application-owned same-origin routes may receive license challenges.
export function validDrm(config:DrmConfig|undefined,protocol:string):config is DrmConfig{if(!config||!Object.hasOwn(keySystems,config.system))return false;const path=(v:unknown)=>typeof v==="string"&&/^\/api\/playback\/[a-zA-Z0-9/_-]+$/.test(v)&&!v.includes("//");return path(config.licenseUrl)&&(config.system==="FairPlay"?protocol==="hls"&&path(config.certificateUrl):protocol==="dash"&&!config.certificateUrl)}
export function drmConfiguration(config:DrmConfig){const key=keySystems[config.system];return {drm:{servers:{[key]:config.licenseUrl},preferredKeySystems:[key],advanced:{[key]:{...(config.certificateUrl?{serverCertificateUri:config.certificateUrl}:{}),persistentStateRequired:false,distinctiveIdentifierRequired:false,sessionType:"temporary"}}}}}
