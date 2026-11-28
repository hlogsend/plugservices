import json
def mr(r): return (1+r/2)**(1/6)-1
def pmt(P,r,y=25): i=mr(r); n=y*12; return P*i/(1-(1+i)**-n)
C={ # price, rent_up, rent_suite, tax, closing, ins, util, reno(halved), arv, note
 'Calgary (AB)':   dict(price=550000,up=2350,su=1550,tax=0.0066499,closing=6300, ins=180,util=150,reno=5000,arv=570000,rc='Aucun contrôle des loyers'),
 'Edmonton (AB)':  dict(price=450000,up=1950,su=1350,tax=0.0103,   closing=6000, ins=170,util=150,reno=5000,arv=465000,rc='Aucun contrôle des loyers'),
 'Saskatoon (SK)': dict(price=420000,up=1850,su=1300,tax=0.0120,   closing=7500, ins=170,util=150,reno=5000,arv=435000,rc='Aucun contrôle des loyers'),
 'Regina (SK)':    dict(price=350000,up=1650,su=1200,tax=0.0130,   closing=7200, ins=160,util=150,reno=5000,arv=360000,rc='Aucun contrôle des loyers'),
 'Winnipeg (MB)':  dict(price=400000,up=1750,su=1350,tax=0.0120,   closing=12000,ins=170,util=150,reno=5000,arv=415000,rc='Loyers encadrés : 1,8 % en 2026'),
}
def econ(c,rate=0.0475,dp=0.2,vac=0.05):
    g=c['up']+c['su']; opex=g*vac+c['price']*c['tax']/12+c['ins']+c['util']+g*0.17
    noi=g-opex; loan=c['price']*(1-dp); p=pmt(loan,rate); cf=noi-p
    i=mr(rate); b=loan
    for _ in range(12): b-=p-b*i
    cap=c['price']*dp+c['closing']+c['reno']+6*(p+c['price']*c['tax']/12+c['ins'])
    return dict(g=g,noi=noi,pmt=p,cf=cf,dscr=noi/p,cap=cap,caprate=noi*12/c['price'],gy=g*12/c['price'],prin=loan-b)
def dp_for(c,target=1.10,rate=0.0475):
    lo,hi=0.2,1.0
    for _ in range(50):
        m=(lo+hi)/2
        if econ(c,rate,dp=m)['dscr']>=target: hi=m
        else: lo=m
    return max(0.2,round(hi+0.005,2))
SC={'Prudent':dict(rate=0.055,app=[-0.03,0.0,0.01,0.01,0.01],rg=0.0,vac=0.07,ci=0.02,over=0.2),
    'Base':dict(rate=0.0475,app=[0.0,0.02,0.02,0.02,0.02],rg=0.02,vac=0.05,ci=0.025,over=0.0),
    'Optimiste':dict(rate=0.0425,app=[0.02,0.04,0.04,0.04,0.04],rg=0.03,vac=0.03,ci=0.03,over=0.0)}
FUND=[750,1500,1500,1500,1500]; MEM=12
def sim(c,dp,sc,rm=2,resm=6,gap=10,minm=12,maxh=8):
    s=SC[sc]; i=mr(s['rate']); cash=0;hpi=1;ri=1;props=[];rows=[];buys=[]
    rg=min(s['rg'],0.018) if 'MB' in c.get('k','') else s['rg']
    for m in range(1,61):
        y=(m-1)//12; hpi*=(1+s['app'][y])**(1/12); ri*=(1+rg)**(1/12)
        cash+=max(cash,0)*s['ci']/12-(5200/12+(9500 if m==1 else 0))+MEM*FUND[y]
        pcf=0
        for p in props:
            p['bal']-=p['pmt']-p['bal']*i
            fixed=p['price']*c['tax']/12+c['ins']+c['util']
            if m>p['m']+rm: g=(c['up']+c['su'])*ri; n=g*(1-s['vac'])-fixed-g*0.17
            else: n=-fixed
            pcf+=n-p['pmt']
        cash+=pcf
        pr=c['price']*hpi; need=pr*dp+c['closing']+c['reno']*(1+s['over']); loan=pr*(1-dp); pp=pmt(loan,s['rate'])
        res=lambda q: resm*(q['pmt']+q['price']*c['tax']/12+c['ins'])
        newp=dict(m=m,price=pr,bal=loan,pmt=pp)
        if m>=minm and len(props)<maxh and (not props or m-props[-1]['m']>=gap) and cash-need>=sum(res(q) for q in props)+res(newp):
            cash-=need; props.append(newp); buys.append(m)
        val=sum(c['arv']*hpi if m>q['m']+rm else q['price'] for q in props); debt=sum(q['bal'] for q in props)
        contrib=sum(MEM*FUND[(k-1)//12] for k in range(1,m+1))
        rows.append(dict(m=m,cash=cash,pcf=pcf,val=val,debt=debt,nav=cash+val-debt,contrib=contrib,n=len(props)))
    return buys,rows
OUT={}
for k,c in C.items():
    c['k']=k; e20=econ(c); dpp=dp_for(c); ep=econ(c,dp=dpp); epr=econ(c,rate=0.055,dp=dpp,vac=0.07)
    OUT[k]=dict(c=c,e20=e20,dp=dpp,ep=ep,eprud=epr)
    print(f"{k:15s} prix {c['price']:7d} loyer {e20['g']:5.0f} brut {e20['gy']*100:4.1f}% cap {e20['caprate']*100:4.2f}% | CF20 {e20['cf']:5.0f} DSCR {e20['dscr']:.2f} | DP+ {dpp*100:3.0f}% CF {ep['cf']:4.0f} (prudent {epr['cf']:5.0f}) capital {ep['cap']:7.0f}")
    for sc in SC:
        b,r=sim(c,dpp,sc); e=r[-1]; gain=e['nav']-e['contrib']
        cfy=[sum(x['pcf'] for x in r[(y-1)*12:y*12]) for y in range(1,6)]
        OUT[k][sc]=dict(buys=b,nav=e['nav'],val=e['val'],debt=e['debt'],cash=e['cash'],gain=gain,gm=gain/60/MEM,mult=e['nav']/e['contrib'],cfy=cfy,navy=[r[y*12-1]['nav'] for y in range(1,6)],ny=[r[y*12-1]['n'] for y in range(1,6)],contr=[r[y*12-1]['contrib'] for y in range(1,6)])
        print(f"     {sc:9s} achats {b} NAV {e['nav']:9.0f} x{e['nav']/e['contrib']:.2f} gain/membre/mois {gain/60/MEM:5.0f} CF an5 {cfy[-1]:7.0f}")
json.dump(OUT,open('cities_out.json','w'),default=str)
