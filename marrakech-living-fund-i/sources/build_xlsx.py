import re
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter as CL
from openpyxl.chart import LineChart, BarChart, Reference
wb=Workbook()
NAVY='1F2A24'; GOLD='B08D57'; GREEN='2F4F3E'; IVORY='F7F3EC'
H=Font(bold=True,color='FFFFFF'); HF=PatternFill('solid',fgColor=GREEN)
INP=Font(color='0000FF'); B=Font(bold=True); T=Font(bold=True,size=14,color=GREEN)
thin=Side(style='thin',color='D9D2C5'); BD=Border(bottom=thin)
CUR='#,##0 $;[Red]-#,##0 $'; PCT='0.00%'; DEC='0.00'
def hdr(ws,r,vals,c0=1):
    for j,v in enumerate(vals):
        c=ws.cell(r,c0+j,v); c.font=H; c.fill=HF; c.alignment=Alignment(horizontal='center',wrap_text=True,vertical='center')
def widths(ws,d):
    for k,v in d.items(): ws.column_dimensions[k].width=v

# ---------------- Lisez-moi
ws=wb.active; ws.title='Lisez-moi'
lines=["MARRAKECH LIVING FUND I — Modèle financier (projet pilote, 12 membres fondateurs)",
"OPTION RETENUE : immeubles de 6 logements à Grande Prairie, SCHL MLI Select, 15 % de mise de fonds — voir l’onglet « Option_retenue ». Les autres onglets sont l’analyse détaillée qui a conduit à ce choix.",
"Version : 27 novembre 2026. Document de travail pour discussion. Ne constitue ni une offre de valeurs mobilières, ni un conseil juridique, fiscal ou financier.",
"",
"COMMENT UTILISER CE MODÈLE",
"1. Toutes les hypothèses modifiables sont dans l'onglet « Hypothèses » (chiffres en bleu). Ne pas modifier les cellules en noir (formules).",
"2. « Ndjangui » : calendrier de rotation des 12 membres et position nette de chaque membre (prêt implicite sans intérêt).",
"3. « Accumulation » : capital du fonds mois par mois et « Plans_membres » : plans permettant une maison par année.",
"4. « Comparatif_biens » : 6 types de propriétés à Calgary, calculés avec les mêmes règles (prix, mise de fonds, frais, loyer, dépenses, NOI, cap rate, DSCR, cash-flow).",
"5. « Acquisition_1 » : budget complet et cash-flow mensuel de la première acquisition recommandée, selon les 3 scénarios.",
"6. « Proj_Prudent », « Proj_Base », « Proj_Optimiste » : moteur mensuel sur 60 mois, jusqu’à 5 maisons. Les mois d'acquisition sont des hypothèses ; la colonne « Déclencheur OK » vérifie que les conditions sont remplies.",
"7. « Synthèse_5ans » : tableau annuel des 3 scénarios. « Sensibilité » : cash-flow mensuel selon le taux et le loyer. « Option1_Condo » : test d'un achat de condo au mois 13 sans contributions additionnelles.",
"",
"CONVENTIONS",
"• Hypothèque canadienne : taux nominal composé semestriellement, paiements mensuels, amortissement 25 ans.",
"• Montants en dollars canadiens courants. Impôt des sociétés, frais de vente et inflation des frais d'administration non modélisés (voir notes).",
"• Les rendements ne sont pas garantis. L'appréciation n'est pas garantie. Le financement n'est pas garanti.",
"",
"SOURCES PRINCIPALES (consultées le 27 nov. 2026)",
"• CREB / médias : référence (benchmark) oct. 2026 — total résidentiel 564 200 $, appartement 288 800 $ (-7,9 % a/a), rangée 407 500 $ ; sept. 2026 — détachée 739 400 $, jumelé ~685 000 $.",
"• SCHL (CMHC) Housing Information Highlights, Calgary RMR : vacance 2025 = 5,0 % ; loyer moyen 2 ch. (immeubles locatifs) 1 914 $.",
"• liv.rent, rapport oct. 2026 : 1 ch. non meublé 1 453 $ ; Zillow mars 2026 : 2 ch. 1 830 $.",
"• Ville de Calgary, taux de taxe résidentiel total 2026 : 0,0066499 (municipal 0,0038906 + provincial 0,0027593).",
"• Banque du Canada : taux directeur 2,50 % (hausse du 28 oct. 2026, selon Ratehub). Meilleurs taux fixes 5 ans assurés ~4,09–4,39 % (sept. 2026). Les prêts locatifs non assurés / corporatifs se négocient habituellement au-dessus.",
"• SCHL Income Property : 2 à 4 logements non occupés par le propriétaire, mise de fonds min. 20 %, prix < 1 M$, prime 2,90 % à 80 % RPV (fiche à vérifier auprès de la SCHL).",
"• NI 45-106 (Alberta Securities Commission) : dispense d'émetteur fermé (art. 2.4) et dispense famille-amis-associés (art. 2.5).",
]
for i,l in enumerate(lines,1):
    c=ws.cell(i,1,l); 
    if i==1: c.font=T
    elif l.isupper() or l.startswith('COMMENT') or l.startswith('CONVENTIONS') or l.startswith('SOURCES'): c.font=B
ws.column_dimensions['A'].width=160

# ---------------- Option retenue (simple)
import json as _j5
GP=_j5.load(open('gp_out.json'))
ws=wb.create_sheet('Option_retenue',1)
ws['A1']='OPTION RETENUE — immeubles de 6 logements à Grande Prairie, financés par la SCHL (MLI Select), 15 % de mise de fonds'; ws['A1'].font=T
ws['A2']='Chiffres en bleu modifiables. Les résultats à 5–25 ans viennent du moteur de simulation (scénarios prudent, base, optimiste).'
ws['A4']='UN IMMEUBLE, CHAQUE MOIS'; ws['A4'].font=Font(bold=True,color=GOLD)
IN=[('Prix d’achat',720000,CUR),('Nombre de logements',6,'0'),('Loyer moyen par logement',1250,CUR),('Logements vides',0.05,PCT),('Taux de taxe foncière',0.01,'0.00%'),('Assurance / mois',450,CUR),('Chauffage et services / mois',650,CUR),('Gestion, entretien, réserve (% des loyers)',0.17,PCT),('Mise de fonds',0.15,PCT),('Prime SCHL',0.04,PCT),('Taux hypothécaire',0.041,PCT),('Amortissement (ans)',45,'0'),('Frais d’achat',20000,CUR),('Remise en état',15000,CUR)]
for i,(l,v,fm) in enumerate(IN):
    ws.cell(5+i,1,l); c=ws.cell(5+i,2,v); c.font=INP; c.number_format=fm
r=5+len(IN)+1
OUTF=[('Loyers / mois','=B7*B6',CUR),('Revenu net / mois','=B{r}*(1-B8-B12)-B5*B9/12-B10-B11',CUR),('Prêt assuré (prime incluse)','=B5*(1-B13)*(1+B14)',CUR),('Hypothèque / mois','=-PMT((1+B15/2)^(1/6)-1,B16*12,B{r2})',CUR),('Surplus / mois','=B{r1}-B{r3}',CUR),('Couverture (revenu net ÷ hypothèque) — SCHL : 1,10 minimum','=B{r1}/B{r3}',DEC),('Baisse de loyers possible avant une perte','=B{r4}/(B{r}*(1-B8-B12))',PCT),('Capital du fonds par immeuble (réserve de 6 mois incluse)','=B5*B13+B17+B18+6*(B{r3}+B5*B9/12+B10)',CUR),('Valeur nette exigée des emprunteurs (25 % du prêt)','=0.25*B{r2}',CUR)]
for i,(l,fx,fm) in enumerate(OUTF):
    fx=fx.format(r=r,r1=r+1,r2=r+2,r3=r+3,r4=r+4)
    ws.cell(r+i,1,l).font=B; c=ws.cell(r+i,2,fx); c.number_format=fm; c.font=B
r0=r+len(OUTF)+2
ws.cell(r0,1,'VOTRE PART SI TOUT EST VENDU APRÈS…').font=Font(bold=True,color=GOLD)
hdr(ws,r0+1,['Par membre','5 ans','10 ans','15 ans','20 ans','25 ans'])
ws.cell(r0+2,1,'Apport net au fonds')
for j in range(5): ws.cell(r0+2,2+j,81000).number_format=CUR
rr=r0+3
for sc in ('Prudent','Base','Optimiste'):
    ws.cell(rr,1,f'Valeur de la part — {sc.lower()}')
    ws.cell(rr+1,1,f'Rendement annuel (TRI) — {sc.lower()}')
    for j,Y in enumerate(('5','10','15','20','25')):
        e=GP[sc]['ex'][Y]; ws.cell(rr,2+j,round(e['per'])).number_format=CUR; ws.cell(rr+1,2+j,round(e['irr'],4)).number_format=PCT
    if sc=='Base':
        for j in range(6): ws.cell(rr,1+j).font=B; ws.cell(rr+1,1+j).font=B
    rr+=2
ws.cell(rr+1,1,'Achats (scénario de base) : mois '+', '.join(map(str,GP['Base']['buys']))+' · 6 immeubles, 36 logements · dette remboursée vers l’an 18 (an 22 en prudent).')
ws.cell(rr+2,1,'Après frais de vente (4,5 %) et impôt de la société sur le gain, avant impôt personnel. Dépenses et loyers augmentent au même rythme. Aucun rendement n’est garanti.')
widths(ws,{'A':58,'B':16,'C':16,'D':16,'E':16,'F':16})
DO=_j5.load(open('dist_out.json'))
r1=rr+4
ws.cell(r1,1,'VERSER LES LOYERS CHAQUE TRIMESTRE OU REMBOURSER LES PRÊTS ? (par membre)').font=Font(bold=True,color=GOLD)
hdr(ws,r1+1,['Politique dès l’an 6','Total reçu + part à 10 ans','Rendement 10 ans','Total reçu + part à 25 ans','Rendement 25 ans','Dette à 25 ans'])
lab={'dist':'A · Verser chaque trimestre (recommandée)','mix':'B · Mixte 50 / 50','prepay':'C · Rembourser d’abord'}
k=r1+2
for sc in ('Base','Prudent'):
    for mode in ('dist','mix','prepay'):
        e=DO[f'{sc}_{mode}']['res']
        vals=[f'{lab[mode]} — {sc.lower()}',round(e['10']['total']),round(e['10']['irr'],4),round(e['25']['total']),round(e['25']['irr'],4),round(e['25']['debt'])]
        for j,v in enumerate(vals):
            c=ws.cell(k,1+j,v); c.number_format=PCT if j in (2,4) else CUR
        k+=1
ws.cell(k+1,1,'A verse le surplus au-delà de la réserve et d’un coussin de 25 000 $ chaque trimestre ; B en rembourse la moitié et verse le reste ; C rembourse d’abord les prêts (15 % du prêt initial par an au plus), puis verse.')

# ---------------- Hypothèses
H_=wb.create_sheet('Hypothèses'); ws=H_
ws['A1']='HYPOTHÈSES — chiffres en bleu modifiables'; ws['A1'].font=T
hdr(ws,3,['Paramètre','Prudent','Base','Optimiste','Unité / source'])
R={}
rows=[
 ('MÉCANISME NDJANGUI',None),
 ('members','Nombre de membres',12,12,12,'membres'),
 ('contrib','Contribution mensuelle par membre',1500,1500,1500,'$ / mois'),
 ('split','Part rotative (allocation personnelle)',0.5,0.5,0.5,'% de la contribution'),
 ('fy1','Part versée au fonds par membre — an 1',750,750,750,'$ / mois (Ndjangui 50/50)'),
 ('fy2','Part versée au fonds par membre — an 2',1500,1500,1500,'$ / mois (Plan A : rotation suspendue)'),
 ('fy3','Part versée au fonds par membre — an 3',1500,1500,1500,'$ / mois'),
 ('fy4','Part versée au fonds par membre — an 4',1500,1500,1500,'$ / mois'),
 ('fy5','Part versée au fonds par membre — an 5',1500,1500,1500,'$ / mois'),
 ('ry1','Part rotative par membre — an 1',750,750,750,'$ / mois → 9 000 $ par bénéficiaire'),
 ('ry2','Part rotative par membre — an 2',0,0,0,'$ / mois (Plan B : 750, avec une contribution de 2 250 $)'),
 ('ry3','Part rotative par membre — an 3',0,0,0,'$ / mois'),
 ('ry4','Part rotative par membre — an 4',0,0,0,'$ / mois'),
 ('ry5','Part rotative par membre — an 5',0,0,0,'$ / mois'),
 ('FONDS — COÛTS',None),
 ('setup','Frais de démarrage (avocat, constitution, convention, comptable)',9500,9500,9500,'$ une fois — estimation'),
 ('admin','Frais annuels (comptabilité, T2, banque, assurance A&D, registre)',5200,5200,5200,'$ / an — estimation'),
 ('cash_int','Rendement du compte d’épargne / CPG du fonds',0.02,0.025,0.03,'% / an'),
 ('MARCHÉ',None),
 ('rate','Taux hypothécaire 5 ans (prêt locatif)',0.055,0.0475,0.0425,'nominal, comp. semestrielle'),
 ('amort','Amortissement',25,25,25,'ans'),
 ('taxrate','Taux de taxe foncière Calgary 2026',0.0066499,0.0066499,0.0066499,'Ville de Calgary'),
 ('vac','Vacance et mauvaises créances',0.07,0.05,0.03,'% du loyer brut'),
 ('rg','Croissance annuelle des loyers',0.0,0.02,0.03,'% / an'),
 ('app1','Appréciation an 1',-0.03,0.0,0.02,'% / an'),
 ('app2','Appréciation an 2',0.0,0.02,0.04,'% / an'),
 ('app3','Appréciation an 3',0.01,0.02,0.04,'% / an'),
 ('app4','Appréciation an 4',0.01,0.02,0.04,'% / an'),
 ('app5','Appréciation an 5',0.01,0.02,0.04,'% / an'),
 ('reno_over','Dépassement du budget de rénovation',0.2,0.0,0.0,'%'),
 ('STRATÉGIE RECOMMANDÉE — option 550 000 $ : bungalow avec suite légale existante, mise de fonds de 30 %',None),
 ('p_price','Prix d’achat (bungalow avec suite légale existante)',550000,550000,550000,'$ (dollars de nov. 2026) — voir onglet Options_prix'),
 ('p_reno','Remise en état initiale',5000,5000,5000,'$ — budget réduit de moitié à la demande des fondateurs'),
 ('p_arv','Valeur après remise en état (estimation)',570000,570000,570000,'$ — à confirmer par évaluation'),
 ('p_rent','Loyer total (logement principal + suite)',3900,3900,3900,'$ / mois (2 350 $ + 1 550 $)'),
 ('p_ins','Assurance propriétaire-bailleur',180,180,180,'$ / mois'),
 ('p_util','Services publics payés par le propriétaire',150,150,150,'$ / mois'),
 ('p_mgmt','Gestion immobilière',0.08,0.08,0.08,'% du loyer brut'),
 ('p_maint','Entretien courant',0.05,0.05,0.05,'% du loyer brut'),
 ('p_capex','Réserve pour gros travaux',0.04,0.04,0.04,'% du loyer brut'),
 ('p_closing','Frais de clôture (juridique, inspection, évaluation, enregistrement)',6300,6300,6300,'$ — l’Alberta n’a pas de taxe de bienvenue'),
 ('p_dp','Mise de fonds',0.3,0.3,0.3,'% du prix — calibrée pour un DSCR ≥ 1,10'),
 ('p_rm','Délai avant location',2,2,2,'mois'),
 ('p_resm','Réserve exigée par propriété',6,6,6,'mois de paiements + taxes + assurance'),
 ('m1','Mois d’acquisition — maison 1',18,18,18,'mois (999 = pas d’achat) — voir déclencheur'),
 ('m2','Mois d’acquisition — maison 2',29,29,30,'mois'),
 ('m3','Mois d’acquisition — maison 3',40,41,42,'mois'),
 ('m4','Mois d’acquisition — maison 4',51,52,53,'mois'),
 ('m5','Mois d’acquisition — maison 5',999,999,999,'mois — non atteint en 5 ans'),
]
r=4
for row in rows:
    if row[1] is None:
        ws.cell(r,1,row[0]).font=Font(bold=True,color=GOLD); r+=1; continue
    key,lab,a,b,c,unit=row; R[key]=r
    ws.cell(r,1,lab)
    for j,v in enumerate((a,b,c)):
        cell=ws.cell(r,2+j,v); cell.font=INP
        cell.number_format = PCT if (isinstance(v,float) and abs(v)<1) else '#,##0'
    ws.cell(r,5,unit); r+=1
widths(ws,{'A':62,'B':14,'C':14,'D':14,'E':48})
def hp(key,col='C'): return f"'Hypothèses'!${col}${R[key]}"
SCOL={'Prudent':'B','Base':'C','Optimiste':'D'}

# ---------------- Ndjangui
ws=wb.create_sheet('Ndjangui')
ws['A1']='CYCLE NDJANGUI — 12 mois (scénario de base)'; ws['A1'].font=T
ws['A2']='Chaque membre verse 1 500 $/mois : 750 $ à la caisse rotative, 750 $ au capital du fonds. Le bénéficiaire du mois reçoit 9 000 $. Le rang est tiré au sort à la signature.'
hdr(ws,4,['Membre (rang)','Mois de réception','Versé au total (12 mois)','dont caisse rotative','dont capital du fonds','Allocation reçue','Versé à la caisse avant réception (incl.)','Position au moment de la réception','Statut économique'])
for k in range(1,13):
    rr=4+k
    ws.cell(rr,1,f'Membre {k}'); ws.cell(rr,2,k)
    ws.cell(rr,3,f"={hp('contrib')}*12")
    ws.cell(rr,4,f"={hp('contrib')}*{hp('split')}*12")
    ws.cell(rr,5,f"=C{rr}-D{rr}")
    ws.cell(rr,6,f"={hp('contrib')}*{hp('split')}*{hp('members')}")
    ws.cell(rr,7,f"={hp('contrib')}*{hp('split')}*B{rr}")
    ws.cell(rr,8,f"=F{rr}-G{rr}")
    ws.cell(rr,9,f'=IF(H{rr}>0,"Emprunte "&TEXT(H{rr},"# ##0")&" $ sans intérêt au groupe","Prête "&TEXT(-H{rr},"# ##0")&" $ sans intérêt au groupe")')
    for c in range(3,9): ws.cell(rr,c).number_format=CUR
rr=17; ws.cell(rr,1,'TOTAL').font=B
for c,col in ((3,'C'),(4,'D'),(5,'E'),(6,'F')):
    ws.cell(rr,c,f"=SUM({col}5:{col}16)").number_format=CUR; ws.cell(rr,c).font=B
ws.cell(19,1,'Contrôles').font=B
ws.cell(20,1,'Contribution collective mensuelle'); ws.cell(20,3,f"={hp('members')}*{hp('contrib')}").number_format=CUR
ws.cell(21,1,'Allocation rotative mensuelle'); ws.cell(21,3,f"=C20*{hp('split')}").number_format=CUR
ws.cell(22,1,'Capital immobilier mensuel'); ws.cell(22,3,"=C20-C21").number_format=CUR
ws.cell(23,1,'Capital du fonds après 12 mois'); ws.cell(23,3,"=C22*12").number_format=CUR
ws.cell(24,1,'Total des contributions sur 12 mois'); ws.cell(24,3,"=C20*12").number_format=CUR
ws.cell(25,1,'Vérification : allocations distribuées = caisse rotative'); ws.cell(25,3,'=IF(F17=D17,"OK","ERREUR")')
ws.cell(27,1,"Lecture : le membre 1 reçoit 9 000 $ après n'avoir versé que 750 $ à la caisse ; il doit encore 8 250 $ sur 11 mois. Le membre 12 a avancé 8 250 $ sans intérêt. Le risque de défaut est concentré sur les premiers bénéficiaires.")
widths(ws,{'A':16,'B':12,'C':16,'D':16,'E':16,'F':16,'G':20,'H':20,'I':46})

# ---------------- Accumulation
ws=wb.create_sheet('Accumulation')
ws['A1']='ACCUMULATION DU CAPITAL — avant acquisitions et frais : modèle d’origine (50/50 sur 5 ans) vs plan retenu (onglet Hypothèses)'; ws['A1'].font=T
hdr(ws,3,['Mois','Année','Allocations rotatives (plan retenu)','Capital du fonds ce mois (plan retenu)','Capital cumulé (plan retenu)','Capital cumulé (modèle d’origine 50/50)','Écart'])
for m in range(1,61):
    rr=3+m; ws.cell(rr,1,m); ws.cell(rr,2,f"=INT((A{rr}-1)/12)+1")
    ws.cell(rr,3,f"={hp('members')}*CHOOSE(B{rr},{hp('ry1')},{hp('ry2')},{hp('ry3')},{hp('ry4')},{hp('ry5')})")
    ws.cell(rr,4,f"={hp('members')}*CHOOSE(B{rr},{hp('fy1')},{hp('fy2')},{hp('fy3')},{hp('fy4')},{hp('fy5')})")
    ws.cell(rr,5,f"=D{rr}+IF(A{rr}>1,E{rr-1},0)")
    ws.cell(rr,6,f"={hp('members')}*{hp('contrib')}*(1-{hp('split')})*A{rr}")
    ws.cell(rr,7,f"=E{rr}-F{rr}")
    for c in range(3,8): ws.cell(rr,c).number_format=CUR
widths(ws,{'A':8,'B':8,'C':20,'D':20,'E':20,'F':22,'G':16})
ch=LineChart(); ch.title='Capital accumulé : plan retenu vs modèle d’origine'; ch.height=8; ch.width=18
ch.add_data(Reference(ws,min_col=5,min_row=3,max_row=63),titles_from_data=True); ch.add_data(Reference(ws,min_col=6,min_row=3,max_row=63),titles_from_data=True)
ch.set_categories(Reference(ws,min_col=1,min_row=4,max_row=63)); ws.add_chart(ch,'I3')

# ---------------- Plans membres
ws=wb.create_sheet('Plans_membres')
ws['A1']='COÛT ET RETOUR DE TRÉSORERIE POUR UN MEMBRE SUR 5 ANS — trois plans'; ws['A1'].font=T
hdr(ws,3,['Plan','Contribution an 1 ($/mois)','Contribution ans 2–5 ($/mois)','Versé sur 5 ans','Allocations rotatives reçues','Apport net au fonds','Fonds collecté / mois dès l’an 2','Maisons achetables en 5 ans'])
plans=[('Modèle d’origine — 50/50 pendant 5 ans',1500,1500,750,750,'2'),
       ('Plan A (retenu) — Ndjangui l’an 1, puis 100 % au fonds',1500,1500,750,0,'4 (une par an dès l’an 2)'),
       ('Plan B — Ndjangui maintenu, contribution portée à 2 250 $',1500,2250,750,750,'4 (une par an dès l’an 2)')]
for i,(n,c1,c2,r1,r2,h) in enumerate(plans):
    rr=4+i; ws.cell(rr,1,n); ws.cell(rr,2,c1).font=INP; ws.cell(rr,3,c2).font=INP
    ws.cell(rr,4,f"=B{rr}*12+C{rr}*48")
    ws.cell(rr,5,f"={r1}*12+{r2}*48")
    ws.cell(rr,6,f"=D{rr}-E{rr}")
    ws.cell(rr,7,f"=(C{rr}-{r2})*{hp('members')}")
    ws.cell(rr,8,h)
    for c in range(2,8): ws.cell(rr,c).number_format=CUR
ws.cell(8,1,'Lecture : une maison par année exige environ 210 000 $ de capital neuf par an (mise de fonds de 20 %, frais, travaux, réserve). Le modèle d’origine n’en génère que 108 000 $. Il faut donc soit suspendre la rotation après l’an 1 (Plan A), soit augmenter la contribution (Plan B). Les deux plans donnent au fonds exactement le même capital ; le moteur de projection est donc identique.')
ws.cell(9,1,'Note : chaque membre reçoit 9 000 $ par cycle de rotation de 12 mois (750 $ × 12 membres). Sur 5 ans : 9 000 $ (Plan A) ou 45 000 $ (modèle d’origine et Plan B).')
widths(ws,{'A':58,'B':16,'C':16,'D':16,'E':18,'F':16,'G':18,'H':24})

# ---------------- Comparatif biens
ws=wb.create_sheet('Comparatif_biens')
ws['A1']='COMPARATIF DES TYPES DE PROPRIÉTÉS — Calgary, prix et loyers estimatifs nov. 2026, scénario de base (taux et vacance de base)'; ws['A1'].font=T
types=['Condo 2 ch.','Condo 3 ch.','Maison en rangée 3 ch.','Jumelé (semi) 3 ch.','Maison + suite légale (prix marché)','Bungalow à transformer (stratégie D)','Fourplex (4 × 2 ch.)']
inputs=[ # price, rent, other, condo fee, ins, util, reno, mgmt, maint, capex
 (310000,1950,0,575,35,0,5000,0.08,0.03,0.02),
 (360000,2250,0,650,40,0,5000,0.08,0.03,0.02),
 (410000,2350,0,400,45,0,7500,0.08,0.04,0.03),
 (650000,2750,0,0,140,0,10000,0.08,0.05,0.04),
 (720000,2450,1650,0,190,150,15000,0.08,0.05,0.04),
 (585000,2450,1650,0,190,150,65000,0.08,0.05,0.04),
 (1500000,7700,0,0,380,250,10000,0.08,0.05,0.04)]
labels=['Prix d’achat','Loyer mensuel (logement principal)','Revenus complémentaires (suite, stationnement)','Frais de condo / mois','Assurance / mois','Services publics payés / mois','Rénovation initiale','Gestion (% loyer)','Entretien (% loyer)','Réserve gros travaux (% loyer)',
 'Mise de fonds (%)','Mise de fonds ($)','Frais juridiques','Inspection','Évaluation','Enregistrement titre/hypothèque (est.)','Réserve de démarrage (6 mois de frais fixes)','Coût total en capital requis','Hypothèque','Paiement hypothécaire / mois',
 'Revenu brut / mois','Vacance','Taxes foncières / mois','Gestion / mois','Entretien / mois','Réserve gros travaux / mois','Total dépenses d’exploitation / mois','Revenu net d’exploitation (NOI) / mois','Cash-flow net / mois','Cash-flow net / an',
 'Taux de capitalisation (cap rate)','Rendement brut','Rendement net (NOI / prix)','DSCR (NOI / service de la dette)','Rendement sur capital investi (cash-on-cash)','Remboursement de capital an 1','Rendement total an 1 hors appréciation','Verdict']
hdr(ws,3,['Ligne']+types)
for i,l in enumerate(labels): ws.cell(4+i,1,l)
L={l:4+i for i,l in enumerate(labels)}
for j,t in enumerate(types):
    c=CL(2+j); vals=inputs[j]
    for k,v in enumerate(vals):
        cell=ws.cell(4+k,2+j,v); cell.font=INP; cell.number_format=PCT if k>=7 else CUR
    f=lambda lab: f"{c}{L[lab]}"
    rate=hp('rate'); i_=f"((1+{rate}/2)^(1/6)-1)"; n=f"({hp('amort')}*12)"
    F={
    'Mise de fonds (%)':f"={hp('p_dp')}",
    'Mise de fonds ($)':f"={f('Prix d’achat')}*{f('Mise de fonds (%)')}",
    'Frais juridiques':"=1800",'Inspection':"=650",'Évaluation':"=600",
    'Enregistrement titre/hypothèque (est.)':f"=ROUND(100+{f('Prix d’achat')}/5000*2+{f('Hypothèque')}/5000*1.5,0)",
    'Hypothèque':f"={f('Prix d’achat')}-{f('Mise de fonds ($)')}",
    'Paiement hypothécaire / mois':f"=-PMT({i_},{n},{f('Hypothèque')})",
    'Taxes foncières / mois':f"={f('Prix d’achat')}*{hp('taxrate')}/12",
    'Réserve de démarrage (6 mois de frais fixes)':f"=6*({f('Paiement hypothécaire / mois')}+{f('Taxes foncières / mois')}+{f('Assurance / mois')}+{f('Frais de condo / mois')})",
    'Coût total en capital requis':f"={f('Mise de fonds ($)')}+{f('Frais juridiques')}+{f('Inspection')}+{f('Évaluation')}+{f('Enregistrement titre/hypothèque (est.)')}+{f('Rénovation initiale')}+{f('Réserve de démarrage (6 mois de frais fixes)')}",
    'Revenu brut / mois':f"={f('Loyer mensuel (logement principal)')}+{f('Revenus complémentaires (suite, stationnement)')}",
    'Vacance':f"={f('Revenu brut / mois')}*{hp('vac')}",
    'Gestion / mois':f"={f('Revenu brut / mois')}*{f('Gestion (% loyer)')}",
    'Entretien / mois':f"={f('Revenu brut / mois')}*{f('Entretien (% loyer)')}",
    'Réserve gros travaux / mois':f"={f('Revenu brut / mois')}*{f('Réserve gros travaux (% loyer)')}",
    'Total dépenses d’exploitation / mois':f"={f('Vacance')}+{f('Taxes foncières / mois')}+{f('Assurance / mois')}+{f('Frais de condo / mois')}+{f('Services publics payés / mois')}+{f('Gestion / mois')}+{f('Entretien / mois')}+{f('Réserve gros travaux / mois')}",
    'Revenu net d’exploitation (NOI) / mois':f"={f('Revenu brut / mois')}-{f('Total dépenses d’exploitation / mois')}",
    'Cash-flow net / mois':f"={f('Revenu net d’exploitation (NOI) / mois')}-{f('Paiement hypothécaire / mois')}",
    'Cash-flow net / an':f"={f('Cash-flow net / mois')}*12",
    'Taux de capitalisation (cap rate)':f"={f('Revenu net d’exploitation (NOI) / mois')}*12/({f('Prix d’achat')}+{f('Rénovation initiale')})",
    'Rendement brut':f"={f('Revenu brut / mois')}*12/{f('Prix d’achat')}",
    'Rendement net (NOI / prix)':f"={f('Revenu net d’exploitation (NOI) / mois')}*12/{f('Prix d’achat')}",
    'DSCR (NOI / service de la dette)':f"={f('Revenu net d’exploitation (NOI) / mois')}/{f('Paiement hypothécaire / mois')}",
    'Rendement sur capital investi (cash-on-cash)':f"={f('Cash-flow net / an')}/{f('Coût total en capital requis')}",
    'Remboursement de capital an 1':f"={f('Hypothèque')}-FV({i_},12,-{f('Paiement hypothécaire / mois')},{f('Hypothèque')})*-1",
    'Rendement total an 1 hors appréciation':f"=({f('Cash-flow net / an')}+{f('Remboursement de capital an 1')})/{f('Coût total en capital requis')}",
    'Verdict':f'=IF({f("DSCR (NOI / service de la dette)")}>=1.2,"Finançable / positif",IF({f("DSCR (NOI / service de la dette)")}>=1,"Équilibre fragile","Cash-flow négatif — à éviter tel quel"))',
    }
    for lab,fx in F.items():
        cell=ws.cell(L[lab],2+j,fx)
        if lab in ('Mise de fonds (%)','Taux de capitalisation (cap rate)','Rendement brut','Rendement net (NOI / prix)','Rendement sur capital investi (cash-on-cash)','Rendement total an 1 hors appréciation'): cell.number_format=PCT
        elif lab.startswith('DSCR'): cell.number_format=DEC
        elif lab!='Verdict': cell.number_format=CUR
for lab in ('Coût total en capital requis','Cash-flow net / mois','DSCR (NOI / service de la dette)','Verdict'):
    for j in range(len(types)+1): ws.cell(L[lab],1+j).font=B
ws.cell(L['Verdict']+2,1,"Notes : prix fondés sur les références CREB oct. 2026 ajustées au type ; loyers fondés sur SCHL 2025, liv.rent oct. 2026 et annonces comparables ; frais de condo estimatifs (à vérifier dans chaque état certifié). Le prix de la ligne « Fourplex » correspond à un immeuble récent ; l’assurance SCHL Income Property (prix < 1 M$) ne s’applique pas à ce prix.")
widths(ws,{'A':46,**{CL(2+j):19 for j in range(len(types))}})

# ---------------- Acquisition 1
ws=wb.create_sheet('Acquisition_1')
ws['A1']='PREMIÈRE ACQUISITION RECOMMANDÉE — bungalow à 550 000 $ avec suite légale existante, mise de fonds de 30 % (exemple illustratif)'; ws['A1'].font=T
hdr(ws,3,['Poste','Prudent','Base','Optimiste','Commentaire'])
AL=['Prix d’achat','Mise de fonds','Hypothèque','Frais juridiques','Inspection (incl. électricité/plomberie)','Évaluation','Enregistrement titre et hypothèque','Assurance chantier pendant les travaux','Rénovation + légalisation de la suite','Dépassement prévu','Réserve (6 mois)','Coût total du projet (capital requis)',
    'Loyer logement principal','Loyer suite légale','Revenu brut','Vacance','Taxes foncières','Assurance','Services publics','Gestion','Entretien','Réserve gros travaux','Dépenses d’exploitation','NOI / mois','Paiement hypothécaire','Cash-flow net / mois','Cash-flow net / an','Cap rate (sur coût total)','DSCR','Rendement brut','Cash-on-cash','Équité initiale (valeur après travaux – hypothèque)','Remboursement de capital an 1']
for i,l in enumerate(AL): ws.cell(4+i,1,l)
A={l:4+i for i,l in enumerate(AL)}
for j,sc in enumerate(SCOL):
    col=SCOL[sc]; c=CL(2+j); g=lambda k: hp(k,col); f=lambda lab: f"{c}{A[lab]}"
    i_=f"((1+{g('rate')}/2)^(1/6)-1)"
    F={'Prix d’achat':f"={g('p_price')}",'Mise de fonds':f"={f('Prix d’achat')}*{g('p_dp')}",'Hypothèque':f"={f('Prix d’achat')}-{f('Mise de fonds')}",
    'Frais juridiques':"=1800",'Inspection (incl. électricité/plomberie)':"=900",'Évaluation':"=600",'Enregistrement titre et hypothèque':f"={g('p_closing')}-1800-900-600-{f('Assurance chantier pendant les travaux')}",
    'Assurance chantier pendant les travaux':"=600",
    'Rénovation + légalisation de la suite':f"={g('p_reno')}",'Dépassement prévu':f"={g('p_reno')}*{g('reno_over')}",
    'Réserve (6 mois)':f"={g('p_resm')}*({f('Paiement hypothécaire')}+{f('Taxes foncières')}+{f('Assurance')})",
    'Coût total du projet (capital requis)':f"=SUM({c}{A['Mise de fonds']},{c}{A['Frais juridiques']}:{c}{A['Réserve (6 mois)']})",
    'Loyer logement principal':f"={g('p_rent')}-1550",'Loyer suite légale':"=1550",'Revenu brut':f"={f('Loyer logement principal')}+{f('Loyer suite légale')}",
    'Vacance':f"={f('Revenu brut')}*{g('vac')}",'Taxes foncières':f"={f('Prix d’achat')}*{g('taxrate')}/12",'Assurance':f"={g('p_ins')}",'Services publics':f"={g('p_util')}",
    'Gestion':f"={f('Revenu brut')}*{g('p_mgmt')}",'Entretien':f"={f('Revenu brut')}*{g('p_maint')}",'Réserve gros travaux':f"={f('Revenu brut')}*{g('p_capex')}",
    'Dépenses d’exploitation':f"=SUM({c}{A['Vacance']}:{c}{A['Réserve gros travaux']})",'NOI / mois':f"={f('Revenu brut')}-{f('Dépenses d’exploitation')}",
    'Paiement hypothécaire':f"=-PMT({i_},{g('amort')}*12,{f('Hypothèque')})",'Cash-flow net / mois':f"={f('NOI / mois')}-{f('Paiement hypothécaire')}",'Cash-flow net / an':f"={f('Cash-flow net / mois')}*12",
    'Cap rate (sur coût total)':f"={f('NOI / mois')}*12/({f('Prix d’achat')}+{f('Rénovation + légalisation de la suite')}+{f('Dépassement prévu')})",
    'DSCR':f"={f('NOI / mois')}/{f('Paiement hypothécaire')}",'Rendement brut':f"={f('Revenu brut')}*12/({f('Prix d’achat')}+{f('Rénovation + légalisation de la suite')})",
    'Cash-on-cash':f"={f('Cash-flow net / an')}/{f('Coût total du projet (capital requis)')}",
    'Équité initiale (valeur après travaux – hypothèque)':f"={g('p_arv')}-{f('Hypothèque')}",
    'Remboursement de capital an 1':f"={f('Hypothèque')}+FV({i_},12,-{f('Paiement hypothécaire')},{f('Hypothèque')})",
    }
    for lab,fx in F.items():
        cell=ws.cell(A[lab],2+j,fx); cell.number_format=PCT if lab in ('Cap rate (sur coût total)','Rendement brut','Cash-on-cash') else (DEC if lab=='DSCR' else CUR)
for lab in ('Coût total du projet (capital requis)','NOI / mois','Cash-flow net / mois','DSCR'):
    for j in range(4): ws.cell(A[lab],1+j).font=B
ws.cell(A['Enregistrement titre et hypothèque'],5,'Alberta : frais du Land Titles Office calculés sur la valeur et le prêt ; aucune taxe de mutation.')
ws.cell(A['Rénovation + légalisation de la suite'],5,'Permis de construction requis ; suite inscrite au registre de la Ville. Soumissions de 3 entrepreneurs.')
ws.cell(A['Cash-flow net / mois'],5,'Proche de l’équilibre en scénario de base, négatif en prudent : les contributions des membres doivent continuer.')
widths(ws,{'A':52,'B':16,'C':16,'D':16,'E':80})

# ---------------- Projection engines
NP=5
BLK=[(CL(8+5*k),CL(9+5*k),CL(10+5*k),CL(11+5*k),CL(12+5*k)) for k in range(NP)]  # détenue, louée, solde, CF, valeur
cR,cS,cT,cU,cV,cW,cX,cY,cZ=[CL(8+5*NP+j) for j in range(9)]
def engine(sc):
    col=SCOL[sc]; ws=wb.create_sheet('Proj_'+sc); g=lambda k: hp(k,col)
    ws['A1']=f'MOTEUR MENSUEL — scénario {sc} — jusqu’à 5 maisons avec suite légale'; ws['A1'].font=T
    i_=f"((1+{g('rate')}/2)^(1/6)-1)"
    ws['H1']='Taux mensuel'; ws['I1']=f"={i_}"
    hdr(ws,2,['Maison','Mois d’achat','Prix','Prêt','Paiement','Réserve exigée','Réserve cumulée'])
    for k in range(NP):
        r=3+k
        ws.cell(r,1,f'Maison {k+1}'); ws.cell(r,2,f"={g('m%d'%(k+1))}")
        ws.cell(r,3,f"=IF(B{r}<=60,{g('p_price')}*INDEX($C$11:$C$70,B{r}),0)")
        ws.cell(r,4,f"=C{r}*(1-{g('p_dp')})")
        ws.cell(r,5,f"=IF(D{r}>0,-PMT($I$1,{g('amort')}*12,D{r}),0)")
        ws.cell(r,6,f"=IF(C{r}>0,{g('p_resm')}*(E{r}+C{r}*{g('taxrate')}/12+{g('p_ins')}),0)")
        ws.cell(r,7,f"=SUM($F$3:F{r})")
        for c in range(3,8): ws.cell(r,c).number_format=CUR
    ws['A9']='Déclencheur : après l’achat, l’encaisse doit couvrir 6 mois de paiements, taxes et assurance pour CHAQUE maison détenue ; s’y ajoutent une pré-approbation écrite et un vote des 2/3. « OUI » = condition financière remplie.'
    heads=['Mois','Année','Indice prix','Indice loyers','Apports au fonds','Intérêts sur encaisse','Frais du fonds']
    for k in range(NP): heads+=[f'M{k+1} détenue',f'M{k+1} louée',f'M{k+1} solde hyp.',f'M{k+1} cash-flow',f'M{k+1} valeur']
    heads+=['Décaissement acquisitions','Encaisse fin de mois','Valeur des actifs','Dettes','Valeur nette du fonds','Capital apporté cumulé','NOI du mois','Nb maisons','Déclencheur']
    hdr(ws,10,heads)
    for m in range(1,61):
        r=10+m; p=r-1
        ws.cell(r,1,m); ws.cell(r,2,f"=INT((A{r}-1)/12)+1")
        app=f"CHOOSE(B{r},{g('app1')},{g('app2')},{g('app3')},{g('app4')},{g('app5')})"
        ws.cell(r,3,f"=IF(A{r}=1,1,C{p})*(1+{app})^(1/12)")
        ws.cell(r,4,f"=IF(A{r}=1,1,D{p})*(1+{g('rg')})^(1/12)")
        ws.cell(r,5,f"={g('members')}*CHOOSE(B{r},{g('fy1')},{g('fy2')},{g('fy3')},{g('fy4')},{g('fy5')})")
        ws.cell(r,6,f"=IF(A{r}=1,0,MAX({cS}{p},0)*{g('cash_int')}/12)")
        ws.cell(r,7,f"={g('admin')}/12+IF(A{r}=1,{g('setup')},0)")
        need=[]
        for k,(act,lou,bal,cf,val) in enumerate(BLK):
            pr=3+k; mk=f"$B${pr}"; price=f"$C${pr}"; loan=f"$D${pr}"; pm=f"$E${pr}"
            ws[f'{act}{r}']=f"=IF(A{r}>{mk},1,0)"
            ws[f'{lou}{r}']=f"=IF(A{r}>{mk}+{g('p_rm')},1,0)"
            ws[f'{bal}{r}']=f"=IF(A{r}>={mk},{loan}*(1+$I$1)^(A{r}-{mk})-{pm}*((1+$I$1)^(A{r}-{mk})-1)/$I$1,0)"
            gross=f"{g('p_rent')}*D{r}"; fixed=f"({price}*{g('taxrate')}/12+{g('p_ins')}+{g('p_util')})"
            ws[f'{cf}{r}']=f"=IF({act}{r}=1,IF({lou}{r}=1,{gross}*(1-{g('vac')})-{gross}*({g('p_mgmt')}+{g('p_maint')}+{g('p_capex')}),0)-{fixed}-{pm},0)"
            ws[f'{val}{r}']=f"=IF({lou}{r}=1,{g('p_arv')}*C{r},IF(A{r}>={mk},{price},0))"
            need.append(f"IF(A{r}={mk},{price}*{g('p_dp')}+{g('p_closing')}+{g('p_reno')}*(1+{g('reno_over')}),0)")
        ws[f'{cR}{r}']="="+"+".join(need)
        cfs="+".join(f"{b[3]}{r}" for b in BLK)
        ws[f'{cS}{r}']=f"=IF(A{r}=1,0,{cS}{p})+E{r}+F{r}-G{r}+{cfs}-{cR}{r}"
        ws[f'{cT}{r}']="="+"+".join(f"{b[4]}{r}" for b in BLK)
        ws[f'{cU}{r}']="="+"+".join(f"{b[2]}{r}" for b in BLK)
        ws[f'{cV}{r}']=f"={cS}{r}+{cT}{r}-{cU}{r}"
        ws[f'{cW}{r}']=f"=SUM($E$11:E{r})"
        ws[f'{cX}{r}']="="+"+".join(f"IF({b[0]}{r}=1,{b[3]}{r}+$E${3+k},0)" for k,b in enumerate(BLK))
        ws[f'{cY}{r}']=f"=COUNTIF($B$3:$B$7,\"<=\"&A{r})"
        ws[f'{cZ}{r}']="="+"&".join(f'IF(A{r}=$B${3+k},IF({cS}{r}>=$G${3+k},"OUI M{k+1}","NON M{k+1}"),"")' for k in range(NP))
        for cc in [5,6,7]+[8+5*k+j for k in range(NP) for j in (2,3,4)]+list(range(8+5*NP,8+5*NP+7)): ws.cell(r,cc).number_format=CUR
        ws.cell(r,3).number_format='0.0000'; ws.cell(r,4).number_format='0.0000'
    widths(ws,{CL(k):12 for k in range(1,8+5*NP+10)})
    ws.freeze_panes='B11'
for sc in SCOL: engine(sc)

# ---------------- Synthèse
ws=wb.create_sheet('Synthèse_5ans')
ws['A1']='PROJECTION SUR 5 ANS — fin d’année (aucune vente, avant impôt et frais de vente)'; ws['A1'].font=T
labs=['Nombre de maisons','Nombre de logements','Capital apporté par les membres (cumul)','Capital investi (cumul des décaissements)','Valeur totale des actifs','Solde des hypothèques','Équité immobilière','Revenus locatifs annuels (bruts)','NOI annuel','Cash-flow immobilier annuel (après hypothèque)','Encaisse / réserves','Valeur nette du fonds','Valeur nette par membre','Multiple valeur nette / capital apporté']
row=3
for sc in SCOL:
    col=SCOL[sc]; P_=f"'Proj_{sc}'!"
    ws.cell(row,1,f'Scénario {sc}').font=Font(bold=True,color=GOLD,size=12); row+=1
    hdr(ws,row,['Indicateur','An 1','An 2','An 3','An 4','An 5']); row+=1
    for lab in labs:
        ws.cell(row,1,lab)
        for y in range(1,6):
            r=10+12*y; a=r-11; fmt=CUR
            F={'Nombre de maisons':(f"={P_}{cY}{r}",'0'),
               'Nombre de logements':(f"=2*{P_}{cY}{r}",'0'),
               'Capital apporté par les membres (cumul)':(f"={P_}{cW}{r}",CUR),
               'Capital investi (cumul des décaissements)':(f"=SUM({P_}{cR}11:{cR}{r})",CUR),
               'Valeur totale des actifs':(f"={P_}{cT}{r}",CUR),
               'Solde des hypothèques':(f"={P_}{cU}{r}",CUR),
               'Équité immobilière':(f"={P_}{cT}{r}-{P_}{cU}{r}",CUR),
               'Revenus locatifs annuels (bruts)':("=("+"+".join(f"SUMPRODUCT({P_}{b[1]}{a}:{b[1]}{r},{P_}D{a}:D{r})" for b in BLK)+f")*{hp('p_rent',col)}",CUR),
               'NOI annuel':(f"=SUM({P_}{cX}{a}:{cX}{r})",CUR),
               'Cash-flow immobilier annuel (après hypothèque)':("="+"+".join(f"SUM({P_}{b[3]}{a}:{b[3]}{r})" for b in BLK),CUR),
               'Encaisse / réserves':(f"={P_}{cS}{r}",CUR),
               'Valeur nette du fonds':(f"={P_}{cV}{r}",CUR),
               'Valeur nette par membre':(f"={P_}{cV}{r}/{hp('members')}",CUR),
               'Multiple valeur nette / capital apporté':(f"={P_}{cV}{r}/{P_}{cW}{r}",'0.00"x"')}
            fx,fmt=F[lab]; c=ws.cell(row,1+y,fx); c.number_format=fmt
        row+=1
    row+=1
widths(ws,{'A':48,'B':16,'C':16,'D':16,'E':16,'F':16})

# ---------------- Options de prix
import json as _json
ws=wb.create_sheet('Options_prix')
ws['A1']='QUATRE OPTIONS DE PRIX CIBLE — économie d’une maison (scénario de base : taux et vacance de base)'; ws['A1'].font=T
ws['A2']='Chaque option est calculée deux fois : avec la mise de fonds minimale de 20 %, puis avec la mise de fonds qui rend la maison positive (DSCR ≥ 1,10). Les chiffres négatifs sont affichés tels quels : ils indiquent ce qu’il faut corriger.'
OPT=[(200000,'Condo 1–2 ch. (immeuble plus ancien)',1600,480,35,0,2000,0.03,0.02,0.46),
     (350000,'Condo 2 ch. récent ou maison en rangée',2150,380,45,0,3000,0.04,0.03,0.50),
     (450000,'Jumelé (demi-duplex) 3 ch.',2550,0,120,0,4000,0.05,0.04,0.43),
     (550000,'Bungalow avec suite légale existante',3900,0,180,150,5000,0.05,0.04,0.30)]
lab=['Type de propriété','Prix d’achat','Loyer total / mois','Frais de condo / mois','Assurance / mois','Services publics / mois','Remise en état','Entretien (% loyer)','Réserve gros travaux (% loyer)','Gestion (% loyer)',
     'Revenu net d’exploitation (NOI) / mois','Cap rate',
     '— Mise de fonds de 20 % —','Paiement hypothécaire','Cash-flow / mois','DSCR','Capital requis (avec réserve 6 mois)',
     '— Mise de fonds « positive » —','Mise de fonds (%)','Paiement hypothécaire ','Cash-flow / mois ','DSCR ','Capital requis (avec réserve 6 mois) ']
hdr(ws,4,['Ligne']+[f'Option {k+1} — {o[0]:,} $'.replace(',',' ') for k,o in enumerate(OPT)])
for i,l in enumerate(lab):
    c=ws.cell(5+i,1,l)
    if l.startswith('—'): c.font=Font(bold=True,color=GOLD)
L={l:5+i for i,l in enumerate(lab)}
for j,o in enumerate(OPT):
    c=CL(2+j); f=lambda k: f"{c}{L[k]}"
    price,t,rent,fee,ins,util,reno,maint,capex,dpp=o
    vals={'Type de propriété':t,'Prix d’achat':price,'Loyer total / mois':rent,'Frais de condo / mois':fee,'Assurance / mois':ins,'Services publics / mois':util,'Remise en état':reno,'Entretien (% loyer)':maint,'Réserve gros travaux (% loyer)':capex,'Gestion (% loyer)':0.08,'Mise de fonds (%)':dpp}
    for k,v in vals.items():
        cell=ws.cell(L[k],2+j,v); cell.font=INP
        cell.number_format=PCT if isinstance(v,float) else CUR
    i_=f"((1+{hp('rate')}/2)^(1/6)-1)"; n=f"{hp('amort')}*12"
    ws[f"{c}{L['Revenu net d’exploitation (NOI) / mois']}"]=f"={f('Loyer total / mois')}*(1-{hp('vac')}-{f('Entretien (% loyer)')}-{f('Réserve gros travaux (% loyer)')}-{f('Gestion (% loyer)')})-{f('Prix d’achat')}*{hp('taxrate')}/12-{f('Assurance / mois')}-{f('Frais de condo / mois')}-{f('Services publics / mois')}"
    ws[f"{c}{L['Cap rate']}"]=f"={f('Revenu net d’exploitation (NOI) / mois')}*12/{f('Prix d’achat')}"
    for suf,dpref in (('',"0.2"),(' ',f('Mise de fonds (%)'))):
        pk='Paiement hypothécaire'+suf; ck='Cash-flow / mois'+suf; dk='DSCR'+suf; kk='Capital requis (avec réserve 6 mois)'+suf
        ws[f"{c}{L[pk]}"]=f"=-PMT({i_},{n},{f('Prix d’achat')}*(1-{dpref}))"
        ws[f"{c}{L[ck]}"]=f"={f('Revenu net d’exploitation (NOI) / mois')}-{f(pk)}"
        ws[f"{c}{L[dk]}"]=f"={f('Revenu net d’exploitation (NOI) / mois')}/{f(pk)}"
        ws[f"{c}{L[kk]}"]=f"={f('Prix d’achat')}*{dpref}+{hp('p_closing')}+{f('Remise en état')}+6*({f(pk)}+{f('Prix d’achat')}*{hp('taxrate')}/12+{f('Assurance / mois')}+{f('Frais de condo / mois')})"
    for k in ('Revenu net d’exploitation (NOI) / mois','Paiement hypothécaire','Cash-flow / mois','Capital requis (avec réserve 6 mois)','Paiement hypothécaire ','Cash-flow / mois ','Capital requis (avec réserve 6 mois) '):
        ws[f"{c}{L[k]}"].number_format=CUR
    for k in ('DSCR','DSCR '): ws[f"{c}{L[k]}"].number_format=DEC
    ws[f"{c}{L['Cap rate']}"].number_format=PCT
for k in ('Cash-flow / mois','Cash-flow / mois ','DSCR','DSCR '):
    for j in range(5): ws.cell(L[k],1+j).font=B
r0=L['Capital requis (avec réserve 6 mois) ']+3
ws.cell(r0,1,'RÉSULTATS SUR 5 ANS — moteur de simulation (Plan A : 9 000 $/mois au fonds l’an 1, 18 000 $/mois ensuite ; un achat par année au plus, réserve de 6 mois par maison)').font=B
hdr(ws,r0+1,['Option','Structure','Scénario','Maisons','Mois d’achat','Valeur nette an 5','Gain vs capital apporté','Gain économique / membre / mois','Cash-flow immobilier an 5','Cash-flow / membre / mois (an 5)','Multiple'])
for i,row in enumerate(_json.load(open('opt_rows.json'))):
    rr=r0+2+i; p,var,sc=row[:3]
    vals=[f'{p:,} $'.replace(',',' '),'Mise de fonds 20 %' if var=='20' else 'Mise de fonds « positive »',sc]+list(row[3:])
    for j,v in enumerate(vals):
        c=ws.cell(rr,1+j,v)
        if j in (5,6,7,8,9): c.number_format=CUR
        if j==10: c.number_format='0.00"x"'
    if p==550000 and var=='pos':
        for j in range(11): ws.cell(rr,1+j).fill=PatternFill('solid',fgColor='EFE6D2')
ws.cell(r0+27,1,'Lecture : le « gain économique » est la hausse de la valeur nette du fonds au-delà du capital apporté, répartie entre les 12 membres et sur 60 mois. Ce n’est pas un versement en argent : aucune distribution n’est prévue pendant les 5 premières années. Les cash-flows immobiliers restent dans le fonds.')
widths(ws,{'A':40,'B':24,'C':24,'D':24,'E':24,'F':18,'G':20,'H':22,'I':20,'J':22,'K':10})

# ---------------- Position du membre
ws=wb.create_sheet('Position_membre')
ws['A1']='POSITION D’UN MEMBRE, ANNÉE PAR ANNÉE — scénario de base, option recommandée'; ws['A1'].font=T
hdr(ws,3,['Année','Versé par le membre / mois','Versé dans l’année','dont au fonds','Allocation rotative reçue','Valeur de sa part (fin d’année)','Capital net apporté au fonds (cumul)','Gain économique cumulé','Gain économique moyen / mois depuis le début','Cash-flow immobilier attribuable / mois'])
for y in range(1,6):
    rr=3+y; r=10+12*y; a=r-11; P_="'Proj_Base'!"
    ws.cell(rr,1,f'An {y}')
    ws.cell(rr,2,f"={hp('fy%d'%y)}+{hp('ry%d'%y)}")
    ws.cell(rr,3,f"=B{rr}*12"); ws.cell(rr,4,f"={hp('fy%d'%y)}*12")
    ws.cell(rr,5,f"={hp('ry%d'%y)}*{hp('members')}")
    ws.cell(rr,6,f"={P_}{cV}{r}/{hp('members')}")
    ws.cell(rr,7,f"=SUM($D$4:D{rr})")
    ws.cell(rr,8,f"=F{rr}-G{rr}")
    ws.cell(rr,9,f"=H{rr}/(12*{y})")
    ws.cell(rr,10,"=("+"+".join(f"SUM({P_}{b[3]}{a}:{b[3]}{r})" for b in BLK)+f")/12/{hp('members')}")
    for c in range(2,11): ws.cell(rr,c).number_format=CUR
ws.cell(10,1,'Lecture : chaque membre verse 1 500 $ par mois. La première année, il reçoit une fois l’allocation rotative de 9 000 $. La « valeur de sa part » est 1/12 de la valeur nette du fonds (encaisse + valeur des maisons − hypothèques), avant impôt et frais de vente. Le gain économique n’est pas versé en argent ; il n’est pas garanti et peut être négatif si le marché baisse.')
ws.cell(11,1,'Le gain des premières années est réduit par les frais de démarrage et les frais d’acquisition : c’est normal pour un placement immobilier, qui se juge sur 10 ans et plus.')
widths(ws,{'A':10,'B':18,'C':16,'D':14,'E':18,'F':20,'G':22,'H':20,'I':24,'J':24})


# ---------------- Villes
import json as _j2
ws=wb.create_sheet('Villes')
ws['A1']='CINQ VILLES CANADIENNES COMPARÉES — maison à deux logements (bungalow avec suite ou duplex), scénario de base'; ws['A1'].font=T
ws['A2']='Prix et loyers estimatifs de nov. 2026 (associations immobilières, liv.rent, nesto, SCHL, annonces). Taux de taxe : estimations à confirmer auprès de chaque ville. Les frais de clôture incluent la taxe de mutation du Manitoba et les frais de titres de la Saskatchewan.'
CITY=[('Calgary (AB)',550000,2350,1550,0.0066499,6300,180,'Aucun contrôle des loyers'),('Edmonton (AB)',450000,1950,1350,0.0103,6000,170,'Aucun contrôle des loyers'),('Saskatoon (SK)',420000,1850,1300,0.012,7500,170,'Aucun contrôle des loyers ; enregistrement extraprovincial'),('Regina (SK)',350000,1650,1200,0.013,7200,160,'Aucun contrôle des loyers ; enregistrement extraprovincial'),('Winnipeg (MB)',400000,1750,1350,0.012,12000,170,'Loyers encadrés (1,8 % en 2026) ; enregistrement extraprovincial')]
labs=['Ville','Prix d’achat','Loyer logement principal','Loyer suite / 2e logement','Taux de taxe foncière (estimé)','Frais de clôture','Assurance / mois','Services publics / mois','Remise en état','Loyer total / mois','Rendement brut','NOI / mois','Cap rate','Cash-flow / mois à 20 %','Mise de fonds pour DSCR 1,10','Paiement à cette mise de fonds','Cash-flow / mois à cette mise de fonds','Capital requis par maison','Encadrement des loyers']
hdr(ws,4,['Ligne']+[c[0] for c in CITY])
for i,l in enumerate(labs): ws.cell(5+i,1,l)
Lc={l:5+i for i,l in enumerate(labs)}
DPS={'Calgary (AB)':0.30,'Edmonton (AB)':0.34,'Saskatoon (SK)':0.35,'Regina (SK)':0.30,'Winnipeg (MB)':0.32}
for j,cc in enumerate(CITY):
    c=CL(2+j); f=lambda k: f"{c}{Lc[k]}"
    name,price,up,su,tax,clo,ins,rc=cc
    for k,v in (('Ville',name),('Prix d’achat',price),('Loyer logement principal',up),('Loyer suite / 2e logement',su),('Taux de taxe foncière (estimé)',tax),('Frais de clôture',clo),('Assurance / mois',ins),('Services publics / mois',150),('Remise en état',5000),('Mise de fonds pour DSCR 1,10',DPS[name]),('Encadrement des loyers',rc)):
        cell=ws.cell(Lc[k],2+j,v); cell.font=INP; cell.number_format=PCT if isinstance(v,float) else CUR
    ws[f"{c}{Lc['Taux de taxe foncière (estimé)']}"].number_format='0.000%'
    i_=f"((1+{hp('rate')}/2)^(1/6)-1)"; n=f"{hp('amort')}*12"
    ws[f"{c}{Lc['Loyer total / mois']}"]=f"={f('Loyer logement principal')}+{f('Loyer suite / 2e logement')}"
    ws[f"{c}{Lc['Rendement brut']}"]=f"={f('Loyer total / mois')}*12/{f('Prix d’achat')}"
    ws[f"{c}{Lc['NOI / mois']}"]=f"={f('Loyer total / mois')}*(1-{hp('vac')}-0.17)-{f('Prix d’achat')}*{f('Taux de taxe foncière (estimé)')}/12-{f('Assurance / mois')}-{f('Services publics / mois')}"
    ws[f"{c}{Lc['Cap rate']}"]=f"={f('NOI / mois')}*12/{f('Prix d’achat')}"
    ws[f"{c}{Lc['Cash-flow / mois à 20 %']}"]=f"={f('NOI / mois')}+PMT({i_},{n},{f('Prix d’achat')}*0.8)"
    ws[f"{c}{Lc['Paiement à cette mise de fonds']}"]=f"=-PMT({i_},{n},{f('Prix d’achat')}*(1-{f('Mise de fonds pour DSCR 1,10')}))"
    ws[f"{c}{Lc['Cash-flow / mois à cette mise de fonds']}"]=f"={f('NOI / mois')}-{f('Paiement à cette mise de fonds')}"
    ws[f"{c}{Lc['Capital requis par maison']}"]=f"={f('Prix d’achat')}*{f('Mise de fonds pour DSCR 1,10')}+{f('Frais de clôture')}+{f('Remise en état')}+6*({f('Paiement à cette mise de fonds')}+{f('Prix d’achat')}*{f('Taux de taxe foncière (estimé)')}/12+{f('Assurance / mois')})"
    for k in ('Loyer total / mois','NOI / mois','Cash-flow / mois à 20 %','Paiement à cette mise de fonds','Cash-flow / mois à cette mise de fonds','Capital requis par maison'): ws[f"{c}{Lc[k]}"].number_format=CUR
    for k in ('Rendement brut','Cap rate'): ws[f"{c}{Lc[k]}"].number_format=PCT
r0=Lc['Encadrement des loyers']+3
ws.cell(r0,1,'RÉSULTATS SUR 5 ANS — moteur de simulation, Plan A, mise de fonds pour DSCR 1,10, un achat tous les 10 mois au plus').font=B
hdr(ws,r0+1,['Ville','Scénario','Maisons','Mois d’achat','Valeur nette an 5','Multiple','Gain / membre / mois','Cash-flow immobilier an 5'])
CO=_j2.load(open('cities_out.json')); rr=r0+2
for k,v in CO.items():
    for sc in ('Prudent','Base','Optimiste'):
        x=v[sc]; vals=[k,sc,len(x['buys']),', '.join(map(str,x['buys'])),round(x['nav']),round(x['mult'],2),round(x['gm']),round(x['cfy'][-1])]
        for j,val in enumerate(vals):
            c=ws.cell(rr,1+j,val)
            if j in (4,6,7): c.number_format=CUR
            if j==5: c.number_format='0.00"x"'
        rr+=1
MX=_j2.load(open('mix_out.json'))
for sc in ('Prudent','Base','Optimiste'):
    x=MX[sc]; vals=['Calgary + Edmonton en alternance',sc,len(x['buys']),', '.join(f"{m} ({c})" for m,c in x['buys']),round(x['nav']),round(x['mult'],2),round(x['gm']),round(x['cfy'][-1])]
    for j,val in enumerate(vals):
        c=ws.cell(rr,1+j,val); c.fill=PatternFill('solid',fgColor='EFE6D2')
        if j in (4,6,7): c.number_format=CUR
        if j==5: c.number_format='0.00"x"'
    rr+=1
ws.cell(rr+1,1,'Lecture : les villes des Prairies ont des prix plus bas mais des taxes foncières plus élevées ; le cap rate reste près de 5 % partout. Elles permettent d’acheter une maison de plus en 5 ans avec le même capital. L’appréciation est supposée identique dans toutes les villes, faute de prévision fiable par ville.')
widths(ws,{'A':40,'B':20,'C':20,'D':30,'E':20,'F':20})

# ---------------- Revente et SCHL MLI Select
import json as _j3
EX=_j3.load(open('exit_out.json'))
ws=wb.create_sheet('Revente_5_a_25_ans')
ws['A1']='RENDEMENT SI TOUS LES BIENS SONT VENDUS APRÈS 5, 10, 15, 20 OU 25 ANS'; ws['A1'].font=T
ws['A2']='Hypothèses : contributions pendant 60 mois, aucun achat après l’an 5, biens conservés jusqu’à la vente, renouvellements au même taux, appréciation de 1 % / 2 % / 3 % par an après l’an 5 (prudent / base / optimiste), frais de vente de 4,5 %, impôt de la société ≈ 23,3 % du gain en capital (moitié imposable à ≈ 46,7 %, avant remboursement au titre de dividendes), avant impôt personnel. Aucune distribution avant la vente : le cash-flow s’accumule dans le fonds.'
ws['A3']='TRI = taux de rendement interne annuel des flux d’un membre : −1 500 $ par mois pendant 60 mois, +9 000 $ d’allocation rotative au mois 7, puis sa part du produit net de la vente.'
row=5
for strat,v in EX.items():
    ws.cell(row,1,strat).font=Font(bold=True,color=GOLD,size=12); row+=1
    for sc,res in v.items():
        hdr(ws,row,[f'{sc}','5 ans','10 ans','15 ans','20 ans','25 ans']); row+=1
        lines=[('Nombre de logements','units','0'),('Valeur des biens','val',CUR),('Hypothèques','debt',CUR),('Encaisse accumulée','cash',CUR),('Impôt estimé sur le gain','tax',CUR),('Produit net après frais et impôt','post',CUR),('Part d’un membre','per',CUR),('Multiple sur l’apport net du membre','mult','0.00"x"'),('TRI annuel du membre','irr',PCT),('Gain moyen par membre et par mois','gain_m',CUR)]
        for lab,key,fmt in lines:
            ws.cell(row,1,lab)
            for j,Y in enumerate(('5','10','15','20','25')):
                c=ws.cell(row,2+j,round(res[Y][key],4) if key in ('mult','irr') else round(res[Y][key])); c.number_format=fmt
            if key in ('per','irr'):
                for j in range(6): ws.cell(row,1+j).font=B
            row+=1
        row+=1
    row+=1
widths(ws,{'A':44,'B':16,'C':16,'D':16,'E':16,'F':16})

ws=wb.create_sheet('SCHL_MLI_Select')
ws['A1']='OPTION SCHL MLI SELECT — immeuble existant de 6 logements à Edmonton, mise de fonds de 5 %'; ws['A1'].font=T
ws['A2']='Référence de marché : 6 logements au 11446 92 Street NW, Edmonton, affiché 564 900 $ (94 150 $ par logement, cap rate affiché 6,49 %, mai 2026). Conditions MLI Select selon les guides de courtiers 2026, à confirmer auprès d’un prêteur agréé SCHL.'
L2=[('Prix d’achat',565000,CUR),('Nombre de logements',6,'0'),('Loyer moyen par logement / mois',1000,CUR),('Taux de taxe foncière',0.0103,'0.000%'),('Assurance / mois',400,CUR),('Services publics payés / mois',600,CUR),('Gestion + entretien + gros travaux (% loyers)',0.17,PCT),('Vacance',0.05,PCT),('Ratio prêt-valeur (RPV)',0.95,PCT),('Prime SCHL (estimée)',0.04,PCT),('Taux hypothécaire assuré (estimé)',0.041,PCT),('Amortissement (ans)',50,'0'),('Frais de clôture (évaluation, études, juridique, SCHL)',20000,CUR),('Remise en état (budget réduit de moitié)',15000,CUR)]
for i,(l,v,fm) in enumerate(L2):
    ws.cell(4+i,1,l); c=ws.cell(4+i,2,v); c.font=INP; c.number_format=fm
r=4+len(L2)+1
F2=[('Loyers bruts / mois','=B6*B5',CUR),('Revenu net d’exploitation (NOI) / mois','=B'+str(r)+'*(1-B11-B10)-B4*B7/12-B8-B9',CUR),('Prêt assuré (prime incluse)','=B4*B12*(1+B13)',CUR),('Paiement mensuel','=-PMT((1+B14/2)^(1/6)-1,B15*12,B'+str(r+2)+')',CUR),('Cash-flow / mois','=B'+str(r+1)+'-B'+str(r+3),CUR),('DSCR (minimum SCHL : 1,10)','=B'+str(r+1)+'/B'+str(r+3),DEC),('Cap rate','=B'+str(r+1)+'*12/B4',PCT),('Capital requis du fonds (avec 6 mois de réserve)','=B4*(1-B12)+B16+B17+6*(B'+str(r+3)+'+B4*B7/12+B8)',CUR),('Valeur nette exigée des emprunteurs (25 % du prêt)','=0.25*B'+str(r+2),CUR)]
for i,(l,fx,fm) in enumerate(F2):
    ws.cell(r+i,1,l).font=B; c=ws.cell(r+i,2,fx); c.number_format=fm; c.font=B
ws.cell(r+len(F2)+1,1,'Conditions et réserves : 5 logements au minimum ; 95 % de RPV seulement avec au moins 70 points, obtenus surtout par un engagement de loyers abordables (sur une partie des logements, pendant au moins 10 ans) ; amortissement de 40 à 50 ans selon les points ; valeur nette des emprunteurs d’au moins 25 % du prêt et expérience de gestion exigées par les prêteurs ; immeubles anciens : risque de gros travaux supérieur à la réserve modélisée.')
widths(ws,{'A':58,'B':18})


# ---------------- Options gagnantes
import json as _j4
SR=_j4.load(open('search_out.json'))
ws=wb.create_sheet('Options_gagnantes')
ws['A1']='RECHERCHE SYSTÉMATIQUE — 28 options × 3 scénarios × 5 horizons de vente'; ws['A1'].font=T
ws['A2']='Une option est « gagnante » à un horizon si le TRI d’un membre y est positif dans les TROIS scénarios (prudent, base, optimiste). « Remb. » : à partir de l’an 6, tout l’argent au-delà de la réserve exigée et d’un coussin de 25 000 $ rembourse les hypothèques, dans la limite de 15 % du prêt initial par an.'
hdr(ws,4,['Option','Mise de fonds','Rembourse','Biens','Logements']+[f'TRI {Y} ans (prudent / base / optimiste)' for Y in (5,10,15,20,25)]+['Gagnante à'])
for i,r in enumerate(sorted(SR,key=lambda r:-r['e']['Base']['25']['irr'])):
    rr=5+i; e=r['e']
    vals=[r['name'],r['dp'],'Oui' if r['prepay'] else 'Non',r['houses'],r['units']]
    for j,v in enumerate(vals):
        c=ws.cell(rr,1+j,v)
        if j==1: c.number_format='0%'
    wins=[]
    for k,Y in enumerate(('5','10','15','20','25')):
        p,b,o=e['Prudent'][Y]['irr'],e['Base'][Y]['irr'],e['Optimiste'][Y]['irr']
        c=ws.cell(rr,6+k,f"{p*100:.1f} % / {b*100:.1f} % / {o*100:.1f} %".replace('.',','))
        ok=p>0 and b>0 and o>0
        if ok: wins.append(Y)
        c.fill=PatternFill('solid',fgColor='DCEBDD' if ok else 'F3DAD5')
    ws.cell(rr,11,(', '.join(wins)+' ans') if wins else 'aucun horizon')
widths(ws,{'A':34,'B':12,'C':11,'D':8,'E':10,'F':26,'G':26,'H':26,'I':26,'J':26,'K':22})

ws=wb.create_sheet('Remboursement_anticipe')
ws['A1']='EFFET DU REMBOURSEMENT ANTICIPÉ — 4 maisons à Calgary, 30 % de mise de fonds, scénario de base'; ws['A1'].font=T
ws['A2']='Les loyers nets accumulés remboursent les hypothèques à partir de l’an 6 (15 % du prêt initial par an au plus, réserve et coussin de 25 000 $ conservés). Chaque dollar remboursé « rapporte » le taux hypothécaire (4,75 %) au lieu du rendement de l’encaisse (2,5 %).'
cal={pre:[x for x in SR if x['name'].startswith('Calgary') and x['dp']==0.30 and x['prepay']==pre][0] for pre in (False,True)}
hdr(ws,4,['Vente après…','5 ans','10 ans','15 ans','20 ans','25 ans'])
lines=[('Hypothèques — sans remboursement anticipé',False,'debt',CUR),('Hypothèques — avec remboursement anticipé',True,'debt',CUR),('Encaisse — sans',False,'cash',CUR),('Encaisse — avec',True,'cash',CUR),('Part d’un membre — sans',False,'per',CUR),('Part d’un membre — avec',True,'per',CUR),('TRI du membre — sans',False,'irr',PCT),('TRI du membre — avec',True,'irr',PCT)]
for i,(l,pre,k,fm) in enumerate(lines):
    ws.cell(5+i,1,l)
    for j,Y in enumerate(('5','10','15','20','25')):
        c=ws.cell(5+i,2+j,round(cal[pre]['e']['Base'][Y][k],4) if k=='irr' else round(cal[pre]['e']['Base'][Y][k])); c.number_format=fm
    if pre:
        for j in range(6): ws.cell(5+i,1+j).font=B
ws.cell(14,1,'Contrepartie : tant que les hypothèques ne sont pas remboursées (≈ an 20), les surplus ne sont pas distribués aux membres ; leur valeur est récupérée à la vente ou après la fin du remboursement.')
widths(ws,{'A':46,'B':16,'C':16,'D':16,'E':16,'F':16})


# ---------------- Sensibilité
ws=wb.create_sheet('Sensibilité')
ws['A1']='SENSIBILITÉ — cash-flow mensuel de la propriété recommandée (après travaux), mise de fonds 20 %'; ws['A1'].font=T
ws['A3']='Loyer total ↓ / Taux →'; ws['A3'].font=B
rates=[0.0375,0.0425,0.0475,0.0525,0.0575,0.0625]; rents=[3700,3900,4100,4300,4500]
for j,rt in enumerate(rates): c=ws.cell(3,2+j,rt); c.number_format=PCT; c.font=INP
for i,rn in enumerate(rents):
    c=ws.cell(4+i,1,rn); c.number_format=CUR; c.font=INP
    for j in range(len(rates)):
        cl=CL(2+j); P=hp('p_price'); L_=f"({P}*(1-{hp('p_dp')}))"; i_=f"((1+{cl}$3/2)^(1/6)-1)"
        f=(f"=$A{4+i}*(1-{hp('vac')})-({P}*{hp('taxrate')}/12+{hp('p_ins')}+{hp('p_util')}+$A{4+i}*({hp('p_mgmt')}+{hp('p_maint')}+{hp('p_capex')}))+PMT({i_},{hp('amort')}*12,{L_})")
        ws.cell(4+i,2+j,f).number_format=CUR
ws['A11']='Seuil de rentabilité : loyer total nécessaire pour un cash-flow nul au taux de base'; ws['A11'].font=B
ws['A12']='Loyer d’équilibre'
P=hp('p_price'); i_=f"((1+{hp('rate')}/2)^(1/6)-1)"
ws['B12']=f"=(-PMT({i_},{hp('amort')}*12,{P}*(1-{hp('p_dp')}))+{P}*{hp('taxrate')}/12+{hp('p_ins')}+{hp('p_util')})/(1-{hp('vac')}-{hp('p_mgmt')}-{hp('p_maint')}-{hp('p_capex')})"; ws['B12'].number_format=CUR
ws['A13']='Mise de fonds nécessaire pour un DSCR de 1,20 au taux de base (loyer de base)'
noi=f"({hp('p_rent')}*(1-{hp('vac')}-{hp('p_mgmt')}-{hp('p_maint')}-{hp('p_capex')})-{P}*{hp('taxrate')}/12-{hp('p_ins')}-{hp('p_util')})"
ws['B13']=f"=1-PV({i_},{hp('amort')}*12,-{noi}/1.2)/{P}"; ws['B13'].number_format=PCT
widths(ws,{'A':70,**{CL(2+j):14 for j in range(6)}})

# ---------------- Option 1 condo test
ws=wb.create_sheet('Option1_Condo')
ws['A1']='TEST — Variante rejetée : contributions arrêtées après 12 mois, achat d’un condo 2 ch. au mois 13 (scénario de base)'; ws['A1'].font=T
ws['A3']='Capital disponible fin du mois 12'; ws['B3']=f"='Proj_Base'!{cS}22"
ws['A4']='Coût total d’acquisition du condo (hors réserve)'; ws['B4']="='Comparatif_biens'!B21-'Comparatif_biens'!B20"
ws['A5']='Cash-flow mensuel du condo'; ws['B5']="='Comparatif_biens'!B32"
ws['A6']='Frais mensuels du fonds'; ws['B6']=f"={hp('admin')}/12"
ws['A7']='Encaisse restante après achat'; ws['B7']="=B3-B4"
ws['A8']='Mois avant épuisement de la réserve'; ws['B8']='=IF(B5-B6>=0,"jamais",B7/-(B5-B6))'
ws['A10']="Conclusion : sans contributions continues, un condo acheté au mois 13 épuise la réserve du fonds en environ 2 ans et oblige à des appels de fonds imprévus, ou à une vente forcée dans un marché du condo en baisse."
for a in ('B3','B4','B5','B6','B7'): ws[a].number_format=CUR
ws['B8'].number_format='0.0'
widths(ws,{'A':60,'B':18})
# ---------------- Plan 500
import json as _j9
ws=wb.create_sheet('Plan_500_par_mois',2)
ws['A1']='VARIANTE — 500 $ par membre et par mois pendant 5 ans, sans tontine'; ws['A1'].font=T
ws['A2']='Grande Prairie, 6 logements, 15 % de mise de fonds (SCHL MLI Select), distribution trimestrielle dès l’an 6. Résultats du moteur mensuel (sources/m500.py), avant impôt personnel. Une vente à l’an 5 n’est pas prévue.'
R=_j9.load(open('rows500.json'))
hdr(ws,4,R[0])
for i,r in enumerate(R[1:]):
    for j,v in enumerate(r): c=ws.cell(5+i,1+j,v); c.alignment=Alignment(horizontal='left' if j==0 else 'center')
    if i==5:
        for j in range(5): ws.cell(5+i,1+j).font=B
ws.cell(17,1,'Frais de la société par an / au départ : 12 membres 5 200 / 9 500 $ ; 25 : 8 000 / 15 000 $ ; 50 : 12 000 / 20 000 $ ; 100 : 45 000 / 90 000 $.')
ws.cell(18,1,'Au-delà de 50 porteurs, l’exemption de l’émetteur fermé (NI 45-106, art. 2.4) ne s’applique plus : notice d’offre (art. 2.9) et états financiers audités. À confirmer par un avocat.')
widths(ws,{'A':46,'B':20,'C':20,'D':20,'E':20})

wb.save('Marrakech_Living_Fund_I_Modele_financier.xlsx'); print('saved')
