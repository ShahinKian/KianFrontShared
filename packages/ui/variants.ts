export const buttonVariants=["default","primary","secondary","danger","ghost"] as const;
export const sizes=["sm","md","lg"] as const;
export const tones=["neutral","success","warning","danger","info"] as const;
export type ButtonVariant=typeof buttonVariants[number];
export type Size=typeof sizes[number];
export type Tone=typeof tones[number];
export function buttonClasses(variant:ButtonVariant="default",size:Size="md",className=""){return ["k-button",variant!=="default"?"k-button--"+variant:"",size!=="md"?"k-button--"+size:"",className].filter(Boolean).join(" ")}
export function safePercent(value:number,max=100){return Number.isFinite(value)&&Number.isFinite(max)&&max>0?Math.max(0,Math.min(100,value/max*100)):0}
