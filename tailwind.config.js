/** @type {import('tailwindcss').Config} */
const {brand}=require('./app/design/tokens.json');
// Derive the historical utility ramp from the single upstream brand; no independent colors.
const rgb=hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16));
const mix=(a,b,p)=>'#'+rgb(a).map((v,i)=>Math.round(v*p+rgb(b)[i]*(1-p)).toString(16).padStart(2,'0')).join('');
const steps=[50,100,200,300,400,500,600,700,800,900,950];
const weights=[.08,.15,.28,.44,.60,.78,1,.87,.72,.57,.42];
const koaTeal=Object.fromEntries(steps.map((n,i)=>[n,mix(brand.primary,i<6?brand.onPrimary:brand.contrastInk,weights[i])]));
module.exports={content:['./app/**/*.{js,jsx,ts,tsx,md,mdx}','./components/**/*.{js,jsx,ts,tsx}'],theme:{extend:{colors:{primary:brand.primary,blue:koaTeal,sky:koaTeal,cyan:koaTeal,indigo:koaTeal},fontFamily:{sans:['var(--koa-font-ui)'],serif:['var(--koa-font-ui)']}}},plugins:[require('@tailwindcss/typography')]};
