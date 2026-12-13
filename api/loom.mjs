function score(answers,a){
const points=answers.map(([v,s],n)=>(v===n?15:0)+(s===n+1?10:0))
return {points,total:points.reduce((x,y)=>x+y,a===0?25:0),transfer:a===0}
}
export default function handler(req,res){
res.setHeader('Cache-Control','no-store')
if(req.method!=='POST')return res.status(405).end()
const {answers,a}=req.body||{}
if(!Array.isArray(answers)||answers.length!==3||!answers.every(p=>Array.isArray(p)&&p.length===2&&[0,1,2].includes(p[0])&&[0,1,2,3].includes(p[1]))||![0,1,2].includes(a))return res.status(400).end()
return res.status(200).json(score(answers,a))
}
