import json, itertools
def mr(r): return (1+r/2)**(1/6)-1
def pmt(P,r,y): i=mr(r); n=y*12; return P*i/(1-(1+i)**-n)
SC={'Prudent':dict(rate=0.055,rate_mli=0.0475,app=[-0.03,0.0,0.01,0.01,0.01]+[0.01]*20,rg=0.0,rg_l=0.015,vac=0.07,ci=0.02,over=0.2),
    'Base':dict(rate=0.0475,rate_mli=0.041,app=[0.0,0.02,0.02,0.02,0.02]+[0.02]*20,rg=0.02,rg_l=0.02,vac=0.05,ci=0.025,over=0.0),
    'Optimiste':dict(rate=0.0425,rate_mli=0.0375,app=[0.02,0.04,0.04,0.04,0.04]+[0.03]*20,rg=0.03,rg_l=0.03,vac=0.03,ci=0.03,over=0.0)}
T={ 'Calgary — bungalow + suite':dict(price=550000,rent=3900,tax=0.0066499,ins=180,util=150,reno=5000,arv=570000,closing=6300,mli=False,maxh=4,gap=10,dps=[0.30,0.35,0.40]),
    'Edmonton — bungalow + suite':dict(price=450000,rent=3300,tax=0.0103,ins=170,util=150,reno=5000,arv=465000,closing=6000,mli=False,maxh=5,gap=10,dps=[0.34,0.40]),
    'Saskatoon — bungalow + suite':dict(price=420000,rent=3150,tax=0.012,ins=170,util=150,reno=5000,arv=435000,closing=7500,mli=False,maxh=5,gap=10,dps=[0.35,0.40]),
    'Regina — bungalow + suite':dict(price=350000,rent=2850,tax=0.013,ins=160,util=150,reno=5000,arv=360000,closing=7200,mli=False,maxh=5,gap=10,dps=[0.30,0.35]),
    'Winnipeg — duplex':dict(price=400000,rent=3100,tax=0.012,ins=170,util=150,reno=5000,arv=415000,closing=12000,mli=False,maxh=5,gap=10,dps=[0.32,0.40]),
    'Edmonton — 6 logements MLI':dict(price=565000,rent=6000,tax=0.0103,ins=400,util=600,reno=15000,arv=575000,closing=20000,mli=True,maxh=8,gap=6,dps=[0.05,0.15,0.25])}
FUND=[750,1500,1500,1500,1500]; MEM=12; SELL=0.045; CGT=0.2333; VAR=0.17
def run(P,dp,sc,prepay,months=300,cap=0.15):
    s=SC[sc]; rate=s['rate_mli'] if P['mli'] else s['rate']; i=mr(rate)
    amort={0.05:50,0.15:45,0.25:40}.get(dp,50) if P['mli'] else 25; prem=0.04 if P['mli'] and dp<0.20 else (0.03 if P['mli'] else 0)
    cash=0;hpi=1;ri=1;props=[];rows=[]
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
        if prepay and m>60:
            surplus=cash-sum(res(q) for q in props if q['bal']>0)-25000
            for q in sorted([q for q in props if q['bal']>0],key=lambda q:-q['bal']):
                if surplus<=0: break
                used=q['pre_y'].get(y,0); room=cap*q['orig']-used
                amt=min(surplus,room,q['bal'])
                if amt>0: q['bal']-=amt; q['pre_y'][y]=used+amt; cash-=amt; surplus-=amt
        val=sum(P['arv']*hpi if m>q['m']+2 else q['price'] for q in props); debt=sum(q['bal'] for q in props)
        rows.append(dict(cash=cash,pcf=pcf,val=val,debt=debt))
    return props,rows
def irr(fl):
    lo,hi=-0.99,1.0
    f=lambda r: sum(c/(1+r)**t for t,c in enumerate(fl))
    for _ in range(120):
        mid=(lo+hi)/2
        if f(mid)>0: lo=mid
        else: hi=mid
    return (1+mid)**12-1
def exits(props,rows):
    out={}
    for Y in (5,10,15,20,25):
        r=rows[Y*12-1]; net=r['val']*(1-SELL); basis=sum(q['cost'] for q in props); tax=max(0,net-basis)*CGT
        post=r['cash']+net-r['debt']-tax; per=post/MEM
        fl=[0]*(Y*12+1)
        for m in range(1,min(60,Y*12)+1): fl[m]-=1500
        fl[7]+=9000; fl[Y*12]+=per
        out[Y]=dict(per=per,irr=irr(fl),mult=per/81000,debt=r['debt'],cash=r['cash'],val=r['val'],cfy=sum(x['pcf'] for x in rows[(Y-1)*12:Y*12]))
    return out
RES=[]
for name,P in T.items():
    for dp in P['dps']:
        for pre in (False,True):
            e={}; nb=0
            for sc in SC:
                props,rows=run(P,dp,sc,pre); e[sc]=exits(props,rows); nb=len(props)
            RES.append(dict(name=name,dp=dp,prepay=pre,units=nb*(6 if P['mli'] else 2),houses=nb,e=e))
json.dump(RES,open('search_out.json','w'),default=float)
print(len(RES),'options testées x 3 scénarios x 5 horizons')
for Y in (5,10,15,20,25):
    win=[r for r in RES if all(r['e'][sc][Y]['irr']>0 for sc in SC)]
    win.sort(key=lambda r:-r['e']['Base'][Y]['irr'])
    print(f"\n== Vente après {Y} ans : {len(win)} options gagnantes sur {len(RES)}")
    for r in win[:6]:
        b=r['e']['Base'][Y]; p=r['e']['Prudent'][Y]
        print(f"  {r['name']:30s} MF {r['dp']*100:3.0f}% {'remb.' if r['prepay'] else '     '} TRI base {b['irr']*100:5.1f}% prudent {p['irr']*100:5.1f}% part {b['per']:8.0f} dette {b['debt']/1e6:4.2f}M")
