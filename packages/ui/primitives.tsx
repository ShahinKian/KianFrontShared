import type {ComponentPropsWithoutRef,ReactNode} from "react";
export function Button({className="",type="button",...props}:ComponentPropsWithoutRef<"button">){return <button type={type} className={"k-button "+className} {...props}/>}
export function Card({className="",...props}:ComponentPropsWithoutRef<"div">){return <div className={"k-card "+className} {...props}/>}
export function EmptyState({title,description}:{title:string;description?:string}){return <div className="k-empty" role="status"><strong>{title}</strong>{description&&<p>{description}</p>}</div>}
export function Field({label,id,error,children}:{label:string;id:string;error?:string;children:ReactNode}){return <div className="k-field"><label htmlFor={id}>{label}</label>{children}{error&&<p id={id+"-error"} role="alert">{error}</p>}</div>}
