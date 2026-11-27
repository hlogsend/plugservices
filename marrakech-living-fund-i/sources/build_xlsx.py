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
"Version : 27 novembre 2026. Document de travail pour discussion. Ne constitue ni une offre de valeurs mobilières, ni un conseil juridique, fiscal ou financier.",
"",
"COMMENT UTILISER CE MODÈLE",
"1. Toutes les hypothèses modifiables sont dans l'onglet « Hypothèses » (chiffres en bleu). Ne pas modifier les cellules en noir (formules).",
"2. « Ndjangui » : calendrier de rotation des 12 membres et position nette de chaque membre (prêt implicite sans intérêt).",
"3. « Accumulation » : capital du fonds mois par mois (Option 1 : arrêt à 12 mois ; Option 2 : contributions poursuivies).",
"4. « Comparatif_biens » : 6 types de propriétés à Calgary, calculés avec les mêmes règles (prix, mise de fonds, frais, loyer, dépenses, NOI, cap rate, DSCR, cash-flow).",
"5. « Acquisition_1 » : budget complet et cash-flow mensuel de la première acquisition recommandée, selon les 3 scénarios.",
"6. « Proj_Prudent », « Proj_Base », « Proj_Optimiste » : moteur mensuel sur 60 mois. Les mois d'acquisition sont des hypothèses ; la colonne « Déclencheur OK » vérifie que les conditions sont remplies.",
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
 ('contrib_months','Durée des contributions (Option 2)',60,60,60,'mois'),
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
 ('STRATÉGIE RECOMMANDÉE — maison avec suite légale (ajout de valeur)',None),
 ('p_price','Prix d’achat (bungalow, quartier établi)',585000,585000,585000,'$ (dollars de nov. 2026)'),
 ('p_reno','Rénovation + légalisation de la suite',65000,65000,65000,'$'),
 ('p_arv','Valeur après travaux (estimation)',670000,670000,670000,'$ — à confirmer par évaluation'),
 ('p_rent','Loyer total (logement principal + suite)',4100,4100,4100,'$ / mois (2 450 $ + 1 650 $)'),
 ('p_ins','Assurance propriétaire-bailleur',190,190,190,'$ / mois'),
 ('p_util','Services publics payés par le propriétaire',150,150,150,'$ / mois'),
 ('p_mgmt','Gestion immobilière',0.08,0.08,0.08,'% du loyer brut'),
 ('p_maint','Entretien courant',0.05,0.05,0.05,'% du loyer brut'),
 ('p_capex','Réserve pour gros travaux',0.04,0.04,0.04,'% du loyer brut'),
 ('p_closing','Frais de clôture (juridique, inspection, évaluation, enregistrement)',6300,6300,6300,'$ — l’Alberta n’a pas de taxe de bienvenue'),
 ('p_dp','Mise de fonds',0.2,0.2,0.2,'% du prix'),
 ('p_rm','Durée des travaux (sans loyer)',3,3,3,'mois'),
 ('p_resm','Réserve exigée par propriété',6,6,6,'mois de paiements + taxes + assurance'),
 ('m1','Mois d’acquisition — propriété 1',27,26,26,'mois (voir déclencheur)'),
 ('m2','Mois d’acquisition — propriété 2',54,51,52,'mois (voir déclencheur)'),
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
ws['A1']='ACCUMULATION DU CAPITAL — avant toute acquisition, avant frais (scénario de base)'; ws['A1'].font=T
hdr(ws,3,['Mois','Contributions totales (Opt. 1)','Allocations rotatives (Opt. 1)','Capital conservé cumulé (Opt. 1)','Contributions totales (Opt. 2)','Allocations rotatives (Opt. 2)','Capital conservé cumulé (Opt. 2)','Écart Opt.2 – Opt.1'])
for m in range(1,61):
    rr=3+m; ws.cell(rr,1,m)
    ws.cell(rr,2,f"=IF(A{rr}<=12,{hp('members')}*{hp('contrib')},0)")
    ws.cell(rr,3,f"=B{rr}*{hp('split')}")
    ws.cell(rr,4,f"=B{rr}-C{rr}+IF(A{rr}>1,D{rr-1},0)")
    ws.cell(rr,5,f"=IF(A{rr}<={hp('contrib_months')},{hp('members')}*{hp('contrib')},0)")
    ws.cell(rr,6,f"=E{rr}*{hp('split')}")
    ws.cell(rr,7,f"=E{rr}-F{rr}+IF(A{rr}>1,G{rr-1},0)")
    ws.cell(rr,8,f"=G{rr}-D{rr}")
    for c in range(2,9): ws.cell(rr,c).number_format=CUR
widths(ws,{'A':8,'B':18,'C':18,'D':20,'E':18,'F':18,'G':20,'H':16})
ch=LineChart(); ch.title='Capital conservé par le fonds'; ch.y_axis.title='$'; ch.x_axis.title='Mois'; ch.height=8; ch.width=18
ch.add_data(Reference(ws,min_col=4,min_row=3,max_row=63),titles_from_data=True); ch.add_data(Reference(ws,min_col=7,min_row=3,max_row=63),titles_from_data=True)
ch.set_categories(Reference(ws,min_col=1,min_row=4,max_row=63)); ws.add_chart(ch,'J3')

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
ws['A1']='PREMIÈRE ACQUISITION RECOMMANDÉE — bungalow avec suite légale à créer (exemple illustratif, aucune propriété identifiée)'; ws['A1'].font=T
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
    'Loyer logement principal':f"={g('p_rent')}-1650",'Loyer suite légale':"=1650",'Revenu brut':f"={f('Loyer logement principal')}+{f('Loyer suite légale')}",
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
def engine(sc):
    col=SCOL[sc]; ws=wb.create_sheet('Proj_'+sc); g=lambda k: hp(k,col)
    ws['A1']=f'MOTEUR MENSUEL — scénario {sc}'; ws['A1'].font=T
    cols=['Mois','Année','Indice prix','Indice loyers','Contributions fonds','Intérêts sur encaisse','Frais fonds','P1 actif','P1 loué','P1 solde hypothèque','P1 cash-flow','P1 valeur','P2 actif','P2 loué','P2 solde hypothèque','P2 cash-flow','P2 valeur','Décaissement acquisition','Encaisse fin de mois','Valeur des actifs','Dettes','Valeur nette du fonds','Capital apporté cumulé','NOI du mois','Déclencheur OK']
    hdr(ws,8,cols)
    # parameters block
    ws['A3']='Prix P1'; ws['B3']=f"={g('p_price')}*INDEX(C9:C68,{g('m1')})"
    ws['A4']='Prix P2'; ws['B4']=f"={g('p_price')}*INDEX(C9:C68,{g('m2')})"
    ws['C3']='Prêt P1'; ws['D3']=f"=B3*(1-{g('p_dp')})"; ws['C4']='Prêt P2'; ws['D4']=f"=B4*(1-{g('p_dp')})"
    i_=f"((1+{g('rate')}/2)^(1/6)-1)"
    ws['E3']='Paiement P1'; ws['F3']=f"=-PMT({i_},{g('amort')}*12,D3)"; ws['E4']='Paiement P2'; ws['F4']=f"=-PMT({i_},{g('amort')}*12,D4)"
    ws['G3']='Taux mensuel'; ws['H3']=f"={i_}"
    for a in ('B3','B4','D3','D4','F3','F4'): ws[a].number_format=CUR
    ws['A6']='Déclencheur d’acquisition : encaisse après achat ≥ réserve de 6 mois par propriété détenue + propriété précédente louée depuis ≥ 6 mois + approbation aux 2/3 des membres + pré-approbation de financement écrite.'
    for m in range(1,61):
        r=8+m; p=r-1
        ws.cell(r,1,m); ws.cell(r,2,f"=INT((A{r}-1)/12)+1")
        app=f"CHOOSE(B{r},{g('app1')},{g('app2')},{g('app3')},{g('app4')},{g('app5')})"
        ws.cell(r,3,f"=IF(A{r}=1,1,C{p})*(1+{app})^(1/12)")
        ws.cell(r,4,f"=IF(A{r}=1,1,D{p})*(1+{g('rg')})^(1/12)")
        ws.cell(r,5,f"=IF(A{r}<={g('contrib_months')},{g('members')}*{g('contrib')}*(1-{g('split')}),0)")
        ws.cell(r,6,f"=IF(A{r}=1,0,MAX(S{p},0)*{g('cash_int')}/12)")
        ws.cell(r,7,f"={g('admin')}/12+IF(A{r}=1,{g('setup')},0)")
        for (act,lou,bal,cf,val,mk,loan,pm,price) in (('H','I','J','K','L','m1','$D$3','$F$3','$B$3'),('M','N','O','P','Q','m2','$D$4','$F$4','$B$4')):
            ws[f'{act}{r}']=f"=IF(A{r}>{g(mk)},1,0)"
            ws[f'{lou}{r}']=f"=IF(A{r}>{g(mk)}+{g('p_rm')},1,0)"
            ws[f'{bal}{r}']=f"=IF(A{r}>={g(mk)},{loan}*(1+$H$3)^(A{r}-{g(mk)})-{pm}*((1+$H$3)^(A{r}-{g(mk)})-1)/$H$3,0)"
            gross=f"{g('p_rent')}*D{r}"
            noi=f"IF({lou}{r}=1,{gross}*(1-{g('vac')})-({price}*{g('taxrate')}/12+{g('p_ins')}+{g('p_util')}+{gross}*({g('p_mgmt')}+{g('p_maint')}+{g('p_capex')})),-({price}*{g('taxrate')}/12+{g('p_ins')}+{g('p_util')}))"
            ws[f'{cf}{r}']=f"=IF({act}{r}=1,{noi}-{pm},0)"
            ws[f'{val}{r}']=f"=IF({lou}{r}=1,{g('p_arv')}*C{r},IF(A{r}>={g(mk)},{price},0))"
        need=lambda price: f"({price}*{g('p_dp')}+{g('p_closing')}+{g('p_reno')}*(1+{g('reno_over')}))"
        ws[f'R{r}']=f"=IF(A{r}={g('m1')},{need('$B$3')},0)+IF(A{r}={g('m2')},{need('$B$4')},0)"
        ws[f'S{r}']=f"=IF(A{r}=1,0,S{p})+E{r}+F{r}-G{r}+K{r}+P{r}-R{r}"
        ws[f'T{r}']=f"=L{r}+Q{r}"; ws[f'U{r}']=f"=J{r}+O{r}"; ws[f'V{r}']=f"=S{r}+T{r}-U{r}"; ws[f'W{r}']=f"=SUM($E$9:E{r})"
        ws[f'X{r}']=f"=IF(H{r}=1,K{r}+$F$3,0)+IF(M{r}=1,P{r}+$F$4,0)"
        res=lambda pm,price: f"{g('p_resm')}*({pm}+{price}*{g('taxrate')}/12+{g('p_ins')})"
        ws[f'Y{r}']=f'=IF(A{r}={g("m1")},IF(S{r}>={res("$F$3","$B$3")},"OUI","NON"),IF(A{r}={g("m2")},IF(AND(S{r}>={res("$F$3","$B$3")}+{res("$F$4","$B$4")},A{r}>{g("m1")}+{g("p_rm")}+6),"OUI","NON"),""))'
        for cc in (5,6,7,10,11,12,15,16,17,18,19,20,21,22,23,24): ws.cell(r,cc).number_format=CUR
        ws.cell(r,3).number_format='0.0000'; ws.cell(r,4).number_format='0.0000'
    widths(ws,{CL(k):13 for k in range(1,26)})
    ws.freeze_panes='B9'
    return ws
for sc in SCOL: engine(sc)

# ---------------- Synthèse
ws=wb.create_sheet('Synthèse_5ans')
ws['A1']='PROJECTION SUR 5 ANS — fin d’année (aucune vente, avant impôt et frais de vente)'; ws['A1'].font=T
items=[('Nombre de propriétés','=H{r}+M{r}','0'),('Nombre d’unités','=(H{r}+M{r})*2','0'),('Capital apporté par les membres (cumul)','=W{r}',CUR),('Capital investi (cumul des décaissements)','=SUM(R$9:R{r})',CUR),
 ('Valeur totale des actifs','=T{r}',CUR),('Solde des hypothèques','=U{r}',CUR),('Équité immobilière','=T{r}-U{r}',CUR),('Revenus locatifs annuels (bruts)','SPECIAL_REV',CUR),('NOI annuel','=SUM(X{a}:X{r})',CUR),
 ('Cash-flow immobilier annuel (après hypothèque)','=SUM(K{a}:K{r})+SUM(P{a}:P{r})',CUR),('Encaisse / réserves','=S{r}',CUR),('Valeur nette du fonds','=V{r}',CUR),('Valeur nette par membre','=V{r}/'+hp('members'),CUR),('Multiple valeur nette / capital apporté','=V{r}/W{r}','0.00"x"')]
row=3
for sc in SCOL:
    ws.cell(row,1,f'Scénario {sc}').font=Font(bold=True,color=GOLD,size=12); row+=1
    hdr(ws,row,['Indicateur','An 1','An 2','An 3','An 4','An 5']); row+=1
    for lab,fx,fmt in items:
        ws.cell(row,1,lab)
        for y in range(1,6):
            r=8+12*y; a=r-11
            if fx=='SPECIAL_REV':
                col=SCOL[sc]
                f=f"=SUMPRODUCT('Proj_{sc}'!I{a}:I{r},'Proj_{sc}'!D{a}:D{r})*{hp('p_rent',col)}+SUMPRODUCT('Proj_{sc}'!N{a}:N{r},'Proj_{sc}'!D{a}:D{r})*{hp('p_rent',col)}"
            else:
                f="="+re.sub(r'(?<![A-Za-z\'])(\$?[A-Z]{1,2}\$?)(\{r\}|\{a\}|\d+)',lambda mm: f"'Proj_{sc}'!"+mm.group(0),fx[1:]) if False else None
                body=fx[1:].replace('{r}',str(r)).replace('{a}',str(a))
                body=re.sub(r"(?<![A-Za-z!'$])(\$?[A-Y]\$?\d+)",lambda mm: f"'Proj_{sc}'!"+mm.group(1),body)
                f="="+body
            c=ws.cell(row,1+y,f); c.number_format=fmt
        row+=1
    row+=1
widths(ws,{'A':48,'B':16,'C':16,'D':16,'E':16,'F':16})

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
ws['A1']='TEST — Option 1 : contributions arrêtées après 12 mois, achat d’un condo 2 ch. au mois 13 (scénario de base)'; ws['A1'].font=T
ws['A3']='Capital disponible fin du mois 12'; ws['B3']="='Proj_Base'!S20"
ws['A4']='Coût total d’acquisition du condo (hors réserve)'; ws['B4']="='Comparatif_biens'!B21-'Comparatif_biens'!B20"
ws['A5']='Cash-flow mensuel du condo'; ws['B5']="='Comparatif_biens'!B32"
ws['A6']='Frais mensuels du fonds'; ws['B6']=f"={hp('admin')}/12"
ws['A7']='Encaisse restante après achat'; ws['B7']="=B3-B4"
ws['A8']='Mois avant épuisement de la réserve'; ws['B8']='=IF(B5-B6>=0,"jamais",B7/-(B5-B6))'
ws['A10']="Conclusion : sans contributions continues, un condo acheté au mois 13 épuise la réserve du fonds en environ 2 ans et oblige à des appels de fonds imprévus, ou à une vente forcée dans un marché du condo en baisse."
for a in ('B3','B4','B5','B6','B7'): ws[a].number_format=CUR
ws['B8'].number_format='0.0'
widths(ws,{'A':60,'B':18})
wb.save('Marrakech_Living_Fund_I_Modele_financier.xlsx'); print('saved')
