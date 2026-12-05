// Modèle v5 — même règle pour tous. Climat, IA, santé, tension sociale, financement, pouvoir d'achat, retraites, CO2, pollution.
const BASE0={defPriv:0.8,defDom:0.31,defRecap:0.5,defPrem:2,allies:0,levyLeak:0.3,levyYear:2028,levyYears:10,reprComp:0,repr:0,reprSav:3000,reprLag:1,euTax:0,euTaxCut:0.25,depoReal:0,exitCut:0.1,natioPrem:0.15,natioYield:0.044,natioOil:1,natioYear:2028,extScale:1,leakStack:0.1,ulcGdp:0.12,premAnn:0.5,tensNow:30,elnino:0,d0:115.7,pd0:2.9,realg:1.0,infl:2.0,mktReal:1.5,ieff0:1.9,idxShare:0.1,stShare:0.076,idxReal:0.5,mult:0.7,prem:0.11,okun:0.3,u0:8.3,uStar:7.4,uSpeed:0.2,gini0:0.302,pov0:15.4,redistEff:0.85,stab:0.6,
  shock:"none",shockYear:2029,clim:"forte",climNeed:1.0,heatBase:2000,ai:"moyenne",kDebt:0.47,crisisPrem:4.5,spreadVol:0.26,spreadRho:0.8,premEndo:1,noCrisis:1,premFix:1.5,debtRef:107,bud27:1,rev:52.2,co2_0:359.4,co2Base:1.8,climK:0.3,pm0:40000,pensBal0:-0.2,retLiv0:100.2,
  leak:0.4,tensCost:0.01,seniorKeep:0.55,tpiDef:4,demog:1,ecb:0.25,climCost:1,shock2:"none",shockYear2:2035,uGdp:0.5,uDef:0.2,bankCrisis:3,crowd:0.02,ratingW:0.5,roll:0.09,gdpProg:3600,exit:"programme",povSave:1.35,ageCost:1.1,ageOff:-1.0,natoGap:0,pensDef:1,phil:0.15,smicEl:0.35,ageEff:0.7,aiFade:2040,multScale:1,slackK:0,aiYouth:0.4,hyst:0.05,ineqGrowth:0.06,energy:"tendance",importSub:0.5,transDrag:0.06,oilGdp:0.02,oilPi:0.04,oilCoupling:0.2,bouclier:0.4,migWork:0.35,migGdp:0.5,emp0:30500,migFisc:0,icf0:1.56,icfRef:1.45,births0:643.9,famElast:0.01,povElast:0.35,popG:0.3,det0:91511,places0:63434,mag0:9000,police0:250000,crimeU:3,crimeP:0.3,secU:1,rcSupply:0.15,rcRent:3,rtt:0.5,calib:1,forcedMax:6,tensionRights:1,spRet:0.1,invRet:0,fiscalReact:0.04,reactMax:4,nw0:23.5,premPol:0.7,premPolDecay:0.8,def0:2.05,lpm:0.4,aiCost:0.4,cons0:265,rateSens:0.08,sp0:17.5,po0:43.6,dep0:57.3,int0:2.2,youth0:21.6,energy0:45.8,artif0:19000,emp55_0:62.1,w10_0:48,obs25:{growth:0.8,infl:0.9,unemp:7.7,youth:19.8},gdpMd:2991,wealthMd:11700,pop0:68600};
const START=2025, END=2046;
const CLIM={aucun:{dmg:0,heat:0},moderee:{dmg:0.03,heat:0.02},forte:{dmg:0.07,heat:0.04},tresforte:{dmg:0.12,heat:0.06}};
const AI={aucune:{prod:0,disp:0,gini:0,tax:0},lente:{prod:0.1,disp:0.5,gini:0.005,tax:0.1},moyenne:{prod:0.3,disp:1.2,gini:0.012,tax:0.2},rapide:{prod:0.6,disp:2.5,gini:0.025,tax:0.4}};
const feas=p=>0.5*p.parl+0.25*p.adh+0.25*p.legal;
// Risque d'érosion démocratique (13 novembre 2026) : modèle estimé sur les démocraties du panel V-Dem (v15), une ligne par pays et par année.
// Événement : dans les cinq ans, l'indice de démocratie libérale perd au moins 0,10 ou le pays cesse d'être classé démocratie.
// Régression logistique, erreurs groupées par pays ; facteurs dans l'ordre de X : niveau de l'indice, sa variation sur cinq ans,
// polarisation politique (v2cacamps), mobilisations de masse (maximum sur trois ans), PIB par habitant (log), croissance du PIB par habitant sur cinq ans (log).
// Trois périodes d'estimation : la centrale (1990-2020) sert au graphique, les deux autres donnent la fourchette. AUC et calage mesurés sur des pays laissés hors de l'estimation.
const DEMO={X:["v2x_libdem", "ld5", "v2cacamps", "mob3", "lgdp", "gdp5"],fr:{"v2x_libdem": 0.8, "ld5": 0.011, "v2cacamps": 1.43, "mob3": 1.924, "lgdp": 4.5178, "gdp5": 0.0375},pop:0.25,drop:0.10,crisisOR:2.1, // pop : croissance de la population, % par an ; drop : seuil d'érosion forte ; crisisOR : chances multipliées pendant les cinq ans qui suivent une crise de la dette (même estimation que la section « Changer les règles du jeu » : une chute du PIB de 5 % double le risque)

 central:{"b": [1.8877, -5.2217, -1.7494, 0.3615, 0.3128, -0.2203, -1.2778], "y0": 1990, "y1": 2020, "n": 2647, "nc": 115, "rate": 0.1334, "auc": 0.808, "brier": 0.1011, "fr5": 0.0968, "cal": [["(0.0, 0.05]", 1153, 0.023, 0.018], ["(0.05, 0.15]", 583, 0.091, 0.113], ["(0.15, 0.3]", 512, 0.22, 0.25], ["(0.3, 1.0]", 399, 0.431, 0.346]], "p": [0.0, 0.001, 0.041, 0.018, 0.002, 0.271, 0.172]},
 long:{"b": [2.3818, -6.5597, -2.2229, 0.3759, 0.2894, -0.17, -1.8337], "y0": 1950, "y1": 2020, "n": 3972, "nc": 115, "rate": 0.1073, "auc": 0.843, "brier": 0.0792, "fr5": 0.067, "cal": [["(0.0, 0.05]", 2138, 0.018, 0.019], ["(0.05, 0.15]", 823, 0.091, 0.096], ["(0.15, 0.3]", 562, 0.217, 0.231], ["(0.3, 1.0]", 449, 0.446, 0.394]], "p": [0.0, 0.0, 0.015, 0.006, 0.001, 0.338, 0.048]},
 recent:{"b": [1.7565, -4.773, -1.0545, 0.3835, 0.4154, -0.2338, -1.1644], "y0": 2000, "y1": 2020, "n": 1921, "nc": 114, "rate": 0.1562, "auc": 0.799, "brier": 0.114, "fr5": 0.1387, "cal": [["(0.0, 0.05]", 767, 0.024, 0.014], ["(0.05, 0.15]", 414, 0.093, 0.15], ["(0.15, 0.3]", 355, 0.222, 0.245], ["(0.3, 1.0]", 385, 0.434, 0.364]], "p": [0.004, 0.005, 0.3, 0.029, 0.0, 0.257, 0.362]}};
// Recul de l'indice de démocratie libérale associé à la grille des droits d'un programme (règle commune, voir la Méthode) : moitié de la somme des reculs des composantes
const DEMO_R={cp:0.28,lib:0.06,egal:0.03}, DEMO_LV={restreint:1,mixte:0.5,neutre:0,renforce:-0.25};
function demDelta(grid){ if(!grid) return 0; let s=0; for(const k in DEMO_R) if(grid[k]) s+=DEMO_R[k]*(DEMO_LV[grid[k][0]]||0); return -0.5*s; }
const ramp=(t,a,b)=>t<=a?0:t>=b?1:(t-a)/(b-a);
const QDV_W0={rev:1,emp:1,pov:1,sante:1,logt:1,sp:1,env:1,coh:1,demo:1,dur:1}; // poids par défaut de l'indice de qualité de vie
const QDV_LAB={rev:"Revenus",emp:"Emploi",pov:"Pauvreté et inégalités",sante:"Santé",logt:"Logement",sp:"Services publics",env:"Environnement",coh:"Cohésion sociale",demo:"Démocratie",dur:"Soutenabilité (bien-être futur)"};
const GROUPS=[["mod","Ménages modestes (D1-D3)",1.5,2.0,0.6],["moy","Classes moyennes (D4-D7)",0.8,1.2,0.4],["ais","Aisés (D8-D9)",0.4,0.8,0.2],["top","10 % les plus riches",0.2,0.6,0.1],["ret","Retraités",0.1,1.5,0.3],["jeu","Jeunes 18-29 ans",2.0,1.0,0.5]];
// [clé, nom, sensibilité au chômage, à l'ajustement imposé, aux chocs d'inflation] en % de revenu par point
function shockAt(type,Y,t){
  const k=t-Y, z={real:0,infl:0,spread:0,euMult:1,pd:0,deaths:0,tension:0};
  if(type==="recession"){ if(k===0){z.real=-3;z.infl=-0.8;z.tension=8;} if(k===1) z.real=0.8; if(k===2) z.real=0.4; }
  if(type==="financial"){ if(k===0){z.real=-2;z.spread=2;z.tension=10;} if(k===1){z.real=-0.5;z.spread=1.5;z.tension=5;} if(k===2) z.spread=1; if(k>=0&&k<=2) z.euMult=2; }
  if(type==="inflation"){ if(k===0){z.infl=3;z.real=-1;z.spread=0.5;z.tension=10;} if(k===1){z.infl=1.5;z.tension=5;} }
  if(type==="climat"){ if(k===0){z.real=-1.5;z.pd=1.0;z.infl=1.0;z.deaths=10000;z.tension=6;} if(k===1) z.pd=0.5; }
  if(type==="petrole"){ if(k===0) z.tension=6; if(k===1) z.tension=3; } // prix et facture : module énergie
  if(type==="commerce"){ if(k===0){z.real=-0.2;z.infl=0.1;z.tension=3;} if(k===1) z.real=-0.15; if(k===2) z.real=-0.05; } // guerre commerciale : −0,4 pt de PIB cumulé (Banque de France, droits de douane américains 2025)
  if(type==="taiwan"){ if(k===0){z.real=-3;z.infl=1.5;z.spread=0.5;z.tension=8;} if(k===1){z.real=1;z.infl=0.5;} if(k===2) z.real=0.5; } // blocus de Taïwan : semi-conducteurs, commerce mondial (−5 % de PIB mondial selon Chatham House ; très incertain)
  if(type==="guerre"){ if(k===0){z.real=-1.0;z.infl=1.0;z.spread=0.3;z.pd=0.5;z.tension=6;} if(k===1){z.real=-0.3;z.pd=0.8;} if(k>=2&&k<=4) z.pd=0.8; } // guerre en Europe : énergie, confiance, effort de défense de près d'un point de PIB pendant cinq ans (ordre de grandeur de 2022 et des engagements de l'OTAN)
  if(type==="pandemie"){ if(k===0){z.real=-8.5;z.pd=3;z.deaths=60000;z.tension=12;} if(k===1){z.real=1.5;z.pd=2;z.deaths=15000;z.tension=6;} if(k===2) z.real=0.5; } // calé sur 2020-2022 (test sur le mandat 2017-2022) : PIB −7,4 % puis +6,9 % (l'écart de production se referme aussi de lui-même) ; mesures d'urgence ≈ 3 points de PIB, le reste du déficit vient des stabilisateurs automatiques
  if(type==="elnino"){ const e=t-2027; if(e===0){z.infl=0.1;z.real=-0.05;z.tension=2;} if(e===1){z.infl=0.2;z.real=-0.05;z.tension=2;} } // El Niño 2026-2027 (dates fixes, le phénomène est en cours ; audit du 2 novembre 2026) : part attribuable à El Niño de la hausse des matières premières alimentaires mondiales en 2027 +4 à +7 % (Banque mondiale, octobre 2026 : +7 % en 2027 toutes causes, après +10 % en 2026 ; BCE 2023 : jusqu'à +9 %), moitié moins sur les prix agricoles européens, transmission lente par les négociations commerciales de mars 2027 et mars 2028 (inflation alimentaire française encore à +1,2 % en octobre 2026 malgré +43 % sur le blé américain) : +0,1 point d'inflation en 2027, +0,2 en 2028 ; vie chère ressentie, +2 de tension
  if(type==="eurobce"){ if(k===0){z.real=-2.5;z.spread=3;z.pd=1;z.tension=10;} if(k===1){z.real=-0.5;z.infl=1.5;z.spread=0.5;z.tension=5;} if(k===2) z.infl=1; if(k>=0&&k<=2){z.euMult=2;z.cap=2.5;} } // crise de la dette dans toute la zone euro, la BCE intervient (« tout ce qu'il faudra », 2012 ; achats d'urgence, 2020) : panique d'un an, puis taux contenus au prix d'un peu d'inflation ; un pays en conflit avec l'UE est moins protégé
  if(type==="eurofract"){ if(k===0){z.real=-5;z.infl=6;z.spread=4;z.pd=2;z.tension=25;} if(k===1){z.real=-2;z.infl=4;z.spread=2;z.tension=15;} if(k===2){z.real=1;z.infl=2;z.spread=1;z.tension=8;} if(k===3) z.real=1; if(k>=0&&k<=2) z.euMult=3; } // la BCE n'intervient pas, l'euro se fracture : retour aux monnaies nationales, dévaluation, banques fermées quelques jours, contrôle des capitaux (ordres de grandeur de l'Argentine 2002 atténués par la protection sociale ; très incertain)
  return z;
}
const SHOCKTXT={elnino2:"El Niño avec contagion : la flambée alimentaire se propage (nouvel échec de la mousson indienne, restriction indienne sur le riz, Ormuz durablement fermé). Effets doublés : ≈ +0,2 point d'inflation en 2027 et +0,4 en 2028.",elnino3:"El Niño, cas extrême : contagion générale comme en 2007-2008 (interdictions d'exporter en cascade, énergie et engrais). Effets triplés : ≈ +0,3 point d'inflation en 2027 et +0,6 en 2028.",elnino:"El Niño historique de l'hiver 2026-2027 : part des prix alimentaires mondiaux attribuable à El Niño +4 à +7 % en 2027, transmise lentement en France par les négociations commerciales : ≈ +0,1 point d'inflation en 2027 et +0,2 en 2028, vie chère ressentie. Effet direct faible ; le danger vient de l'accumulation avec un autre choc.",guerre:"Guerre en Europe : choc d'énergie et de confiance, effort de défense supplémentaire de près d'un point de PIB pendant cinq ans.",recession:"Récession mondiale : −3 points de croissance cette année-là.",financial:"Crise financière : récession et hausse des taux pour tous, plus forte pour les pays en conflit avec l'UE.",inflation:"Choc d'inflation : +3 points, les taux montent.",climat:"Catastrophe climatique : pertes économiques, décès, dépenses de reconstruction.",pandemie:"Épidémie : récession d'environ 7 %, rebond l'année suivante, mesures d'urgence massives, décès (type 2020).",petrole:"Flambée du pétrole : +45 $ le baril pendant un an, +25 $ l'année suivante.",commerce:"Guerre commerciale : droits de douane, −0,4 point de PIB sur trois ans.",eurobce:"Crise de la dette dans toute la zone euro, la BCE intervient : un an de panique sur les taux, récession, puis taux contenus au prix d'un peu d'inflation.",eurofract:"Crise de la dette dans toute la zone euro, la BCE n'intervient pas : l'euro se fracture, dévaluation, inflation, récession profonde, contrôle des capitaux.",taiwan:"Blocus de Taïwan : pénurie de semi-conducteurs et choc sur le commerce mondial."};
const LEV=[9960,15890,19400,22430,25310,28290,31670,36040,43010,76970]; // niveau de vie moyen par décile, Insee 2024
const DEC_W=LEV.map(v=>v/LEV.reduce((x,y)=>x+y,0)); // part de chaque décile dans le revenu total
const SU_D=[2,1.5,1.2,1,0.8,0.7,0.6,0.5,0.4,0.2], SF_D=[2.2,2,1.8,1.4,1.2,1.1,1,0.9,0.7,0.6]; // sensibilité au chômage et à l'ajustement imposé
function giniDec(x){let s=0,mu=0;for(const a of x){mu+=a;for(const b of x)s+=Math.abs(a-b);}mu/=x.length;return s/(2*x.length*x.length*mu);}
const G_DEC0=giniDec(LEV);
const IK=[13400,12000,11300,10900,10600,10400,10300,10200,9400,7900]; // transferts en nature par unité de consommation et par décile (Insee 2023, D1 et D10 ; intermédiaires interpolés)
// Multiplicateurs par type de mesure (effet sur le PIB d'1 € de mesure permanente) à 1-2 ans, 5 ans et 10 ans :
// valeurs centrales de la synthèse de Déchiffrer 2027 (Mésange, OFCE, HCFP, FMI, Commission européenne, octobre 2026).
// Investissement public plafonné à 0,9 à 10 ans : son effet d'offre passe déjà par le rendement du capital public (invRet).
// « ext » (versements hors de France, ex. contribution à l'UE) : hypothèse propre au simulateur, 0,1.
const MULT={inv:[1.3,0.9,0.9],log:[1.3,0.9,0.8],fonct:[0.9,0.8,0.5],trMod:[0.8,0.7,0.5],trAutres:[0.6,0.6,0.5],taxMod:[0.8,0.8,0.6],taxLarge:[0.5,0.8,0.6],taxAis:[0.3,0.3,0.3],entr:[0.3,0.7,0.7],ext:[0.1,0.1,0.1],fin:[0,0,0]};
// effets à dix ans ramenés entre la synthèse de Déchiffrer 2027 (effets durables) et la pratique de l'OBR britannique (effets de demande qui s'éteignent en cinq ans) : le test sur 2010-2016 montrait des effets durables trop forts
const MULTLABEL={inv:"Investissement public",log:"Aides à l'investissement logement",fonct:"Dépenses de fonctionnement (salaires publics, achats, services) et économies non détaillées",trMod:"Transferts aux ménages modestes",trAutres:"Autres transferts (retraites, santé, famille)",taxMod:"Baisses d'impôts ciblées sur les modestes",taxLarge:"Impôts larges sur les ménages (TVA, CSG, IR)",taxAis:"Impôts sur les ménages aisés (capital, patrimoine, héritages)",entr:"Prélèvements sur les entreprises",ext:"Versements hors de France (contribution à l'UE)",fin:"Opérations financières (placement des réserves, capitalisation)"};
const KEYCAT={minima:"trMod",chomage:"trMod",jeunes:"trMod",fonction:"fonct",retraites:"trAutres",retHaut:"trAutres",resSec:"taxAis",capitalNet:"taxAis",cotsal:"taxMod",tete:"trAutres",social:"trAutres",capital:"taxAis",conso:"taxLarge",heuressup:"taxLarge",entreprises:"entr",bassal:"taxMod"};
const TAXCAT={taxAis:1,taxLarge:1,taxMod:1,entr:1};
const IR_TOP=0.57; // impôt sur le revenu : part payée par les 10 % les plus aisés (clé d'incidence « ir »), classée en impôts sur les aisés
function multAt(c,h){const m=MULT[c];return h<=2?m[0]:h<=5?m[0]+(m[1]-m[0])*(h-2)/3:h<=10?m[1]+(m[2]-m[1])*(h-5)/5:m[2];}
// Répartition de l'effort du programme par type de mesure, en points de PIB à application complète (+ = soutien à l'activité).
// Mêmes règles pour tous : mesures ménages de la microsimulation (catégorie selon la clé d'incidence, ou précisée sur la mesure),
// postes du plan sans effet direct sur le revenu des ménages (compItems), investissement climat et logement, services publics,
// défense quand elle est comprise dans l'effort annoncé, reste des impôts annoncés ; le solde jusqu'à l'effort A est « non détaillé »
// et classé en dépenses de fonctionnement.
function fiscalCompDetail(p,b){
  const c={},cP={},cN={}; for(const k in MULT){c[k]=0;cP[k]=0;cN[k]=0;} const pt=md=>md/(p.gdpRef||b.gdpProg||b.gdpMd)*100; let taxList=0; // Md€ de fin de mandat rapportés au PIB nominal de fin de mandat
  const put=(cat,v)=>{c[cat]+=v; if(v>=0) cP[cat]+=v; else cN[cat]+=v;}; // cP : dépenses et baisses d'impôts ; cN : recettes et économies
  const add=(cat,md)=>{put(cat,pt(md)); if(TAXCAT[cat]) taxList+=-md;};
  const grpAcc={}; // réforme présentée comme neutre (mêmes montants en plus et en moins) : comptée pour son solde net, pour ne pas appliquer la crédibilité d'un seul côté
  for(const [,md,key,,,cat,grp] of (p.paMeasures||[])){
    if(cat==="none") continue;
    if(grp){const c2=cat||(key==="ir"?"ir":KEYCAT[key]); grpAcc[c2]=(grpAcc[c2]||0)+md; continue;} // hausse du Smic : payée par les employeurs, pas par l'État
    if(cat) add(cat,md); else if(key==="ir"){add("taxAis",md*IR_TOP);add("taxLarge",md*(1-IR_TOP));} else if(KEYCAT[key]) add(KEYCAT[key],md);
  }
  for(const c2 in grpAcc){ if(c2==="ir"){add("taxAis",grpAcc[c2]*IR_TOP);add("taxLarge",grpAcc[c2]*(1-IR_TOP));} else if(c2&&c2!=="undefined") add(c2,grpAcc[c2]); }
  for(const [cat,md] of (p.compItems||[])) add(cat,md);
  put("inv",(p.climInv||0)-0.2); put("log",p.housingInv||0); put("fonct",p.spServ||0);
  const def=p.defInA?(b.lpm*0.8+(p.defense||0)):0; put("fonct",def); // défense comprise dans l'effort annoncé (un cinquième de la loi de programmation est déjà dans le déficit de 2026, point de départ de l'effort)
  const rest=(p.taxMd||0)-taxList, sh=p.taxRestEntr==null?0.5:p.taxRestEntr; // impôts annoncés non détaillés : moitié entreprises, moitié ménages par défaut
  put("entr",-pt(rest)*sh); put("taxLarge",-pt(rest)*(1-sh));
  let sum=0; for(const k in c) sum+=c[k]; const resid=-(p.A||0)-sum;
  if(p.itemized){c.fonct+=resid; cP.fonct+=resid;} else put("fonct",resid); // programme entièrement chiffré (recettes et dépenses) : l'écart avec la somme des postes du simulateur est un rapprochement comptable, pas une promesse d'économies, donc sans décote
  return {c,cP,cN,resid,def};
}
function fiscalComp(p,b){return fiscalCompDetail(p,b).c;}
// population active (Insee, projections 2022, scénario central) : +20 000 par an jusqu'en 2040, puis −50 000 par an ; croissance annuelle, en %, au-delà de l'effet de la réforme de 2023 sur les seniors
const LF={2026:0.15,2030:0.07,2039:0.05,2041:-0.16,2046:-0.16};
const NEAR={2026:{g:-0.97,pi:0.4,du:0.2,prem:-0.5,sf:0.3,dpi:-1.0,pd:-0.05},/* 27 novembre 2026 (Insee, résultats détaillés : T3 −0,2 %, acquis 0,1 %) : croissance 2026 −0,2 point et 2027 −0,15 point (acquis plus faible) ; recettes plus faibles à raison de la semi-élasticité usuelle du solde public à la croissance (≈ 0,5, Commission européenne et OCDE) : déficit +0,1 point en 2026 et +0,17 point en 2027 *//* pd : mesures du budget 2026 non reprises par la tendance (Haut-commissariat à la Stratégie et au Plan), déficit 2026 ramené vers 5,4 % (PLF 2027, jugé plausible par le HCFP) ; dpi : déflateur du PIB 1,4 % en 2026 et 1,8 % en 2027 (Cour des comptes, PLF 2027), contre 2,6 et 2,3 % pour les prix à la consommation ; sf : ajustement de trésorerie ramené de 1,0 à 0,3 point, l'écart venant du déflateur *//* prem −0,5 : la prime de 2026 est une moyenne annuelle (≈ 1,0 pt : écart OAT-Bund de 0,7 à 0,8 jusqu'en août, 1,5 à 1,7 en octobre), le modèle partant du niveau de fin octobre (1,5) */2027:{g:0.35,pi:0.3,du:0.15,dpi:-0.5,pd:0.17}/* 2027 : le budget 2027 est désormais dans la référence ; croissance calée sur les prévisions qui le comprennent (OFCE 0,5 % ; FMI 0,7 % ; Banque de France 0,9 % avec un ajustement conventionnel) : ≈ 0,6 % */,2028:{g:0.03,pi:-0.2},2029:{g:0,pi:-0.2}}; // Banque de France (septembre 2026 : PIB 0,4 % ; 0,9 % ; 1,2 % — IPCH 2,3 % ; 1,9 % ; 1,6 %), mise à jour avec l'Insee du 30 octobre 2026 : PIB du 3e trimestre −0,1 %, acquis de croissance 0,2 % pour 2026 (recalé de +0,03 point par an avec la loi de programmation militaire actualisée, 3 novembre 2026) ; inflation d'octobre 3,4 % (IPCH 3,8 %). Retenu (Insee du 27 novembre 2026 : T3 −0,2 %, acquis 0,1 % ; inflation de novembre 2,9 %, provisoire, soit ≈ 2,2 % en moyenne 2026 pour l'IPC et ≈ 2,45 % pour l'IPCH) : PIB 0,1 % ; ≈ 0,45 % hors programme ; 1,1 % — inflation 2026 2,4 % — inflation 2,6 % ; 2,3 % ; 1,8 % (estimation du simulateur, en attendant la projection de décembre). Dette 2026 : +1 point d'ajustement de trésorerie (dette de 119,0 % fin juin selon l'Insee ; 119,3 % prévus fin 2026 dans le projet de loi de finances)
// Énergie : prix du Brent ($ constants) selon le scénario. « tendance » : EIA (octobre 2026) puis retour vers 75 $ (AIE : surplus de l'offre) ;
// « tensions » : perturbations au Moyen-Orient durables ; « contrainte » : baisse de l'offre de pétrole disponible pour l'Europe (The Shift Project, 2021).
const ENERGY={
  tendance:{p:{2025:69,2026:96,2027:84,2028:78,2029:75,2046:75},supply:null},
  tensions:{p:{2025:69,2026:96,2027:100,2028:105,2032:105,2036:95,2046:95},supply:null},
  contrainte:{p:{2025:69,2026:96,2027:90,2030:105,2035:130,2040:160,2046:190},supply:{2025:1,2030:0.95,2040:0.73,2046:0.62}}
};
const ENERGYTXT={tendance:"Pétrole : retour progressif vers 75 $ le baril après le choc d'Ormuz de 2026 (prévision de l'agence américaine de l'énergie du 6 octobre 2026, antérieure à la nouvelle fermeture d'Ormuz fin octobre : le baril était à ≈ 110 $ début novembre ; « Tensions durables » est plus proche des cours actuels).",tensions:"Pétrole : tensions durables au Moyen-Orient, Brent autour de 100 à 105 $ jusqu'au milieu des années 2030.",contrainte:"Pétrole : l'offre disponible pour l'Europe baisse (The Shift Project) ; le prix monte et, au-delà de ce que la baisse de consommation absorbe, l'économie est rationnée."};
function interpYear(tab,t){const ks=Object.keys(tab).map(Number).sort((a,b)=>a-b); if(t<=ks[0]) return tab[ks[0]]; for(let i=1;i<ks.length;i++) if(t<=ks[i]) return tab[ks[i-1]]+(tab[ks[i]]-tab[ks[i-1]])*(t-ks[i-1])/(ks[i]-ks[i-1]); return tab[ks[ks.length-1]];}

// Émissions par secteur (Citepa, Secten 2026 : 2025 provisoire, hors puits ; MtCO₂e) et tendance avec les mesures existantes (%/an, hypothèse du simulateur calée sur le scénario AME 2024 de la DGEC : ≈ −1,9 %/an au total jusqu'en 2030, et sur les rythmes 2023-2025)
const SECT0={T:122.9,B:54.9,A:76.6,I:58.4,E:31.4,W:15.3}, SECTR={T:1.8,B:2.5,A:1.0,I:3.0,E:1.0,W:0.5};
const SECTLAB={T:"Transports",B:"Bâtiments",A:"Agriculture",I:"Industrie",E:"Production d'énergie",W:"Déchets"};
const CO2TARGET={2030:274}; // SNBC 3 (décret du 16 juillet 2026) : −50 % d'émissions brutes en 2030 par rapport à 1990, ≈ 270 à 276 Mt selon les documents
// Budget 2027 voté, hérité par tous les programmes (audit du 3 novembre 2026) : couche de référence appliquée en entier dès 2027, avec la crédibilité du scénario du gouvernement
function budLayer(b){
  const G=(typeof CANDS0!=="undefined")?CANDS0.find(c=>c.id==="gov"):null; const sc=(b.bud27??1); if(!G||!b.calib||!sc) return null;
  const GP=G.gdpRef||3000, real=G.c, CD=fiscalCompDetail(G,b), comp={}; let bal=0;
  for(const k in CD.c){comp[k]=(CD.cP[k]+CD.cN[k]*real)*sc; bal-=comp[k];}
  const uS=b.gdpMd/GP, pa={}, dec=Array(10).fill(0);
  if(typeof microsimSplit==="function"&&G.paMeasures){const S=microsimSplit(G.paMeasures,b.leak); for(const g in S.pos.pa) pa[g]=uS*(S.pos.pa[g]+S.top.pa[g]+S.neg.pa[g]*real)*sc; S.pos.deciles.forEach((v,i)=>{dec[i]=uS*(v+S.top.deciles[i]+S.neg.deciles[i]*real)*sc;});
    const nd=Math.max(0,-(CD.resid||0)); if(nd>0&&typeof microsim==="function"){const M=microsim([["nd",-nd*0.5*GP/100,"social"]],0); for(const g in pa) pa[g]+=uS*M.pa[g]*real*sc; M.deciles.forEach((v,i)=>{dec[i]+=uS*v*real*sc;});}}
  return {comp,bal,pa,dec,sp:(G.spServ||0)*real*sc,hs:(G.healthSpend||0)*real*sc};
}
// Lecture « programme complet (audit) » : le chiffrage crédible, plus les mesures du programme non comptées (AUDIT, même grille pour tous).
// Les mesures s'ajoutent aux postes du programme et l'effort annoncé A baisse d'autant : elles creusent vraiment le déficit au lieu d'être absorbées par le solde non détaillé.
function auditVariant(p,b){
  const a=(typeof AUDIT!=="undefined")?AUDIT[p.id]:null; if(!a) return p;
  const GP=p.gdpRef||b.gdpProg||b.gdpMd, pm=(p.paMeasures||[]).slice(), ci=(p.compItems||[]).slice(); let net=0;
  let netTax=0; // mesures d'impôt : retirées aussi de taxMd, sinon le reste « non détaillé » des impôts annoncés les compenserait
  for(const [lab,md,,,k,cat] of a.items){ net+=md; const c2=cat||(k==="ir"?"ir":KEYCAT[k]); if(c2==="ir"||TAXCAT[c2]) netTax+=md; if(k) pm.push([lab,md,k,"audit","audit",cat||undefined]); else ci.push([cat||"fonct",md]); }
  const q=Object.assign({},p,{paMeasures:pm,compItems:ci,A:(p.A||0)-net/GP*100,taxMd:(p.taxMd||0)-netTax,debtOp:a.debt?a.debt[1]:0});
  if(typeof topFlows==="function") Object.assign(q,topFlows(pm));
  return q;
}
function simulate(p,mode,b){
  if(mode==="audit"){ p=auditVariant(p,b); mode="credible"; }
  const f=feas(p); const BL=budLayer(b);
  const real= mode==="annonce"?1 : mode==="credible"?p.c : p.c*f; // part des montants budgétaires qui se réalise (crédibilité du chiffrage)
  const realSp= mode==="pondere"?f:1; // dépenses et baisses d'impôts : réalisées en entier (seule la faisabilité les réduit, en mode « pondéré »)
  const pol= mode==="pondere"?f:1; // réformes non budgétaires (âge de départ, temps de travail, marché du travail, ZAN) : appliquées si élu, pondérées par la faisabilité en mode « pondéré »
  const ally=Math.min(1,(b.allies||0)/40); // soutien d'autres pays de la zone euro (part de son PIB, hors France) : 40 % ou plus = avec la France, une majorité de la zone
  const bceProb= mode==="annonce"?1 : (p.bceOk+((p.bce||0)>0?Math.max(0,0.7-p.bceOk)*ally:0))*(mode==="pondere"?f:1); // probabilité d'acceptation de la BCE : de la valeur du programme seul jusqu'à 70 % avec une coalition majoritaire (jamais certaine : la BCE est indépendante)
  const bceOn= mode==="annonce"?1 : (b.bceDraw!=null&&b.bceDraw<bceProb?1:0); // la BCE accepte ou refuse, pas de moyenne
  const euW= mode==="pondere"?f:1;
  const C=CLIM[b.clim], I=AI[b.ai];
  let uSenLast=0, ageRealLast=0, empPrev=0, ratingPrev=0, retreatSaid=false; const ev=[]; const E=(t,k,txt)=>{if(!ev.some(e=>e.t===t&&e.k===k)) ev.push({t,k,txt});};
  const GP=p.gdpRef||b.gdpProg||b.gdpMd; // PIB de l'année à laquelle se rapportent les montants du programme (fin de mandat, ou 2027 pour un contre-budget annuel)
  // réaction extérieure (marchés, concurrence), intensité par lecture (extScale) : fuite croissante avec l'empilement des impôts sur les mêmes contribuables (Brülhart et al. 2022, CAE 2025 : l'élasticité monte avec le taux), canal compétitivité, prime d'annonce
  const extS=(b.extScale??1), topNet=Math.max(0,(p.topRev||0)-(p.topCut||0));
  const Tst=topNet+((p.levy||0)>0?p.levy/(b.levyYears||10):0), tauM=(b.tauTop??0.5)+Tst/(2*(b.incTop??800)), stack=1+extS*((tauM/(1-tauM))/((b.tauTop??0.5)/(1-(b.tauTop??0.5)))-1); // empilement : la perte de recettes d'une hausse vaut e·τ/(1−τ) (Saez) ; elle monte avec le taux moyen atteint sur les 10 % les plus aisés (taux marginal de départ ≈ 50 %, revenu avant impôt ≈ 800 Md€, part du revenu national ≈ 33 %, WID)
  const leakM=mode==="annonce"?0:Math.min(0.85,(p.leakW??0.4)*(b.leak/0.4)*stack)*(1-(p.exitTax?b.exitCut:0))*(1-(b.euTax?b.euTaxCut:0)); const topLeak=((p.topRev||0)-(p.topCut||0))*leakM/GP*100; // recettes perdues sur les hausses visant les plus riches, récupérées en partie sur les baisses // recettes perdues sur les plus riches (pt de PIB)
  let d=b.d0, ieff=(b.ieff0-b.idxShare*(b.idxReal+b.infl)-(b.stShare??0)*(b.infl+0.1))/(1-b.idxShare-(b.stShare??0)), sPrev=b.pd0, gap=0, u=b.u0, lastDef=5.1, tension=40, retreat=1, burden=2.2/b.rev*100, crisis=null, tpi=null, forcedCum=0, co2=b.co2_0, sectL=Object.assign({},SECT0), climCum=0, inflCum=0, gdp=1;
  let polF=1, defPrevP=99, rb=0, rcLevPrev=0, emp55=b.emp55_0, w10=b.w10_0, premRef=null, artifS=b.artif0, KS=0, KI=0, dRef=null, reactSaid=false, relSaid=false, crisisN=0, crisisFirst=null, progEnd=null, progEnds=[], rf=0, rMortPrev=null, dRprev=0, hpI=100, rentI=100, hpGprev=0, povS=0, crowdPrev=0, cumProg=0, uLevPrev=0, smicUprev=0, uProgPrev=0, tpiFirst=null, tensLevPrev=0, bS=0, cS=0; const spHist=[], invHist=[];
  const CD=fiscalCompDetail(p,b), comp=CD.c; comp.taxAis+=topLeak; // recettes évaporées : moins de prélèvement effectif sur les plus aisés
  // crédibilité appliquée par sens : recettes et économies réduites par la crédibilité du chiffrage, sauf les impôts sur les plus aisés
  // (déjà réduits par la fuite fiscale) ; dépenses et baisses d'impôts réalisées en entier
  const compEff={}, compPos={}, compNeg={}; let progFull=0, progPos=0, progNeg=0, grossNeg=0;
  for(const k in comp){compPos[k]=CD.cP[k]*realSp; compNeg[k]=CD.cN[k]*(k==="taxAis"?realSp:real)+(k==="taxAis"?topLeak*realSp:0); compEff[k]=compPos[k]+compNeg[k]; progFull-=compEff[k]; progPos+=compPos[k]; progNeg+=compNeg[k]; grossNeg+=-CD.cN[k]*(k==="taxAis"?0.5:1);}
  // dépenses chiffrées au-dessus de l'annonce par un chiffrage indépendant : retenues hors du mode « tel qu'annoncé » (même règle pour tous)
  const over=mode==="annonce"?0:(p.spendOver||0)/GP*100*realSp; compEff.fonct+=over; compPos.fonct+=over; progPos+=over; comp.fonct+=mode==="annonce"?0:(p.spendOver||0)/GP*100; progFull-=over;
  // ampleur des pertes imposées (économies, hausses d'impôts, en pt de PIB avant décote ; impôts sur les plus aisés comptés pour moitié) : nourrit la contestation
  const unpop=Math.max(0.15,Math.min(1,grossNeg/3));
  // recul face à la contestation : il porte sur les pertes (économies, hausses d'impôts), pas sur les dépenses déjà engagées (1995, 2006, 2018 : mesures retirées, dépenses ajoutées)
  const progAt=r=>-(progPos+progNeg*r);
  // revenus des ménages : gains (dépenses, baisses d'impôts) en entier, pertes sur les plus aisés réduites par la fuite seulement, autres pertes × crédibilité ; Md€ de fin de mandat rapportés aux revenus de fin de mandat
  const uS=(b.gdpMd/GP); let paEff=null, decEff=null;
  let paNeg={}, decNeg=null; // pertes des ménages, séparées pour le recul face à la contestation
  if(p.paMeasures&&typeof microsimSplit==="function"){const S=microsimSplit(p.paMeasures,leakM); paEff={}; for(const g in S.pos.pa){paEff[g]=uS*S.pos.pa[g]*realSp; paNeg[g]=uS*(S.top.pa[g]*realSp+S.neg.pa[g]*real);} decEff=S.pos.deciles.map(v=>uS*v*realSp); decNeg=S.pos.deciles.map((_,i)=>uS*(S.top.deciles[i]*realSp+S.neg.deciles[i]*real));}
  else {paEff={}; for(const [g] of GROUPS){paEff[g]=(p.pa?p.pa[g]:0)*real; paNeg[g]=0;} decEff=(p.paDec||Array(10).fill(0)).map(v=>v*real); decNeg=Array(10).fill(0);}
  // économies non détaillées : la moitié retombe sur les ménages (prestations, services payants), répartie à parts égales par personne, l'autre moitié sur les services publics
  const inhMd=(p.paMeasures||[]).filter(m=>/h[ée]ritage|succession/i.test(m[0])&&m[1]<0).reduce((a,m)=>a-m[1],0); // Md€ de hausse des droits sur les héritages
  const RP=[null,{pi:1,r:-1.5},{pi:2,r:-2.5}][b.repr||0]||null; // répression financière (hypothèse commune) : la BCE tolère plus d'inflation et les taux restent sous l'inflation (taux plafonnés, banques et assureurs incités à détenir de la dette publique), comme en 1945-1980
  const RPpa={}; let RPdec=Array(10).fill(0); if(RP&&typeof microsim==="function"){const M=microsim([["repr",-(-RP.r)/100*b.reprSav/uS,b.reprComp?"epargneP":"epargne"]],0); for(const g in M.pa) RPpa[g]=uS*M.pa[g]; RPdec=M.deciles.map(v=>uS*v);} // appliqué en entier à partir de 2028, hors calendrier du programme et hors recul face à la rue (hypothèse commune) // coût caché : les épargnants perdent l'écart de rendement réel sur ≈ 3 000 Md€ d'épargne rémunérée (dépôts, livrets, fonds en euros de l'assurance-vie)
  const ndSav=Math.max(0,-(CD.resid||0)); if(ndSav>0&&typeof microsim==="function"){const M=microsim([["nd",-ndSav*0.5*GP/100,"social"]],0); for(const g in paEff) paNeg[g]+=uS*M.pa[g]*real; decNeg=decNeg.map((v,i)=>v+uS*M.deciles[i]*real);}
  const entrMd=(CD.cP.entr*realSp+CD.cN.entr*real)*(p.gdpRef||b.gdpProg||b.gdpMd)/100; // Md€ de baisse (+) ou de hausse (−) des prélèvements sur les entreprises, tous postes compris (mesures, impôts non détaillés, postes du simulateur)
  let compLevPrev=0;
  const xPrev={}, imp=[]; for(const k in comp) xPrev[k]=0; gap=b.gap0||0; let gapO=b.gap0||0, struct=0, sOtherPrev=b.pd0, migN=0, migW=0, migLevelPrev=0, oilLevPrev=0, pDevPrev=0, depPrev=1, subLevPrev=0; const billHist=[];
  const o={ration:[0],sect:[Object.assign({inv:0},SECT0)],levy:[0],natDiv:[0],prisonD:[133],judgeLoad:[100],theftI:[100],secCost:[0],demRisk:[0],libdem:[DEMO.fr.v2x_libdem],povA:[b.pov0],retreat:[0],tensGdp:[0],house:[100],rent:[100],ca:[-0.4],defEtat:[4.4],defSecu:[0.2],defLoc:[0.5],inh:[10],succ:[0.5],brent:[69],icf:[b.icf0],births:[b.births0],mig:[0],nw:[b.nw0],react:[0],spread:[0.75],rating:[0],defense:[b.def0],growth:[b.realg],infl:[b.infl],youth:[b.youth0],po:[b.po0],dep:[b.dep0],energy:[b.energy0],artif:[b.artif0],cons:[b.cons0],sp:[b.sp0],ratioEl:[(LEV[9]+IK[9])/(LEV[0]+IK[0])],nveMod:[(LEV[0]+IK[0]+LEV[1]+IK[1]+LEV[2]+IK[2])/3],ratioMon:[LEV[9]/LEV[0]],emp55:[emp55],w10:[w10],snow:[0],prim:[0],debt:[d],def:[null],unemp:[u],gini:[b.gini0],pov:[b.pov0],health:[0],heat:[b.heatBase],tension:[40],burden:[burden],co2:[co2],pm:[b.pm0],pens:[b.pensBal0],retliv:[b.retLiv0-0.42],pa:{}};
  for(const [g] of GROUPS) o.pa[g]=[100];
  const dmS=DEMO[b.demSet||"central"], dmD=p.demD!=null?p.demD:demDelta(p.grid), dmLd=[], dmG=[]; let dmSurv=1, dmLg=DEMO.fr.lgdp; // risque d'érosion démocratique : indice et croissance par habitant des cinq dernières années
  for(let k=5;k>=1;k--){dmLd.push(DEMO.fr.v2x_libdem-DEMO.fr.ld5*k/5); dmG.push(DEMO.fr.gdp5/5);} dmLd.push(DEMO.fr.v2x_libdem);
  for(let t=START+1;t<=END;t++){
    const SH=[[b.shock,b.shockYear],[b.shock2||"none",b.shockYear2||0]], hasS=(ty,k)=>SH.some(([x,Y])=>x===ty&&t-Y===k), z={real:0,infl:0,spread:0,euMult:1,pd:0,deaths:0,tension:0}; let deathsClim=0, deathsEpid=0;
    if(RP&&t>=2028) z.tension+=3*RP.pi; // inflation durable : mécontentement, comme un choc d'inflation modéré (3 points de tension par point d'inflation)
    const EX=b.ext||null, exAt=k=>EX&&EX[k]&&EX[k][t]||0; z.real+=exAt("g"); z.infl+=exAt("pi"); z.pd+=exAt("pd"); z.tension+=exAt("ten"); // contexte imposé, année par année (test sur les mandats passés)
    if(b.elnino){ const q=shockAt("elnino",2027,t), sc=[0,1,2,3][Math.min(3,b.elnino)]; for(const kk of ["real","infl","tension"]) z[kk]+=q[kk]*(kk==="tension"?Math.min(2,sc):sc); if(b.elnino>=2&&t>=2027&&t<=2028) z.spread+=0.1*(sc-1); if(t===2027) E(t,"shock",b.elnino>=3?SHOCKTXT.elnino3:b.elnino>=2?SHOCKTXT.elnino2:SHOCKTXT.elnino); }
    for(const [ty,Y] of SH){ if(ty==="none") continue; const q=shockAt(ty,Y,t); for(const kk of ["real","infl","spread","pd","tension"]) z[kk]+=q[kk]; z.euMult=Math.max(z.euMult,q.euMult); if(q.cap!=null) z.cap=Math.min(z.cap??99,q.cap); if(ty==="climat") deathsClim+=q.deaths; if(ty==="pandemie") deathsEpid+=q.deaths; } // deux chocs possibles sur vingt ans
    if(mode!=="annonce"&&!(crisis!==null&&progEnd===null&&!(b.exit==="refus"||(p.defaut||0)>0||b.shock==="eurofract"||b.shock2==="eurofract"))){ const tgt=1-0.4*Math.max(0,Math.min(1,(tension-60)/20)); retreat=tgt<retreat?Math.max(tgt,retreat-0.1):Math.min(tgt,retreat+0.03); } // recul progressif au-delà de 60 de tension (jusqu'à 40 % du programme à 80), et retour lent quand la tension retombe
    if(mode!=="annonce" && retreat<0.97){ if(!retreatSaid&&p.id!=="statu"){retreatSaid=true;E(t,"retreat","Tension sociale au-dessus de 60 : le gouvernement recule progressivement sur une partie du programme (jusqu'à 40 % quand la tension atteint 80).");} } // recul face à la contestation
    if(t===2027&&p.id!=="statu") E(t,"start",p.phaseProf?(p.startTxt||"Entrée en vigueur du budget."):"Entrée en vigueur du programme, montée en charge sur cinq ans.");
    for(const [ty,Y] of SH) if(t===Y&&ty!=="none") E(t,"shock",SHOCKTXT[ty]);
    if(t===2027&&p.bce>0) E(t,"bce",bceOn?"Gel de la dette détenue par la BCE accepté : charge d'intérêts allégée.":"Gel de la dette détenue par la BCE refusé (probabilité d'acceptation retenue : "+Math.round(bceProb*100)+" %) : pas d'allègement des intérêts.");
    const phase=t<2027?0:p.phaseProf?(p.phaseProf[t]??p.phaseProf.after??1):Math.min((t-2026)/5,1); // montée en charge : cinq ans pour un programme élu en 2027 ; profil propre pour un budget déjà voté (scénario du gouvernement)
    // seniors : report ou avancée de l'âge de départ
    const sh0=p.ageShift||0, agePh=sh0>0?ramp(t,2026,2027+4*sh0):ramp(t,2026,2027+1.5*Math.abs(sh0));
    const sh=sh0*b.ageEff*pol*retreat*agePh, keep=sh>0?b.seniorKeep:0.85;
    uSenLast=sh>0?sh*0.3*(1-keep):sh*0.05; ageRealLast=sh;
    const empEff=sh*10*0.35*keep, uSen=sh>0?sh*0.3*(1-keep):sh*0.05, benefitCost=sh>0?sh*(1-keep)*0.12:0;
    if(sh0!==0&&agePh>=1&&ramp(t-1,2026,sh0>0?2027+4*sh0:2027+1.5*Math.abs(sh0))<1) E(t,"age","Changement d'âge de départ achevé : effet complet sur l'emploi des seniors et sur les retraites.");
    const defSp=b.def0+b.lpm*ramp(t,2025,2030)+(p.defense||0)*(p.defense>0?realSp:real)*retreat*ramp(t,2027,2035); // défense : loi de programmation militaire pour tous, plus l'écart propre au programme
    // vieillissement hors retraites (santé, dépendance) et dégradation des retraites selon le COR, après 2030 (jusqu'en 2030, la tendance du comité d'experts les comprend déjà)
    const icfE=b.icf0+(b.icfRef-b.icf0)*ramp(t,2025,2028)+b.famElast*(p.famMd||0)*((p.famMd||0)>0?realSp:real)*retreat*ramp(t,2027,2032);
    const ageing=b.ageCost*ramp(t,2030,2050)+(b.ageOff??0)*ramp(t,2030,2050)+b.pensDef*(0.15*ramp(t,2030,2050)-(icfE-1.45)/0.25*ramp(t,2045,2070)); // Haut-commissariat à la Stratégie et au Plan (France 2035-2050, juillet 2026), politique inchangée : santé et autonomie +1,4 pt de PIB en 2050, retraites +0,2 (le COR : dépenses stables, la baisse des ressources vient surtout de transferts entre administrations, sans effet sur le solde public), contreparties −1,3 (éducation −0,6 avec la natalité, prestations familiales et indexées −0,4, rémunérations publiques −0,3) ; les quatre cinquièmes après 2030, la tendance du comité d'experts comprenant les années 2026-2030
    // engagement OTAN (La Haye, 2025 : 3,5 % du PIB en 2035) au-delà de la loi de programmation, sauf pour les programmes qui le rejettent ; un renfort de défense propre au programme en tient lieu
    const natoX=p.nato===0?0:Math.max(0,b.natoGap-Math.max(0,p.defense||0))*ramp(t,2030,2035);
    let s=b.pd0-progAt(retreat)*phase-(BL&&t>=2027?BL.bal:0)+benefitCost+(p.defInA?0:defSp-b.def0)+ageing+natoX; // défense déjà financée dans l'objectif de déficit des programmes construits à partir d'une cible
    // règle de réaction des gouvernements suivants (après le mandat 2027-2032) : ils corrigent le déficit quand la dette continue de monter
    if(t===2032) dRef=b.d0; // référence : la dette de 2025
    const react=t>=2032&&dRef!==null?Math.min(b.reactMax,b.fiscalReact*Math.max(0,d-dRef))*ramp(t,2031,2040):0; // montée progressive sur huit ans, pour éviter un à-coup de croissance
    s-=react;
    if(react>0.3&&!reactSaid){reactSaid=true;E(t,"react","Après 2031, les gouvernements suivants corrigent une partie du déficit en fonction du niveau de la dette (règle de réaction budgétaire).");}
    const refus=b.exit==="refus"||(p.defaut||0)>0||b.shock==="eurofract"||b.shock2==="eurofract"; // un défaut unilatéral ferme l'accès au programme européen // sortie de crise : programme européen (prêts contre économies) ou refus (contrôle des capitaux, financement national, sortie de fait de l'euro)
    // régime de programme : cinq ans au moins, prolongé tant que le déficit n'est pas ramené sous le plafond du filet BCE (dix ans au plus, comme la Grèce) ; en cas de refus, cinq ans de financement contraint
    const inProg=crisis!==null&&progEnd===null;
    if(inProg){ const s0=s; s=lastDef>3?Math.min(s,sPrev-(refus?0.75:1.5)):Math.min(s,sPrev); s=Math.max(s,s0-b.forcedMax); forcedCum=Math.max(0,s0-s); } // ajustement imposé pendant le programme
    else if(crisis!==null&&forcedCum>0){ const intPrev=lastDef-o.prim[o.prim.length-1]; forcedCum=Math.min(forcedCum,Math.max(0,s+intPrev-3)); s-=forcedCum; if(forcedCum<0.05&&!relSaid){relSaid=true;E(t,"release","Fin du programme : le déficit tenant sous 3 %, les économies imposées sont relâchées.");} } // ensuite, les économies imposées ne restent que pour tenir le déficit sous 3 %
    // climat
    const adapt=Math.min(1,Math.max(0,p.climInv*realSp)/b.climNeed)*ramp(t,2027,2035);
    const climDrag=t>=2027?C.dmg*(1-0.5*adapt):0;
    // IA
    const cushion=Math.min(1,0.2+(p.aiCushion-0.2)*(p.aiCushion>0.2?realSp:real)), adopt=1+(p.aiAdopt-1)*pol; // adoption de l'IA : orientation politique, pas un montant budgétaire
    const aiRamp=ramp(t,2026,2032), aiProd=I.prod*adopt*aiRamp*(t<=b.aiFade?1:Math.max(0,1-(t-b.aiFade)/6)); // gain de productivité de l'IA : effet de niveau étalé sur une quinzaine d'années, puis la croissance revient à sa tendance
    const hump=t<=2034?ramp(t,2026,2032):Math.pow(0.85,t-2034);
    const aiDisp=I.disp*hump*(1-cushion); const youthK=(b.aiYouth??0.4)/0.095, aiYouthX=aiDisp*(youthK-b.youth0/b.u0); // part des pertes d'emplois liées à l'IA portée par les 15-24 ans (≈ 9,5 % des actifs) : elles passent d'abord par les embauches qui n'ont pas lieu (Banque de France et HEC, novembre 2026 : CDI des 21-29 ans −28,3 % dans les métiers les plus exposés contre −7,5 % ailleurs)
    // croissance
    const lr=t>=2032?p.longRun*pol*ramp(t,2031,2039):0;
    const scar=(crisis!==null&&t-crisis>=1&&t-crisis<=6)?0.4:0; // séquelles durables d'une crise (six ans après son déclenchement)
    const rttPh=p.rtt?pol*retreat*ramp(t,2026,2031):0; // (défini ici, utilisé plus bas)
    // canal compétitivité : coût du travail changé par le programme (Smic : diffusion 0,2 ; 32 h payées 35 : +2,5 % ; impôts et aides des entreprises : moitié sur les coûts, rapportés à 1 500 Md€ de masse salariale) → exportations et parts de marché (exportations 33 % du PIB, transmission 0,5, élasticité-prix 0,7 ; CEPII, Banque de France) ; effet de niveau, étalé sur trois ans
    const ulcX=0.2*(p.smicCost||0)*realSp*retreat*ramp(t,2026,2029)+2.5*rttPh-0.5*entrMd/15*retreat*ramp(t,2026,2030); // en % du coût du travail
    const compLev=-(b.ulcGdp||0)*extS*ulcX, compG=compLev-compLevPrev; compLevPrev=compLev;
    const rttSupply=p.rtt&&t>=2027&&t<=2031?-0.12*(1-b.rtt)*pol*retreat:0;
    // rendement des services publics (éducation, santé : effet après 5 ans) et de l'investissement public (après 3 ans)
    spHist.push((p.spServ||0)*((p.spServ||0)>0?realSp:real)*retreat*phase); invHist.push((Math.max(0,p.climInv)-0.2)*realSp*retreat*phase);
    const KSp=KS, KIp=KI; KS=KS*0.95+(spHist.length>5?spHist[spHist.length-6]:0); KI=KI*0.97+(invHist.length>3?invHist[invHist.length-4]:0);
    const pubRet=b.spRet*(KS-KSp)+b.invRet*(KI-KIp); // invRet = 0 par défaut : le rendement de l'investissement public est déjà dans son multiplicateur
    // inégalités et croissance de long terme (OCDE, Cingano 2014 : surtout via l'éducation des ménages modestes) : effet décalé de trois ans, réglable, nul en lecture libérale
    const giniLag=o.gini.length>=3?o.gini[o.gini.length-3]:b.gini0, ineqDrag=b.ineqGrowth*100*(giniLag-b.gini0)*ramp(t,2027,2047); // effet qui passe surtout par l'éducation des enfants : il monte en puissance sur vingt ans
    // solde migratoire : écart à la tendance (milliers par an), réduit par la solidité juridique comme les autres mesures touchant aux droits ; il change le nombre d'actifs, donc le PIB total (le PIB par habitant bouge peu)
    const migReal=mode==="annonce"?1:mode==="pondere"?f:(p.legal==null?1:p.legal);
    const dm=(p.migDelta||0)*migReal*retreat*ramp(t,2026,2030); migN+=dm; migW+=dm*b.migWork;
    const migLevel=b.migGdp*migW/b.emp0*100, migGrowth=migLevel-migLevelPrev; migLevelPrev=migLevel;
    const supply=migGrowth+compG+(t>=2027&&t<=2036?p.supply*pol:0)+lr+aiProd-climDrag-scar+0.17*(empEff-empPrev)+rttSupply+pubRet-ineqDrag; empPrev=empEff;
    if(t===2032&&Math.abs(p.longRun*pol)>=0.03) E(t,"lr",(p.longRun>0?"Les réformes commencent à relever":"Les réformes commencent à freiner")+" la croissance de long terme ("+(p.longRun>0?"+":"")+(p.longRun*pol).toFixed(2)+" pt par an à terme).");
    const gapPrev=gap, structPrev=struct;
    const dec0=decEff;
    // effet des mesures du programme sur l'activité : multiplicateur propre à chaque type de mesure, selon le temps écoulé
    const progBal=progAt(retreat)*phase+(BL&&t>=2027?BL.bal:0), dx={}; let dxAny=false;
    const defOut=(p.defInA?0:defSp-b.def0)+natoX; // défense hors effort annoncé (loi de programmation pour tous) : traitée comme une dépense de fonctionnement
    for(const k in comp){const x=(compPos[k]+compNeg[k]*retreat)*phase+(k==="fonct"?defOut-react:0)+(BL&&t>=2027?(BL.comp[k]||0):0); dx[k]=x-xPrev[k]; xPrev[k]=x; if(Math.abs(dx[k])>1e-9) dxAny=true;} // la règle de réaction passe par le même mécanisme que les mesures (même multiplicateur, mêmes effets durables)
    if(dxAny) imp.push({t,dx});
    let cyc=0; struct=0;
    const slackF=Math.max(0.7,Math.min(1.5,1+(b.slackK||0)*(u-b.uStar))); // multiplicateurs plus forts quand le chômage dépasse son niveau structurel (Auerbach et Gorodnichenko 2012, Blanchard et Leigh 2013), plus faibles en dessous ; contesté (Ramey et Zubairy 2018) : nul en lecture centrale
    for(const q of imp){const h=t-q.t+1, w=ramp(h,3,10); for(const k in q.dx){const e=q.dx[k]*multAt(k,h)*b.multScale*slackF; cyc+=e*(1-w); struct+=e*w;}} // la part durable devient un effet sur le niveau du PIB potentiel
    // autres variations du solde (ajustement imposé, règle de réaction, défense hors programme…) : multiplicateur moyen, plus fort en crise
    const sOther=s+progBal-defOut+react; // hors programme, défense et règle de réaction (déjà dans les impulsions) : il reste l'ajustement imposé en crise et les tendances
    const sPrevM=o.spread[o.spread.length-1], finG=(t>=2028&&!(crisis!==null&&t-crisis<=3))?-(b.spreadGdp??0.1)*(Math.min(sPrevM,b.crisisPrem)-(b.spreadAnchor??1.5)):0; // conditions financières (au-delà du seuil de crise, c'est le choc de crise qui joue) : l'écart de taux de l'année précédente passe aux taux des crédits aux entreprises et aux ménages (50 % en un trimestre, tout en un an : Albertazzi et al., Banque d'Italie, 2012) et freine l'investissement ; à l'équilibre, −0,2 % de PIB par point d'écart au-delà de celui de fin octobre 2026 (FMI, Italie 2018 : −0,2 à −0,4 % en deux ans) ; en crise, l'effet est déjà dans le choc de crise
    const gapOPrev=gapO; gapO=0.5*gapO-(inProg?Math.max(b.mult,1.5):b.mult)*(sOtherPrev-sOther)+z.real+finG+(crisis===t-1?(refus?-5:-3.5):crisis===t-2?(refus?-1.5:-2):crisis===t-3?(refus?-0.5:-1):0); sOtherPrev=sOther; // choc de la crise sur trois ans (resserrement du crédit, banques fragilisées), en plus des économies imposées : calé sur le Portugal, l'Espagne et l'Italie en 2011-2013 (PIB −5 à −7 % en trois ans, chômage +4 à +5 points)
    const hystLoss=(crisis!==null&&t-crisis>=1&&t-crisis<=6)?0:b.hyst*Math.max(0,-gapOPrev); // séquelles durables des récessions et ajustements hors programme (les effets durables des mesures sont déjà dans les multiplicateurs ; en crise, ils sont comptés à part)
    gap=gapO+cyc;
    // énergie et pétrole : écart au scénario « tendance » (déjà compris dans la conjoncture 2026-2028) ; l'exposition suit la consommation d'énergies fossiles du programme
    const EN=ENERGY[b.energy]||ENERGY.tendance, pT=interpYear(ENERGY.tendance.p,t), pS=interpYear(EN.p,t)+(hasS("petrole",0)?45:hasS("petrole",1)?25:0);
    const fdep=depPrev, pDev=pS-pT; // exposition : consommation fossile de l'année précédente (indice 2025 = 1)
    let ration=0; if(EN.supply){const sup=interpYear(EN.supply,t); ration=Math.max(0,fdep-sup);} // pétrole demandé au-delà de l'offre disponible
    const oilLev=-b.oilGdp*pDev*fdep-b.oilCoupling*ration*100*0.39; // niveau du PIB, en % (le pétrole pèse 39 % de l'énergie finale)
    const oilGrowth=oilLev-oilLevPrev; oilLevPrev=oilLev;
    const oilInfl=b.oilPi*(pDev-pDevPrev)*fdep; pDevPrev=pDev;
    // indépendance énergétique : les importations fossiles évitées par rapport à la tendance (−1,8 %/an) deviennent en partie de la production en France
    const depTrend=Math.pow(1-b.co2Base/100,t-1-START), priceF=0.75*pS/69+0.25*Math.max(0.6,pS/69);
    const subLev=b.importSub*b.energy0*priceF*(depTrend-fdep)/b.gdpMd*100, subGrowth=subLev-subLevPrev; subLevPrev=subLev;
    // coût de la transition : des investissements qui remplacent les énergies fossiles sans accroître la capacité de production (Pisani-Ferry et Mahfouz, 2023)
    const transCost=t>=2027&&t<=2035?b.transDrag*Math.max(0,(p.climInv||0)-0.2)*realSp*retreat*phase:0;
    const billBase=b.energy0*fdep, bill=billBase*(0.75*pS/69+0.25*Math.max(0.6,pS/69)), billT=billBase*(0.75*pT/69+0.25*Math.max(0.6,pT/69));
    const billRef=billHist.length?billHist.slice(-3).reduce((a,v)=>a+v,0)/Math.min(3,billHist.length):bill; billHist.push(bill);
    const shield=b.bouclier*Math.max(0,bill-Math.max(billRef,billT))/b.gdpMd*100; // aides publiques temporaires face à une hausse brutale (bouclier tarifaire) : elles s'éteignent quand les prix se stabilisent
    if(hasS("petrole",0)) E(t,"oil","Flambée du pétrole : +45 $ le baril, puis +25 $ l'année suivante (type 2022). Facture énergétique, inflation, aides publiques.");
    const near=NEAR[t]||{g:0,pi:0}; // conjoncture : Banque de France, septembre 2026
    const uProg=(t>=2027?p.uStruct*(b.uStructScale??1)*pol:0)+smicUprev; const uLev=-b.uGdp*uProg, uG=uLev-uLevPrev; uLevPrev=uLev; // chômage structurel changé par le programme (assurance chômage, Smic) : moins d'actifs occupés, donc moins de PIB
    cumProg+=progBal; const crowdLev=b.crowd*cumProg, crowdG=crowdLev-crowdPrev; crowdPrev=crowdLev; // éviction : la dette publique ajoutée (ou retirée) par le programme détourne (ou libère) une partie de l'épargne pour l'investissement privé (CBO : 0,33 € par € de déficit, part du capital 0,35 ; zone euro ouverte : moitié) ; effet de niveau sur le PIB, la tendance de référence comprenant déjà le statu quo
    const lfG=b.demog?interpYear(LF,t)-LF[2026]:0; // ralentissement puis baisse de la population active
    const tensLev=-(b.tensCost||0)*Math.max(0,tension-60), tensG=tensLev-tensLevPrev; tensLevPrev=tensLev; // tension forte (grèves, blocages, incertitude) : activité perdue tant qu'elle dure, récupérée ensuite (gilets jaunes : −0,1 pt de PIB au 4e trimestre 2018, Insee)
    const realg=b.realg+tensG+lfG+crowdG+uG+oilGrowth+subGrowth-transCost+supply+(gap-gapPrev)+(struct-structPrev)-hystLoss+(b.calib?near.g:0);
    const kc=crisis===null?-1:t-crisis, exitInfl=refus&&kc>=1&&kc<=3?[0,6,3,1][kc]:0; // refus : dévaluation de la nouvelle monnaie ou financement monétaire (Argentine 2002, Islande 2008 : 15 à 25 % d'inflation ; ici plus modéré)
    const crisisDisinfl=(!refus&&kc>=1&&kc<=3)?[0,-1.0,-0.7,-0.3][kc]:0; // crise avec programme : désinflation (Espagne, Portugal, Italie 2012-2014)
    const pi=(RP&&t>=2028?RP.pi:0)+b.infl+oilInfl+exitInfl+crisisDisinfl+(t>=2029?b.phil*(b.uStar+uProg+aiDisp+uSen-1.1*b.rtt*rttPh-u):0)+(b.calib?near.pi:0)+z.infl+(t===2027||t===2028?p.inflImp*realSp:0); // effet sur les prix des mesures appliquées en entier (Smic, TVA)
    // pauvreté et dépenses publiques : surcoûts de santé, d'éducation et de justice liés à la pauvreté (39 Md€ pour environ 9,8 millions de personnes, Collectif Alerte et Oliver Wyman, 2024),
    // en Md€ par point de taux de pauvreté au-dessus ou au-dessous de 2025, avec un effet qui s'installe sur plusieurs années (les personnes concernées sont proches du seuil : effet partiel)
    const climF={aucun:0,moderee:0.8,forte:1,tresforte:1.3}[b.clim]||1, climBud=b.climCost*(0.13*(1+ramp(t,2025,2050))*climF*(1-0.4*adapt)-0.13); // intempéries : catastrophes naturelles (part publique de la CCR), calamités agricoles, réparations publiques ; ≈ 0,13 % du PIB en 2025, doublement d'ici 2050 (France Assureurs), réduit par l'adaptation
    const povCost=climBud+b.povSave*povS/b.gdpMd*100+b.uDef*((t>=2027?p.uStruct*(b.uStructScale??1)*pol:0)+smicUprev); // + allocations chômage et recettes perdues quand le chômage structurel change
    const natMd=p.natio||0, natOn=natMd>0&&t>(p.natioYear||b.natioYear), natDiv=natOn?natMd/(1+b.natioPrem)*b.natioYield*Math.max(0.3,1+b.natioOil*(pS-69)/69)/GP*100:0; // dividendes de la participation publique dans TotalEnergies : rendement de 4,4 % (≈ 7,6 Md€ de dividendes en 2025 pour 174 Md€ de capitalisation), qui suit le prix du pétrole (bénéfice à peu près proportionnel au Brent autour de 69 $)
    o.natDiv.push(natDiv);
    const levyRev=((p.levy||0)>0&&t>=b.levyYear&&t<b.levyYear+b.levyYears)?p.levy*(1-(mode==="annonce"?0:b.levyLeak))*realSp/b.levyYears/GP*100 /* impôt sur les plus aisés : réduit par l'évitement seulement, comme les autres (règle commune, audit du 14 novembre 2026) */:0; o.levy.push(levyRev); // contribution exceptionnelle sur les grands patrimoines, payée en dix fois et affectée au désendettement ; 30 % perdus (évitement, sous-évaluation, départs), moins que pour un impôt annuel grâce à la date de valorisation fixe (1945 : évitement réel mais limité, Brassac 2026)
    const reprCost=(RP&&b.reprComp&&t>=2028)?(2*RP.pi+0.1*b.reprSav*(-RP.r)/100)/b.gdpMd*100:0; // compensation ciblée : Smic, minima, APL et petites pensions indexés sans retard (≈ 2 Md€ par point d'inflation pour le budget ; le Smic est payé par les employeurs), épargne des quatre premiers déciles protégée par le livret d'épargne populaire (≈ 10 % de l'épargne rémunérée)
    const pd=s+povCost-natDiv-levyRev+reprCost-b.stab*gap+z.pd+(b.calib&&near.pd?near.pd:0)+shield-b.migFisc*migN/1000+I.tax*hump*(1-0.5*cushion)+b.aiCost*Math.max(0,cushion-0.2)/0.8*hump*I.disp/1.2+((p.sanction&&t>=2028&&t<=2031)?p.sanction:0); /* scénario (tests) : sanctions européennes, fonds gelés et amendes, en points de PIB */ // l'amortisseur IA (formation, accompagnement) a un coût
    const sm=(x,th)=>Math.max(0,Math.min(1,(x-th+1)/2)), notch=(burden>8?1:0)+(burden>11?1:0)+(burden>14?1:0);
    const rating=b.ratingW*(0.2*sm(burden,8)+0.4*sm(burden,11)+0.8*sm(burden,14)); // dégradations de note : vers 8, 11 et 14 % des recettes, sans saut brutal
    if(t>2027&&lastDef<defPrevP-0.05) polF*=b.premPolDecay; defPrevP=lastDef; const polPrem=b.premPol*polF; // prime d'instabilité politique actuelle : elle ne se résorbe après l'élection que les années où le déficit baisse (audit du 3 novembre 2026)
    const endo=(b.premEndo??1)>0, cPrem=b.noCrisis?1e9:b.crisisPrem; // courbes principales sans crise imposée (noCrisis) : le risque de crise est donné en probabilité par les tirages ; // marchés : taux stables par défaut, comme les projections officielles (Commission, Haut-commissariat) ; variante « stress » : la prime monte avec la dette et le déficit
    const piPrev=o.infl[o.infl.length-1], defAdj=lastDef-Math.max(0,piPrev-2)*d/100; // déficit corrigé de l'érosion de la dette par l'inflation au-delà de 2 %
    const annPrem=(t>=2027&&mode!=="annonce")?(b.premAnn||0)*extS*Math.max(0,progPos+progNeg)*(0.5+0.5*phase)*Math.pow(0.6,t-2027):0; // prime d'annonce : les marchés réagissent à un programme qui dégrade le solde (montants crédibles), avant les déficits réalisés, puis elle s'estompe (Italie 2018, Royaume-Uni 2022)
    let prem=annPrem+(endo?b.prem*Math.max(0,defAdj-3)+b.kDebt*Math.max(0,d-(b.debtRef??120))/10+rating+polPrem:(b.premFix??1.5))+(b.calib&&near.prem?near.prem:0)+(t>=2027?p.eu*(1-((p.bce||0)>0?0.5*ally:0))*euW*z.euMult*(t<=2031?1:Math.pow(0.8,t-2031)):0)+z.spread; // conflit avec l'UE : prime pleine pendant le mandat, puis elle s'estompe (accord, alternance ou habitude des marchés)
    if((p.defaut||0)>0&&t>(p.defautYear||2028)) prem+=b.defPrem*p.defaut/0.3*Math.pow(0.85,t-(p.defautYear||2028)-1); // après un défaut, les prêteurs exigent une prime durable, d'autant plus forte que la perte a été lourde (Cruces et Trebesch, 2013)
    if(b.sNoise&&t>=2027) prem*=b.sNoise[t-START]; // humeur des marchés (tirages seulement) : l'écart est multiplié par un facteur aléatoire persistant, de moyenne 1, calé sur la volatilité de l'écart avec l'Allemagne (zone euro, 2008-2025)
    if(z.cap!=null&&!((p.eu||0)>0)) prem=Math.min(prem,z.cap); if(p.ecbDirect&&t>=2028) prem=Math.min(prem,1.0); /* scénario (tests) : traité révisé, la BCE achète directement la dette et plafonne les taux */ if(p.ecbProtect&&t>=2027) prem=Math.min(prem,p.ecbProtect); /* scénario (tests) : « trop gros pour tomber », la BCE plafonne l'écart malgré le conflit */ // la BCE protège les pays qui ne sont pas en conflit avec l'UE (comme le TPI depuis 2022)
    if(tpi!==null&&lastDef>b.tpiDef+1){tpi=null;E(t,"tpioff","Le déficit dérive de nouveau au-delà de "+(b.tpiDef+1).toFixed(0)+" % du PIB : la BCE retire son filet.");}
    const kc0=crisis===null?-1:t-crisis;
    if(inProg&&kc0>=5){ // fin du programme : comptes redressés (filet de la BCE : OMT, Irlande et Portugal), ou dix ans écoulés
      if(refus){ progEnd=t; progEnds.push(t); }
      else if(lastDef<=b.tpiDef){ progEnd=t; progEnds.push(t); tpi=t; E(t,"tpi","Programme achevé, déficit ramené sous "+b.tpiDef.toFixed(0)+" % : le pays devient éligible aux achats de la BCE (OMT), qui plafonnent la prime."); }
      else if(kc0>=10){ progEnd=t; progEnds.push(t); E(t,"progend","Dix ans de programme sans ramener le déficit sous "+b.tpiDef.toFixed(0)+" % : fin des prêts officiels, retour au marché."); }
      else if(kc0===5) E(t,"progext","Cinq ans après la crise, le déficit reste au-dessus de "+b.tpiDef.toFixed(0)+" % : le programme est prolongé, économies imposées comprises."); }
    if(crisis!==null && progEnd!==null && t>progEnd && kc0>=8 && tpi===null && prem>cPrem){ crisis=t; crisisN++; progEnd=null; E(t,"crisis","Nouvelle crise de financement : le programme achevé, les comptes ne sont pas redressés et la prime de risque dépasse de nouveau le seuil."); } // une rechute reste possible après un programme
    const dY=p.defautYear||2028; if((p.defaut||0)>0&&t===dY){if(crisis===null){crisis=t;crisisFirst=t;} E(t,"default","Défaut unilatéral : paiements suspendus, "+Math.round(p.defaut*100)+" % de la dette détenue hors banque centrale annulés. Plus d'accès aux marchés : contrôle des capitaux, financement national, sortie de fait de l'euro.");}
    if(t>=2027 && crisis===null && tpi===null && prem>cPrem){
      if(p.eu*euW<0.2 && lastDef<=b.tpiDef){tpi=t; if(tpiFirst===null) tpiFirst=t;} else {crisis=t; crisisFirst=t;} // filet de la BCE (TPI) : seulement si le déficit est sur une trajectoire conforme aux règles européennes
    }
    if(tpi===t) E(t,"tpi","Primes de risque au-delà du seuil, mais le déficit est ramené sous "+b.tpiDef.toFixed(0)+" % et les règles européennes respectées : la BCE active son filet (TPI) et plafonne les taux.");
    if(crisis===t&&refus) E(t,"crisis","Crise de financement, programme européen refusé : contrôle des capitaux, banques et épargne contraintes de financer l'État, sortie de fait de l'euro (hypothèse très incertaine). Récession plus forte, inflation, ajustement budgétaire de 0,75 pt de PIB par an.");
    else if(crisis===t&&crisisN===0) E(t,"crisis","Crise de financement : la prime de risque dépasse "+b.crisisPrem.toFixed(1).replace('.',',')+" points. Prêts d'urgence sous condition, économies imposées de 1,5 pt de PIB par an, récession et chômage.");
    if(endo&&notch>ratingPrev&&t>=2027) E(t,"rating","La charge d'intérêts dépasse "+(notch>2?14:notch>1?11:8)+" % des recettes : dégradation de la note, les taux montent."); ratingPrev=notch;
    if(tpi!==null) prem=Math.min(prem,1.0);
    if(premRef===null&&(t>=2027||!b.calib)) premRef=prem; // référence du module logement : la prime de la première année du mandat (celle de 2026 est une moyenne annuelle plus basse)
    const premMkt=prem; if(inProg) prem=refus?Math.min(prem,1.5):Math.min(prem,1.0); else if(crisis!==null&&!refus&&progEnd!==null&&t-progEnd<5&&prem>1) prem=1+(prem-1)*(t-progEnd)/5; // pendant le programme : prêts officiels proches du taux sans risque (MES, FESF : Bund + 0,5 à 1 point) ; après, la prime revient progressivement vers celle du marché (Portugal : écart encore en baisse cinq ans après la sortie de 2014) ; en cas de refus : financement national contraint à taux plafonné // prêts d'urgence à taux réduit pendant cinq ans ; en cas de refus, banques et épargnants contraints de financer l'État à taux plafonné (répression financière)
    const wNew=Math.min(0.5,b.roll+Math.max(0,lastDef)/Math.max(d,1)); const ecbAdj=b.ecb*((b.calib?near.pi:0)+oilInfl+z.infl); rf=b.mktReal+ecbAdj+exAt("r")+(RP&&t>=2028?RP.r:0); const piE=b.infl+(b.piPass??0.4)*(pi-b.infl); ieff+=(rf+piE+prem-ieff)*wNew; // le taux des titres émis suit l'inflation anticipée, pas celle de l'année (BCE, Bulletin économique 2/2023) // la BCE réagit à l'inflation de la zone euro (composantes communes : énergie, chocs, conjoncture), pas aux mesures françaises // dette à taux fixe : un huitième renouvelé chaque année au taux de marché, plus la dette nouvelle qui finance le déficit
    const depo=Math.max(0,(b.depoReal??0)+b.infl+(b.calib?near.pi:0)+oilInfl+z.infl+ecbAdj+(RP&&t>=2028?RP.pi+RP.r:0)), stS=b.stShare??0, iB=(1-b.idxShare-stS)*ieff+b.idxShare*(b.idxReal+pi)+stS*(depo+0.1+0.3*prem), /* titres courts (BTF, 7,6 % de la dette négociable, AFT août 2026) : refinancés près du taux de dépôt de la BCE */ i=((t===2027?(bS=p.bceCancel?0:(p.bce||0)*d):0), iB*(1-(t>=2027?Math.min(1,bS/Math.max(d,1))*bceOn*(p.bceFull?1:Math.max(0,iB-depo)/Math.max(iB,0.01)):0))); // dette gardée par la BCE (gel ou renouvellement) : l'État ne gagne que l'écart entre le taux de la dette et le taux versé par l'Eurosystème sur les réserves des banques qui la financent (pertes de la BCE en 2023-2024) // environ 10 % de titres indexés sur l'inflation : leur coût suit l'inflation tout de suite (comme en 2022-2023)
    const ng=(1+realg/100)*(1+(pi+(b.calib&&near.dpi?near.dpi:0))/100)-1; // déflateur du PIB distinct des prix à la consommation à court terme (énergie importée)
    const interest=d*i/100/(1+ng); // intérêts rapportés au PIB de l'année
    const bank=(crisis!==null&&t===crisis+1&&!refus)?b.bankCrisis:0; // soutien aux banques pendant la crise (Espagne 2012 : ≈ 4 % du PIB ; Portugal ≈ 3 %), compté dans la dette, pas dans le déficit
    const sf=(((p.defaut||0)>0&&t===(p.defautYear||2028))?-p.defaut*b.defPriv*d*(1-b.defDom*b.defRecap):0)+((b.calib&&near.sf)?near.sf:0)+((p.natio||0)>0&&t===(p.natioYear||b.natioYear)?p.natio/GP*100:0); // achat des actions financé par emprunt : opération financière, hors déficit mais comptée dans la dette (règles d'Eurostat) // ajustements stocks-flux (trésorerie de l'État)
    const dOld=d; if(t===2027){cS=(p.bceCancel&&bceOn)?(p.bce||0)*d:0; d-=cS;} if(t>2027&&cS>0){ if(p.bceCost) d+=cS*depo/100; cS/=(1+ng);} /* scénarios d'annulation (tests) : dette effacée en 2027 ; bceCost = la Banque de France continue de rémunérer les réserves sans recette, l'État perd ce qu'elle lui reversait */ d=Math.max(0,d*(1+i/100)/(1+ng)+pd+bank+sf); if(t===2028&&p.debtOp) d+=p.debtOp/GP*100; /* rachats d'entreprises (lecture « programme complet ») : dette sans déficit */ if(t>=2027&&bS>0) bS/=(1+ng); /* dette gardée par la BCE : montant fixe en euros, de moins en moins lourd rapporté au PIB */ o.snow.push(d-dOld-pd); o.prim.push(pd);
    lastDef=pd+interest; burden=interest/b.rev*100;
    const okunEff=(hasS("pandemie",0)||hasS("pandemie",1))?0.15:1; // activité partielle : en 2020-2021, l'emploi a été protégé malgré la chute du PIB
    const okunCr=(crisis!==null&&t-crisis>=1&&t-crisis<=3)?1.6:1; // crise de la dette : faillites et crédit coupé, l'emploi réagit plus fort (France 2008-2009 : PIB −2,9 %, chômage +1,7 point en un an, soit ≈ 0,5 au lieu de 0,3)
    const smicU=b.smicEl*(p.smicCost||0)*0.17*ramp(t,2026,2029)*pol*retreat; smicUprev=smicU; // hausse du Smic : emplois au Smic (17 % des salariés) sensibles au coût du travail
    u=u+(b.calib&&near.du?near.du:0)+b.uSpeed*(b.uStar+(t>=2027?p.uStruct*(b.uStructScale??1)*pol:0)+smicU+aiDisp+uSen-1.1*b.rtt*rttPh-u)-b.okun*okunEff*okunCr*(gap-gapPrev);
    // CO2 par secteur : tendance avec les mesures existantes, rythme changé par les règles du programme (rate, %/an en plus de la baisse), effets en niveau des mesures de prix (lvl, Mt), et investissement climatique public cumulé (climK Mt/an par Md€ au-delà du niveau actuel)
    { const CP=p.climPol, wPol=pol*retreat*(p.co2Eff??1)*(1-rb)*ramp(t,2026,2030);
      climCum+=(t>=2027?((p.climInv??0.2)-0.2)*realSp*retreat*phase*GP/100:0)*(1-rb);
      let tot=0; const lv={};
      for(const s in SECT0){ const dr=CP?(((CP.rate&&CP.rate[s])||0)+(p.co2Ref!=null?(p.co2Rate??p.co2Ref)-p.co2Ref:0)):((p.co2Rate??b.co2Base)-b.co2Base); sectL[s]=sectL[s]*(1-(SECTR[s]+dr*wPol)/100); lv[s]=sectL[s]; }
      if(CP&&CP.lvl) for(const it of CP.lvl){ const [s,mt,n,,f0,f1]=it; let w=t<2027?0:Math.min(1,(t-2026)/(n||1))*pol; if(f0&&t>f0) w*=Math.max(0,1-(t-f0)/((f1||f0+1)-f0)); lv[s]+=mt*w; }
      const cl=b.climK*climCum; for(const s in SECT0) tot+=lv[s]; tot=Math.max(0,tot-cl);
      co2=tot*(1+0.5*gap/100); o.sect.push(Object.assign({inv:-cl},lv)); }
    // pollution de l'air (PM2.5) : suit les émissions de combustion, plus un progrès technique de 1 %/an
    const pm=b.pm0*Math.pow(co2/b.co2_0,0.8)*Math.pow(0.99,t-START);
    // retraites : trajectoire COR (−0,2 % du PIB jusqu'en 2030, −0,9 % en 2045) + effet du programme (déjà compris dans le déficit)
    // natalité : fécondité de référence du COR (1,45 enfant par femme dès 2028, Insee 1,56 en 2025), plus l'effet de la politique familiale du programme (avec un an de décalage) ; les naissances n'entrent sur le marché du travail qu'après 2046, l'effet sur les retraites suit le COR (±1 pt de PIB en 2070 pour ±0,25 enfant), à partir de 2045
    const icf=b.icf0+(b.icfRef-b.icf0)*ramp(t,2025,2028)+b.famElast*(p.famMd||0)*((p.famMd||0)>0?realSp:real)*retreat*ramp(t,2027,2032);
    const births=b.births0*icf/b.icf0; o.icf.push(icf); o.births.push(births);
    const pens=(icf-1.45)/0.25*ramp(t,2045,2070)+(t<=2030?-0.2:-0.2-0.7*(t-2030)/15)+p.pensBal*(p.pensBal<0?realSp:real)*retreat*phase-0.15*(u-b.u0)+14*migW/b.emp0*Math.max(0,1-(t-2027)/30); // cotisations des actifs en plus ou en moins, effet qui s'estompe quand ils partent à la retraite (COR)
    const retliv=b.retLiv0-0.21*(t-2023)+p.retLiv*(p.retLiv>0?realSp:real)*retreat*phase-1.5*forcedCum;
    // pouvoir d'achat : croissance commune + mesures du programme + chômage + ajustement imposé + chocs d'inflation
    gdp*=1+realg/100; inflCum=inflCum*0.7+Math.max(0,z.infl)+exitInfl; // perte de pouvoir d'achat d'un choc de prix, rattrapée aux deux tiers en deux ans (Smic, minima et pensions indexés ; pouvoir d'achat par unité de consommation revenu à son niveau de 2021 dès 2024, Insee)
    // logement : prix et loyers réels. Taux immobilier ≈ taux à 10 ans + 1 ; +1 point de taux = −7 % sur les prix en deux ans (BCE, Banque de France) ; +1 % de logements en plus = −1,5 % sur les prix ; loyers : 30 % de la variation des prix, moins l'effet de l'offre
    const rMort=rf+premMkt+1, dR=rMort-(rMortPrev===null?rMort:rMortPrev); rMortPrev=rMort;
    const rcOn=(p.rentCtrl||0)*pol*retreat*ramp(t,2027,2030); // encadrement des loyers généralisé (hypothèse sur ses effets, réglable)
    const consNow=Math.max(120,b.cons0*Math.pow(1.01,t-START)*Math.max(0.6,1-b.rateSens*(premMkt-premRef))*(1+0.03*gap)*(1-0.3*b.rcSupply*rcOn)+(p.housing||0)*realSp*retreat*phase) /* l'investissement locatif privé (≈ 30 % des logements neufs) recule quand les loyers sont encadrés */, extraStock=(consNow-b.cons0*Math.pow(1.01,t-START))/38000*100;
    const hpG=0.5-3.5*dR-3.5*dRprev+0.5*(realg-1)-1.5*extraStock; dRprev=dR; hpI*=1+hpG/100; const rcLev=(-b.rcRent+b.rcSupply*100/3*ramp(t,2027,2037))*rcOn, rentG=0.3*hpGprev-0.5*extraStock+(rcLev-rcLevPrev); rcLevPrev=rcLev; hpGprev=hpG; rentI*=1+rentG/100; // encadrement : loyers plus bas pour les locataires en place, mais les logements retirés du marché locatif (vente, meublé de tourisme, usage propre) font monter les loyers des nouveaux entrants : San Francisco, −15 % de logements loués, +5 % de loyers dans toute la ville (Diamond, McQuade et Qian, 2019), soit un tiers de la baisse d'offre, sur une dizaine d'années
    o.house.push(hpI); o.rent.push(rentI);
    // pendant un programme d'aide (hors refus), les créanciers exigent l'annulation d'une partie des mesures favorables aux ménages adoptées depuis l'élection (Grèce 2012 : salaire minimum −22 %, pensions réduites ; Portugal 2012 : primes des fonctionnaires et retraités suspendues) : 25 % la première année, 50 % ensuite, rétablis progressivement en cinq ans après la sortie (Grèce : salaire minimum relevé en 2019) ; ces annulations font partie des économies imposées, pas en plus
    const kcR=crisis===null?-1:t-crisis;
    rb=(crisis!==null&&!refus&&progEnd===null)?Math.max(rb,kcR>=2?0.5:kcR>=1?0.25:0):(rb>0?Math.max(0,rb-0.1):0);
    const gainPts=decEff.reduce((a,v,i)=>a+Math.max(0,v)/100*DEC_W[i],0)*0.52*b.redistEff*phase; // gains des ménages en points de PIB (revenu disponible ≈ 52 % du PIB)
    const fHH=Math.max(0,forcedCum-rb*gainPts); // part de l'ajustement imposé qui n'a pas déjà pris la forme de ces annulations
    const rentHit={mod:0.125,jeu:0.21,moy:0.05}; // part des locataires × poids du loyer dans le revenu
    const popI=Math.pow(1+b.popG/100,t-START)*(1+migN/(b.pop0||68600)); // population : tendance, plus l'écart de solde migratoire du programme (milliers) ; le pouvoir d'achat suit le revenu par habitant, pas le PIB total (audit du 14 novembre 2026)
    for(const [g,,su,sf,si] of GROUPS){
      o.pa[g].push(100*gdp/popI*(1+(paEff[g]*(1-rb)+paNeg[g]*retreat)*b.redistEff*phase/100+(BL&&t>=2027?(BL.pa[g]||0)*b.redistEff/100:0))*(1-su*(u-b.u0+(g==="jeu"?aiYouthX*b.u0/b.youth0:0))/100)*(1-sf*fHH/100)*(1+(RP&&t>=2028?(RPpa[g]||0):0)/100)*(1-si*inflCum/100)*(1-si*(RP&&t>=2028?RP.pi*b.reprLag*(b.reprComp?({mod:0,jeu:0,ret:0.5}[g]??1):1):0)/100)*(1-(rentHit[g]||0)*(rentI-100)/100));
    }
    // revenus par décile : effet direct des mesures (microsimulation), chômage, ajustement imposé
    const k=b.redistEff*phase;
    const inc=LEV.map((L,i)=>L*(1+(dec0[i]*(1-rb)+decNeg[i]*retreat)/100*k+(BL&&t>=2027?BL.dec[i]*b.redistEff/100:0))*(1+(RP&&t>=2028?RPdec[i]:0)/100)*(1-SU_D[i]*(u-b.u0)/100)*(1-SF_D[i]*fHH/100));
    const chg=inc.map((v,i)=>100*(v/LEV[i]-1));
    const gini=b.gini0+(giniDec(inc)-G_DEC0)+I.gini*aiRamp*(1-0.5*cushion);
    const rel=0.4*chg[0]+0.6*chg[1]-chg[4]; // gain des ménages autour du seuil de pauvreté, relatif au revenu médian
    const pov=Math.max(5,b.pov0-b.povElast*rel); povS=0.8*povS+0.2*(pov-b.pov0); // le chômage agit déjà via les revenus des déciles
    const relA=0.4*chg[0]+0.6*chg[1]+100*(gdp/popI-1); // seuil figé au niveau de 2025 (en euros constants) : la croissance du revenu par habitant compte, la baisse du revenu médian ne fait pas baisser le seuil
    const povA=Math.max(3,b.pov0-b.povElast*relA);
    const hs=p.healthSpend*(p.healthSpend>0?realSp:real)*retreat*phase+(BL&&t>=2027?BL.hs:0);
    const heat=b.heatBase*Math.pow(1+C.heat,t-START)*(1-0.4*adapt)+deathsClim*(1-0.4*adapt);
    const epid=deathsEpid*(1-0.5*hs);
    const health=-0.6*(u-b.u0)-0.8*(pov-b.pov0)+6*hs*ramp(t,2027,2036)-epid/20000; // mois d'espérance de vie
    const rightsReal=mode==="pondere"?f:1; // la mobilisation répond à la tentative, même si une mesure est ensuite censurée
    const rightsT=t>=2027?b.tensionRights*(p.rightsPts||0)*rightsReal*(t===2027?1.5:retreat):0; // mobilisations contre les mesures touchant aux droits (grille qualitative)
    if(t===2027&&rightsT>=8) E(t,"rights","Fortes mobilisations contre les mesures touchant à l'égalité de traitement, aux libertés ou aux contre-pouvoirs.");
    tension=Math.max(0,Math.min(100,40+rightsT+4*(u-b.u0)+5*(pov-b.pov0)+25*(1-p.adh)*real*retreat*phase*unpop+3*Math.max(0,pi-3)+z.tension+(b.calib?(b.tensNow??0)*({2026:1,2027:0.7,2028:0.4,2029:0.2}[t]||0):0)+(crisis===null?0:(b.tensCrisis??[15,20,20,15,10,5])[t-crisis]??0)+(b.tensForced??4)*Math.min(3,forcedCum)));
    emp55=Math.min(75,b.emp55_0+(t<=2032?0.6*(t-START):0.6*7+0.2*(t-2032))+empEff);
    const wf=(p.wealthFlow||0), wEff=wf<0?wf*(1-leakM):wf;
    w10=w10+0.05+wEff*(wEff<0?1:realSp)*(wEff<0?retreat:1)*phase/b.wealthMd*100*0.52; // pertes des plus riches déjà réduites par la fuite ; gains en entier
    o.emp55.push(emp55);o.w10.push(w10);
    // logement : tendance +1 %/an, sensible aux taux (prime de risque) et à la conjoncture, plus l'effet du programme (milliers par an)
    const cons=consNow; // même calcul que pour les prix et les loyers
    // services publics individualisables (santé, école, logement, action sociale), % du PIB ; une partie de l'ajustement imposé les touche
    const sp=b.sp0+(p.spServ||0)*((p.spServ||0)>0?realSp:real)*retreat*phase+(BL&&t>=2027?BL.sp:0)-0.4*forcedCum-0.5*ndSav*real*retreat*phase;
    const ik=IK.map(v=>v*sp/b.sp0); // nveMod : niveau de vie élargi des 30 % les plus modestes (revenu + services publics en nature, € par unité de consommation ; André, Germain et Sicsic, Insee 2023)
    o.cons.push(cons);o.nw.push(b.nw0-(d-b.d0)+KI);o.react.push(react);
    // croissance, inflation, chômage des jeunes (2,6 fois le taux global), prélèvements et dépense publique, facture énergétique, artificialisation
    const tmd=p.taxMd||0, topR=Math.min(Math.max(0,tmd),p.topRev||0), taxEff=(tmd<0?tmd*realSp:(tmd-topR)*real+topR*realSp-((p.topRev||0)-(p.topCut||0))*leakM*realSp)/GP*100*retreat*phase; // hausses × crédibilité (sauf sur les plus aisés : fuite), baisses en entier
    const blTax=(BL&&t>=2027)?-((BL.comp.taxAis||0)+(BL.comp.taxLarge||0)+(BL.comp.taxMod||0)+(BL.comp.entr||0)):0; // hausses de prélèvements du budget 2027, hérité par tous (audit du 14 novembre 2026)
    const po=b.po0+taxEff+blTax+levyRev+0.3*forcedCum; /* la contribution exceptionnelle est un prélèvement obligatoire */ const dep=po+(b.rev-b.po0)+lastDef; // dépense = prélèvements + autres recettes + déficit
    const zBase=t<=2031?0.04:0.03, zanRate=p.zan?zBase+(0.01-zBase)*pol*retreat*phase:zBase;
    artifS*=1-zanRate; const artif=artifS*Math.pow(cons/(b.cons0*Math.pow(1.01,t-START)),0.6);
    { // érosion démocratique : mesures du programme (pondérées par la solidité juridique, comme les autres mesures touchant aux droits), puis risque annuel tiré du modèle V-Dem
      const lf=mode==="annonce"?1:mode==="pondere"?f:(p.legal==null?1:p.legal), ld=DEMO.fr.v2x_libdem+dmD*lf*ramp(t,2026,2029)*retreat;
      const gpc=Math.log(1+realg/100)-DEMO.pop/100; dmLg+=gpc; dmG.push(gpc); dmLd.push(ld);
      const n=dmLd.length, ld5=ld-dmLd[n-6], g5=dmG.slice(-5).reduce((a,x)=>a+x,0), B=dmS.b;
      const z=B[0]+B[1]*ld+B[2]*ld5+B[3]*(b.demPol??DEMO.fr.v2cacamps)+B[4]*(b.demMob??DEMO.fr.mob3)+B[5]*dmLg+B[6]*g5, od=Math.exp(z)*((crisis!==null&&t-crisis<5)?DEMO.crisisOR:1), p5=od/(1+od);
      dmSurv*=Math.pow(1-p5,0.2); const own=DEMO.fr.v2x_libdem-ld>=DEMO.drop-1e-9;
      o.demRisk.push(own?100:100*(1-dmSurv)); o.libdem.push(ld); }
    o.growth.push(realg);o.ration.push(fdep>0?100*ration/fdep:0);o.retreat.push((1-retreat)*100);o.tensGdp.push(tensLev);o.infl.push(pi);o.youth.push(b.youth0*u/b.u0+aiYouthX);o.po.push(po);o.dep.push(dep);o.energy.push(bill);o.brent.push(pS);depPrev=co2/b.co2_0;o.artif.push(artif);o.sp.push(sp);o.ratioEl.push((inc[9]+ik[9])/(inc[0]+ik[0]));o.nveMod.push((inc[0]+ik[0]+inc[1]+ik[1]+inc[2]+ik[2])/3);o.ratioMon.push(inc[9]/inc[0]);
    o.spread.push(premMkt);o.rating.push(notch+(crisis!==null?2:0)+(tpi!==null?1:0));o.defense.push(defSp+natoX);
    // solde extérieur courant (indicateur, sans rétroaction sur le PIB : les multiplicateurs comprennent déjà les importations) : −0,4 % du PIB en 2025 (Banque de France) ; importations = 30 % de la demande en plus ; facture énergétique ; compétitivité-coût (coût du travail : Smic, baisses de cotisations ; élasticité-prix des exportations 0,6, transmission 0,5)
    o.ca.push(-0.4-0.3*(cyc+struct+gapO)-(bill-b.energy0)/b.gdpMd*100-0.1*ulcX);
    // déficit par administration (avant transferts de compensation entre administrations) : 2025 État 4,4, Sécurité sociale 0,2, collectivités 0,5 (Insee)
    const shA={trAutres:0.8,trMod:0.5,taxLarge:0.4,taxMod:0.6,entr:0.3,fonct:0.1}, shL={inv:0.5,log:0.2,fonct:0.15}; let pA=0,pL=0; for(const k in compEff){pA+=(shA[k]||0)*compEff[k]*retreat*phase; pL+=(shL[k]||0)*compEff[k]*retreat*phase;}
    const intD=interest-2.2, dSecu=0.2+ageing+b.uDef*((t>=2027?p.uStruct*(b.uStructScale??1)*pol:0)+smicUprev)+0.5*(povCost-climBud-b.uDef*((t>=2027?p.uStruct*(b.uStructScale??1)*pol:0)+smicUprev))+0.1*intD+pA-0.3*react-0.3*forcedCum, dLoc=0.5+0.4*climBud+0.05*intD+pL-0.1*react-0.1*forcedCum;
    o.defSecu.push(dSecu); o.defLoc.push(dLoc); o.defEtat.push(lastDef-dSecu-dLoc);
    // héritages et donations : ≈ 300 Md€ par an, 15 % du revenu national (CAE, 2021), en hausse avec le vieillissement ; droits de succession ≈ 0,5 % du PIB, plus les mesures des programmes sur les héritages
    const succProg=inhMd*(1-leakM)*realSp/GP*100*retreat*phase; o.inh.push(10+0.08*(t-START)); o.succ.push(0.5+succProg);
    // justice et sécurité (31 octobre 2026) : indicateurs de résultat, sans effet sur le budget (voir la Méthode)
    { const S=p.sec||{}, ph=ramp(t,2027,2032)*pol*retreat;
      const detT=b.det0*Math.pow(1.03,Math.min(t,2030)-2026)*Math.pow(1.01,Math.max(0,t-2030)); // tendance : +3 %/an jusqu'en 2030 (≈ +5 %/an observé en 2023-2026), +1 % ensuite
      const plT=b.places0+1600*Math.max(0,Math.min(t,2032)-2026); // plan 15 000 places : ≈ 9 600 restant à livrer, sur six ans
      const pl=plT+Math.max(0,(S.places||0)-(b.places0+9600))*ph;
      let det=detT*(1+(S.pen||0)*ph)*(1+b.secU*(u-b.u0)/100); if(S.cap) det=Math.min(det,Math.max(pl,det-(det-pl)*ph));
      const magT=b.mag0+300*Math.max(0,Math.min(t,2027)-2025), mag=magT*(1+((S.mag||1)-1)*ph);
      const pol0=b.police0+1400*Math.max(0,Math.min(t,2027)-2025), police=pol0*(1+(S.police||0)*ph);
      o.prisonD.push(100*det/pl); o.judgeLoad.push(100*Math.pow(1.01,t-2025)*b.mag0/mag);
      o.theftI.push(100*(1+b.crimeU*(u-b.u0)/100)*Math.pow(police/b.police0,-b.crimeP));
      o.secCost.push(((mag-magT)*0.13+(police-pol0)*0.07)/1000+Math.max(0,pl-plT)*0.045/1000); }
    o.mig.push(migW);o.debt.push(d);o.def.push(lastDef);o.unemp.push(u);o.gini.push(gini);o.pov.push(pov);o.povA.push(povA);o.health.push(health);o.heat.push(heat+epid);o.tension.push(tension);o.burden.push(burden);o.co2.push(co2);o.pm.push(pm);o.pens.push(pens);o.retliv.push(retliv);
    sPrev=s;
  }
  o.comp=comp;o.ev=ev;o.uSen=uSenLast;o.ageReal=ageRealLast;o.topLeak=topLeak;o.annD=Math.max(0,progPos+progNeg);o.leakM=leakM; // exitTax : exit tax d'avant 2019 (plus-values latentes taxées au départ, suivi sur 15 ans), une partie de l'exil fiscal évitée (exitCut, effet modeste faute d'étude solide)
  { // indice de qualité de vie (19 novembre 2026), sur le modèle du Better Life Index de l'OCDE : neuf dimensions notées de 0 à 10 (5 = niveau de 2025), poids égaux par défaut, réglables
    const n=o.unemp.length, sc=(d,span)=>Math.max(0,Math.min(10,5+5*d/span)), at=(a,i)=>a[Math.min(i,a.length-1)];
    const pm0=o.pm[0]||1, ht0=o.heat[0]||1, W=Object.assign({},QDV_W0,b.qdvW||{}); let wS=0; for(const k in QDV_W0) wS+=W[k]||0;
    o.qdvDim={}; for(const k in QDV_W0) o.qdvDim[k]=[]; o.qdv=[];
    for(let i=0;i<n;i++){
      const pam=at(o.pa.mod,i), D={
        rev:(sc(pam-100,20)+sc(at(o.pa.moy,i)-100,20))/2,
        emp:(sc(-(at(o.unemp,i)-o.unemp[0]),3)+sc(-(at(o.youth,i)-o.youth[0]),8))/2,
        pov:(sc(-(at(o.pov,i)-o.pov[0]),4)+sc(-(at(o.gini,i)-o.gini[0]),0.03))/2,
        sante:sc(at(o.health,i),6),
        logt:sc(-((at(o.rent,i)/100)/(pam/100)-1),0.2),
        sp:sc(at(o.sp,i)-o.sp[0],2),
        env:(sc(-(at(o.pm,i)/pm0-1),0.3)+sc(-(at(o.heat,i)/ht0-1),1))/2,
        coh:sc(-(at(o.tension,i)-o.tension[0]),30),
        demo:sc(at(o.libdem,i)-o.libdem[0],0.15),
        dur:(sc(-(at(o.debt,i)-o.debt[0]),40)+sc(-(at(o.burden,i)-o.burden[0]),6))/2}; // ressources pour le bien-être futur (OCDE, How's Life?) : dette publique et charge d'intérêts
      let t=0; for(const k in QDV_W0){o.qdvDim[k].push(D[k]); t+=(W[k]||0)*D[k];} o.qdv.push(wS>0?t/wS:5);
    } }
  if(b.obs25){for(const k in b.obs25) if(o[k]) o[k][0]=b.obs25[k];} // point 2025 affiché = valeurs observées (Insee : croissance 0,8 %, inflation 0,9 %, chômage 7,7 %, 15-24 ans 19,8 % en moyenne 2025) ; le calcul part de la situation de 2026 (u0, youth0) et n'est pas modifié
  o.real=real;o.realSp=realSp;o.compEff=compEff;o.progFull=progFull;o.f=f;o.crisis=crisisFirst;o.crisisLast=crisis;o.crisisN=crisisN+(crisisFirst!==null?1:0);o.progEnd=progEnd;o.progEnds=progEnds;o.tpi=tpiFirst;return o;
}
if(typeof module!=="undefined") module.exports={QDV_W0,QDV_LAB,SECT0,SECTR,SECTLAB,CO2TARGET,ENERGY,ENERGYTXT,BASE0,SHOCKTXT,simulate,feas,START,END,GROUPS,MULT,MULTLABEL,fiscalComp,fiscalCompDetail,multAt};
