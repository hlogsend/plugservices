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

