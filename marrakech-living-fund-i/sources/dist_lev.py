import json
src=open('search.py').read(); exec(src[:src.index("RES=[]")])
src2=open('search2.py').read(); exec(src2[src2.index("def run2"):src2.index("SMALL={")])
exec(src2[src2.index("SMALL={"):src2.index("BIG={")])
GP=SMALL['Grande Prairie — 6 logements MLI']
def rund(P,dp,sc,mode,adj,months=300,cap=0.15,buffer=25000):
    s0=SC[sc]; s=dict(s0,app=[a+adj for a in s0['app']])
    rate=s['rate_mli']; i=mr(rate); amort=45; prem=0.04
    cash=0;hpi=1;ri=1;props=[];rows=[];dist=[0]*(months+1)
    for m in range(1,months+1):
        y=(m-1)//12; hpi*=(1+s['app'][y])**(1/12); ri*=(1+(s['rg'] if y<5 else s['rg_l']))**(1/12)
        cash+=max(cash,0)*s['ci']/12-(5200/12+(9500 if m==1 else 0))+(MEM*FUND[y] if y<5 else 0)
        pcf=0
        for p in props:
            pay=0
            if p['bal']>0:
                p['bal']=max(0,p['bal']-(p['pmt']-p['bal']*i)); pay=p['pmt'] if p['bal']>0 else 0
            fixed=(p['price']*P['tax']/12+P['ins']+P['util'])*ri/p['ri0']
            if m>p['m']+2: g=P['rent']*ri; n=g*(1-s['vac'])-fixed-g*VAR
            else: n=-fixed
            pcf+=n-pay
        cash+=pcf
        res=lambda q: 6*(q['pmt']+q['price']*P['tax']/12+P['ins'])
        if m<=60 and len(props)<P['maxh']:
            pr=P['price']*hpi; need=pr*dp+P['closing']+P['reno']*(1+s['over']); loan=pr*(1-dp)*(1+prem); pp=pmt(loan,rate,amort)
            newp=dict(m=m,ri0=ri,price=pr,bal=loan,orig=loan,pmt=pp,cost=pr+P['closing']+P['reno']*(1+s['over']),pre_y={})
            if m>=12 and (not props or m-props[-1]['m']>=P['gap']) and cash-need>=sum(res(q) for q in props)+res(newp):
                cash-=need; props.append(newp)
        if m>60:
            surplus=cash-sum(res(q) for q in props if q['bal']>0)-buffer
            if mode=='prepay':
                for q in sorted([q for q in props if q['bal']>0],key=lambda q:-q['bal']):
                    if surplus<=0: break
                    used=q['pre_y'].get(y,0); room=cap*q['orig']-used; amt=min(surplus,room,q['bal'])
                    if amt>0: q['bal']-=amt; q['pre_y'][y]=used+amt; cash-=amt; surplus-=amt
                if all(q['bal']<=0 for q in props) and m%3==0 and surplus>0:   # once debt-free, distribute quarterly
                    cash-=surplus; dist[m]+=surplus
            elif mode=='dist' and m%3==0 and surplus>0:
                cash-=surplus; dist[m]+=surplus
        val=sum(P['arv']*hpi if m>q['m']+2 else q['price'] for q in props); debt=sum(q['bal'] for q in props)
        rows.append(dict(cash=cash,val=val,debt=debt))
    return props,rows,dist
OUT={}
for sc in ('Prudent','Base','Optimiste'):
    for mode in ('dist','prepay'):
        props,rows,dist=rund(GP,0.15,sc,mode,GP['adj'])
        res={}
        for Y in (5,10,15,20,25):
            r=rows[Y*12-1]; net=r['val']*(1-SELL); basis=sum(q['cost'] for q in props); tax=max(0,net-basis)*CGT
            per=(r['cash']+net-r['debt']-tax)/MEM
            fl=[0]*(Y*12+1)
            for m in range(1,min(60,Y*12)+1): fl[m]-=1500
            fl[7]+=9000
            for m in range(1,Y*12+1): fl[m]+=dist[m]/MEM
            fl[Y*12]+=per
            cum=sum(dist[1:Y*12+1])/MEM
            res[Y]=dict(per=per,cum=cum,total=per+cum,irr=irr(fl),debt=r['debt'])
        qy={Y:sum(dist[(Y-1)*12+1:Y*12+1])/MEM/4 for Y in range(6,26)}
        OUT[f'{sc}_{mode}']=dict(res=res,q=qy)
        print(sc,mode,' | '.join(f"{Y}: vente {v['per']:.0f} + reçu {v['cum']:.0f} = {v['total']:.0f} TRI {v['irr']*100:.1f}% dette {v['debt']/1e6:.2f}" for Y,v in res.items()))
        print('   trimestriel/membre an 6,10,15,20,25:',[round(qy[y]) for y in (6,10,15,20,25)])
json.dump(OUT,open('dist_out_tmp.json','w'))
# levers base 10 & 25 (prepay mode)
def lever(**kw):
    P=dict(GP); P.update({k:v for k,v in kw.items() if k in P})
    global VAR
    v0=VAR
    if 'var' in kw: VAR=kw['var']
    s0=SC['Base']['rate_mli']
    if 'rate' in kw: SC['Base']['rate_mli']=kw['rate']
    props,rows,dist=rund(P,0.15,'Base','dist',GP['adj'])
    VAR=v0; SC['Base']['rate_mli']=s0
    out=[]
    for Y in (10,25):
        r=rows[Y*12-1]; net=r['val']*(1-SELL); basis=sum(q['cost'] for q in props); tax=max(0,net-basis)*CGT
        per=(r['cash']+net-r['debt']-tax)/MEM
        fl=[0]*(Y*12+1)
        for m in range(1,61): fl[m]-=1500
        fl[7]+=9000
        for m in range(1,Y*12+1): fl[m]+=dist[m]/MEM
        fl[Y*12]+=per
        out.append((round(per+sum(dist[1:Y*12+1])/MEM),round(irr(fl)*1000)/10))
    return out,len(props)
L={'Référence':lever(),
 'Loyers +5 % (remise au marché au départ des locataires)':lever(rent=GP['rent']*1.05),
 'Achat 5 % sous le prix demandé':lever(price=GP['price']*0.95),
 'Dépenses −10 % (énergie, assurance et gestion groupées)':lever(var=0.153,util=GP['util']*0.8),
 'Taux −0,5 point (terme de 10 ans négocié)':lever(rate=0.036),
 'Les quatre leviers ensemble':None}
# combined
v0=VAR; VAR=0.153; s0=SC['Base']['rate_mli']; SC['Base']['rate_mli']=0.036
P=dict(GP,rent=GP['rent']*1.05,price=GP['price']*0.95,util=GP['util']*0.8)
props,rows,dist=rund(P,0.15,'Base','dist',GP['adj']); VAR=v0; SC['Base']['rate_mli']=s0
comb=[]
for Y in (10,25):
    r=rows[Y*12-1]; net=r['val']*(1-SELL); basis=sum(q['cost'] for q in props); tax=max(0,net-basis)*CGT
    per=(r['cash']+net-r['debt']-tax)/MEM
    fl=[0]*(Y*12+1)
    for m in range(1,61): fl[m]-=1500
    fl[7]+=9000
    for m in range(1,Y*12+1): fl[m]+=dist[m]/MEM
    fl[Y*12]+=per
    comb.append((round(per+sum(dist[1:Y*12+1])/MEM),round(irr(fl)*1000)/10))
L['Les quatre leviers ensemble']=(comb,len(props))
for k,v in L.items(): print(k,v)
json.dump({k:v for k,v in L.items()},open('levers_dist.json','w'))
