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

