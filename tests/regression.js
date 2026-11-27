// Test de non-régression : vérifie que les chiffres publiés dans la page et le README restent vrais,
// et que les règles de la méthode sont respectées (mêmes règles pour tous, monotonie, pas de valeur absurde).
// Usage : node tests/regression.js (nécessite playwright et index.html construit)
const {chromium}=require('playwright');
const path=require('path');
(async()=>{
  const br=await chromium.launch(); const pg=await br.newPage();
  await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
  await pg.goto('file://'+path.resolve(__dirname,'../index.html'));
  const out=await pg.evaluate(()=>{
    const B=o=>Object.assign({},BASE0,PRESETS.central,o||{});
    const sim=(id,o,mode)=>simulate(CANDS0.find(p=>p.id===id),mode||"credible",B(o));
    const sq=sim("statu"), ids=CANDS0.filter(p=>!p.fictif&&!p.gov).map(p=>p.id), r={};
    for(const id of ids) r[id]=sim(id);
    const y=t=>t-2025, checks=[];
    const near=(lab,v,lo,hi)=>checks.push([lab,v,v>=lo&&v<=hi,lo+" à "+hi]);
    const ok=(lab,c)=>checks.push([lab,"",!!c,"vrai"]);
    // repères du statu quo (calage)
    near("Dette 2030 statu quo (comité d'experts ≈ 130)",sq.debt[y(2030)],126,135);
    near("Dette 2036 statu quo (Commission 144, Haut-commissariat 140 en 2035, à taux stables)",sq.debt[y(2036)],140,156);
    near("OAT 10 ans 2027",BASE0.mktReal+sq.infl[y(2027)]+sq.spread[y(2027)],4.6,5.4);
    near("Croissance 2026-2028, budget 2027 compris (Banque de France 0,4/0,9/1,2 ; OFCE 2027 : 0,5 ; Insee 27/11/2026 : acquis 2026 de 0,1)",(sq.growth[1]+sq.growth[2]+sq.growth[3])/3,0.5,1.0);
    // efforts retenus publiés (README et Méthode)
    const eff={melenchon:-1.9,lepen:0.1,philippe:-0.2,glucksmann:-2.0,retailleau:0.3,attal:-0.8,lisnard:-2.8};
    for(const id in eff) near("Effort retenu "+id,r[id].progFull,eff[id]-0.1,eff[id]+0.1);
    // conclusions robustes (analyse de sensibilité)
    const pov=ids.filter(i=>i!=="statu").map(i=>[i,r[i].pov[y(2032)]]).sort((a,b)=>a[1]-b[1]);
    ok("Pauvreté 2032 la plus basse : Mélenchon",pov[0][0]==="melenchon");
    ok("Pauvreté 2032 la plus haute : Philippe ou Retailleau",["philippe","retailleau"].includes(pov[pov.length-1][0]));
    const rs={}; for(const id of ids) rs[id]=sim(id,{premEndo:1,noCrisis:0}); // crises affichées : la prime de risque monte avec la dette et franchit le seuil
    const cr=ids.filter(i=>i!=="statu").map(i=>[i,rs[i].crisis||2047]).sort((a,b)=>b[1]-a[1]);
    ok("Crise la plus tardive, crises affichées : Philippe ou Retailleau",["philippe","retailleau"].includes(cr[0][0]));
    // audit du 3 novembre 2026 : calage sur les sources officielles
    // risque d'érosion démocratique (13 novembre 2026)
    near("Risque d'érosion démocratique 2036, statu quo (modèle V-Dem 1990-2020)",sq.demRisk[y(2036)],15,25);
    ok("Risque d'érosion : cumulé, donc jamais en baisse",ids.every(i=>r[i].demRisk.every((v,k,a)=>k===0||v>=a[k-1]-1e-9)));
    ok("Risque d'érosion 2036 : Le Pen, Retailleau et Lisnard au-dessus du statu quo, Glucksmann en dessous",["lepen","retailleau","lisnard"].every(i=>r[i].demRisk[y(2036)]>sq.demRisk[y(2036)])&&r.glucksmann.demRisk[y(2036)]<sq.demRisk[y(2036)]);
    ok("Tel qu'annoncé, les mesures notées restreint sur les trois critères franchissent le seuil",sim("lepen",null,"annonce").demRisk[y(2032)]===100);
    near("Déficit 2026 statu quo (PLF 2027 : 5,4 ; OFCE 5,5)",sq.def[y(2026)],5.3,5.6);
    near("Prélèvements obligatoires 2027, statu quo : budget 2027 compris (43,6 + ≈ 0,6)",sq.po[y(2027)],44.0,44.4);
    ok("Pouvoir d'achat par habitant : moins d'immigration ne le fait pas baisser à lui seul",(()=>{const P=CANDS0.find(p=>p.id==="statu");const a=simulate(Object.assign({},P,{migDelta:-100}),"credible",B()),b0=simulate(P,"credible",B());return a.pa.moy[y(2040)]>=b0.pa.moy[y(2040)]-0.3;})());
    near("Dette 2026 statu quo (PLF 2027 : 119,3)",sq.debt[y(2026)],118.9,119.9);
    near("Intérêts 2027 statu quo, % du PIB (PLF 2027 : 2,9 aux taux de septembre)",sq.def[y(2027)]-sq.prim[y(2027)],2.8,3.2);
    ok("Vieillissement net de ses contreparties limité (Haut-commissariat : +0,2 pt de 2025 à 2050) : solde primaire 2036 − 2030 < 0,5 hors défense",(()=>{const b=B({fiscalReact:0,crisisPrem:1e9,natoGap:0});const r=simulate(CANDS0.find(p=>p.id==="statu"),"credible",b);return r.prim[y(2036)]-r.prim[y(2030)]<0.5;})());
    ok("Réforme familiale neutre : la crédibilité ne s'applique pas d'un seul côté (Retailleau)",(()=>{const p=CANDS0.find(p=>p.id==="retailleau");const a=simulate(Object.assign({},p,{c:0.3}),"credible",B()),b=simulate(Object.assign({},p,{c:0.3,paMeasures:p.paMeasures.filter(m=>!m[6])}),"credible",B());return Math.abs(a.progFull-b.progFull)<0.01;})());
    // section 11 (défaut) : chiffres du texte fixe
    { const ml=CANDS0.find(p=>p.id==="melenchon"), st=CANDS0.find(p=>p.id==="statu"), avg=(r,k)=>{let t=0;for(let a=2027;a<=2046;a++)t+=r[k][y(a)];return t/20;};
      const Bd=rd=>Object.assign({},BASE0,PRESETS[rd],{noCrisis:0});
      const a=simulate(Object.assign({},ml,{defaut:0}),"credible",Bd("central")), d=simulate(Object.assign({},ml,{defaut:0.3}),"credible",Bd("central")), s0=simulate(st,"credible",Bd("central"));
      near("Défaut (section 11) : crise sans défaut, Mélenchon (texte : 2035)",a.crisis||0,2035,2035);
      near("Défaut (section 11) : crise du statu quo (texte : 2039)",s0.crisis||0,2039,2039);
      near("Défaut (section 11) : dette 2046 sans défaut (texte : 208)",a.debt[y(2046)],203,213);
      near("Défaut (section 11) : dette 2046 avec défaut (texte : 122)",d.debt[y(2046)],117,127);
      near("Défaut (section 11) : pauvreté moyenne sans défaut (texte : 15,5)",avg(a,"pov"),15.45,15.55);
      near("Défaut (section 11) : pauvreté moyenne avec défaut (texte : 15,9)",avg(d,"pov"),15.85,15.95);
      const al=simulate(Object.assign({},ml,{defaut:0}),"credible",Bd("liberal"));
      near("Défaut (section 11) : crise sans défaut, lecture libérale (texte : 2029)",al.crisis||0,2029,2029); }
    // règles de méthode
    for(const id of ids) ok("Valeurs finies "+id,["debt","def","unemp","growth","pov","tension"].every(k=>r[id][k].slice(1).every(Number.isFinite)));
    const pc=c=>simulate(Object.assign({},CANDS0.find(p=>p.id==="glucksmann"),{c}),"credible",B()).debt[y(2036)];
    ok("Moins de crédibilité ne réduit jamais la dette (Glucksmann)",pc(0.3)>=pc(0.6)-0.01&&pc(0.6)>=pc(1)-0.01);
    const pl=c=>simulate(Object.assign({},CANDS0.find(p=>p.id==="retailleau"),{c}),"credible",B()).debt[y(2036)];
    ok("Moins de crédibilité ne réduit jamais la dette (Retailleau)",pl(0.3)>=pl(0.6)-0.01&&pl(0.6)>=pl(1)-0.01);
    const lk=l=>simulate(CANDS0.find(p=>p.id==="melenchon"),"credible",B({leak:l})).debt[y(2032)];
    ok("Plus de recettes perdues augmente la dette (Mélenchon)",lk(0.6)>lk(0.2));
    const lr=l=>simulate(CANDS0.find(p=>p.id==="retailleau"),"credible",B({leak:l})).debt[y(2032)];
    // candidat fictif : règles de construction (solde annoncé >= 0, pas de crise avant le statu quo, pauvreté sous le statu quo, tension < 60)
    const gv=CANDS0.find(p=>p.id==="gov"); if(gv){const rg=simulate(gv,"credible",B()), ra=simulate(gv,"annonce",B());
      near("Gouvernement : déficit 2027 tel qu'annoncé (instituts 5,2-5,3 ; objectif 5,0)",ra.def[y(2027)],5.0,5.6);
      near("Gouvernement : déficit 2027 chiffrage crédible (OFCE 5,4)",rg.def[y(2027)],5.2,5.9);
      ok("Référence : le budget 2027 est hérité par tous (déficit 2027 du statu quo sous 5,5 %)",sq.def[y(2027)]<5.5);
      ok("Gouvernement : budget reconduit en 2028 (déficit 2028 au moins 0,4 point sous le statu quo)",sq.def[y(2028)]-rg.def[y(2028)]>0.4);
      ok("Gouvernement : croissance 2028 sous le statu quo (budget reconduit, restrictif)",rg.growth[y(2028)]<sq.growth[y(2028)]-0.3);
      ok("Gouvernement : dette 2036 sous le statu quo",rg.debt[y(2036)]<sq.debt[y(2036)]);}
    const ia=CANDS0.find(p=>p.id==="ia"); if(ia){const ri=simulate(ia,"credible",B()); ok("Candidat IA : solde annoncé >= 0",ia.A>=0); ok("Candidat IA : pas de crise avant le statu quo",(ri.crisis||2047)>=(sq.crisis||2047)); ok("Candidat IA : pauvreté 2032 sous le statu quo",ri.pov[y(2032)]<sq.pov[y(2032)]); ok("Candidat IA : tension maximale avant la crise sous celle du statu quo",Math.max(...ri.tension.slice(2,(ri.crisis||2047)-2025))<=Math.max(...sq.tension.slice(2,(sq.crisis||2047)-2025)));
    ok("Courbes principales sans crise imposée (risque donné par les tirages)",sq.crisis===null);
    ok("Recettes perdues par impôt : héritages moins que fortune (Mélenchon, lecture centrale sous 0,5)",r.melenchon.leakM<0.5);}
    ok("Les recettes perdues n'améliorent pas Retailleau",lr(0.9)>=lr(0.1)-0.05);
    // réaction extérieure (marchés, exil fiscal, concurrence) : sans effet sur le statu quo, défavorable à un programme qui empile les impôts sur le capital et relève le coût du travail
    const ex=(id,v)=>simulate(CANDS0.find(p=>p.id===id),"credible",B({extScale:v}));
    ok("Réaction extérieure : statu quo inchangé",Math.abs(ex("statu",0).debt[y(2036)]-ex("statu",1.6).debt[y(2036)])<0.05);
    ok("Réaction extérieure : dette 2036 de Mélenchon plus haute à ×1,6 qu'à ×0",ex("melenchon",1.6).debt[y(2036)]>ex("melenchon",0).debt[y(2036)]-0.01||(ex("melenchon",1.6).crisis||2047)<(ex("melenchon",0).crisis||2047));
    ok("Réaction extérieure : croissance 2027-2032 de Mélenchon plus basse à ×1,6 qu'à ×0",ex("melenchon",1.6).growth.slice(2,8).reduce((a,v)=>a+v,0)<ex("melenchon",0).growth.slice(2,8).reduce((a,v)=>a+v,0));
    // nationalisation : la dette monte l'année de l'achat, les dividendes réduisent ensuite le déficit primaire
    { const st=CANDS0.find(p=>p.id==="statu"), n0=simulate(st,"credible",B()), n1=simulate(Object.assign({},st,{natio:70}),"credible",B());
      ok("Nationalisation : dette 2028 plus haute",n1.debt[y(2028)]>n0.debt[y(2028)]+1.5); ok("Nationalisation : dividendes à partir de 2029",n1.natDiv[y(2029)]>0&&n1.natDiv[y(2028)]===0); ok("Nationalisation : déficit primaire 2032 plus bas",n1.prim[y(2032)]<n0.prim[y(2032)]); }
    { const ml=CANDS0.find(p=>p.id==="melenchon"); ok("Exit tax : moins de recettes perdues",simulate(Object.assign({},ml,{exitTax:1}),"credible",B()).leakM<simulate(Object.assign({},ml,{exitTax:0}),"credible",B()).leakM); }
    { const st=CANDS0.find(p=>p.id==="statu"), r0=simulate(st,"credible",B()), r2=simulate(st,"credible",B({repr:2}));
      ok("Répression financière : dette 2036 plus basse",r2.debt[y(2036)]<r0.debt[y(2036)]-10); ok("Répression financière : les retraités paient",r2.pa.ret[y(2032)]<r0.pa.ret[y(2032)]-3); }
    const ic=x=>sim("statu",{infl:x,crisisPrem:1e9}).debt[y(2032)];
    ok("Plus d'inflation baisse le ratio de dette 2032 (sans crise)",ic(2.5)<ic(1.5));
    // une crise fait d'abord monter la dette (Portugal, Espagne, Irlande, Grèce)
    const L=sim("statu",{},"credible"), Lc=simulate(CANDS0[0],"credible",B(Object.assign({},PRESETS.liberal,{noCrisis:0}))), Ln=simulate(CANDS0[0],"credible",B(Object.assign({},PRESETS.liberal,{crisisPrem:1e9})));
    if(Lc.crisis){const k=Lc.crisis-2025+2; ok("Deux ans après une crise, la dette dépasse la trajectoire sans crise",Lc.debt[k]>Ln.debt[k]);}
    return checks;
  });
  await br.close();
  let fail=0;
  for(const [lab,v,pass,exp] of out){ if(!pass) fail++; console.log((pass?"ok    ":"ÉCHEC ")+lab+(v!==""?" : "+(+v).toFixed(2):"")+" (attendu : "+exp+")"); }
  if(fail){console.error(fail+" contrôle(s) en échec");process.exit(1);} else console.log("Tous les contrôles passent ("+out.length+")");
})();
