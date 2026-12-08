export const locales=["fa-IR","en-US","ar-SA"] as const;
export type Locale=typeof locales[number];
export const calendars=["persian","gregory","islamic-umalqura"] as const;
export type Calendar=typeof calendars[number];
export type Preferences={locale:Locale;calendar:Calendar;timeZone:string};
export const defaults:Preferences={locale:"fa-IR",calendar:"persian",timeZone:"Asia/Tehran"};
export function isLocale(v:unknown):v is Locale{return typeof v==="string"&&(locales as readonly string[]).includes(v)}
export function isCalendar(v:unknown):v is Calendar{return typeof v==="string"&&(calendars as readonly string[]).includes(v)}
export function isZone(v:unknown):v is string{if(typeof v!=="string"||v.length>80||! /^[A-Za-z0-9_+/-]+$/.test(v))return false;try{new Intl.DateTimeFormat("en",{timeZone:v});return true}catch{return false}}
export function preferences(v:unknown):Preferences{const x=v&&typeof v==="object"?v as Record<string,unknown>:{};return {locale:isLocale(x.locale)?x.locale:defaults.locale,calendar:isCalendar(x.calendar)?x.calendar:defaults.calendar,timeZone:isZone(x.timeZone)?x.timeZone:defaults.timeZone}}
export const direction=(locale:Locale)=>locale==="en-US"?"ltr":"rtl";
export function formatDate(value:string|number|Date,p:Preferences){const d=new Date(value);return Number.isFinite(d.getTime())?new Intl.DateTimeFormat(p.locale,{calendar:p.calendar,timeZone:p.timeZone,dateStyle:"medium",timeStyle:"short"}).format(d):"—"}
export function formatNumber(value:number,p:Preferences){return Number.isFinite(value)?new Intl.NumberFormat(p.locale,{maximumFractionDigits:4}).format(value):"—"}
export function formatCurrency(value:number,currency:string,p:Preferences){if(!Number.isFinite(value)||! /^[A-Z]{3}$/.test(currency))return "—";try{return new Intl.NumberFormat(p.locale,{style:"currency",currency}).format(value)}catch{return "—"}}
