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
