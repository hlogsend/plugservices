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
