import json,sys
TAX=0.0066499
def mrate(r): return (1+r/2)**(1/6)-1
def pmt(P,r,yrs=25): i=mrate(r); n=yrs*12; return P*i/(1-(1+i)**-n)
SC={'Prudent':dict(rate=0.055,app=[-0.03,0.0,0.01,0.01,0.01],rg=0.0,vac=0.07,over=0.2,ci=0.02),
    'Base':dict(rate=0.0475,app=[0.0,0.02,0.02,0.02,0.02],rg=0.02,vac=0.05,over=0.0,ci=0.025),
    'Optimiste':dict(rate=0.0425,app=[0.02,0.04,0.04,0.04,0.04],rg=0.03,vac=0.03,over=0.0,ci=0.03)}
P=dict(price=585000,reno=65000,arv=670000,rent=4100,ins=190,util=150,var=0.17,rm=3,closing=6300,dp=0.20,resm=6)
SETUP=9500; ADMIN=5200/12
def run(sc,fund_pm,months_fixed=None,minm=12,gap=10,verbose=False):
    s=SC[sc]; cash=0; props=[]; rows=[]; hpi=1; ri=1; buys=[]
    for m in range(1,61):
        y=(m-1)//12; hpi*=(1+s['app'][y])**(1/12); ri*=(1+s['rg'])**(1/12)
        infl=fund_pm[y]*12
        inter=max(cash,0)*s['ci']/12; adm=ADMIN+(SETUP if m==1 else 0); pcf=0;noi_t=0
        i=mrate(s['rate'])
        for p in props:
            p['bal']-=p['pmt']-p['bal']*i
            if m>p['m']+P['rm']:
                g=P['rent']*ri; noi=g*(1-s['vac'])-(p['price']*TAX/12+P['ins']+P['util']+g*P['var'])
            else: noi=-(p['price']*TAX/12+P['ins']+P['util'])
            pcf+=noi-p['pmt']; noi_t+=noi
        cash+=infl+inter-adm+pcf
        price=P['price']*hpi; need=price*P['dp']+P['closing']+P['reno']*(1+s['over'])
        loan=price*(1-P['dp']); pp=pmt(loan,s['rate']); res1=P['resm']*(pp+price*TAX/12+P['ins'])
        resall=sum(P['resm']*(q['pmt']+q['price']*TAX/12+P['ins']) for q in props)+res1
        if months_fixed is not None: do = m in months_fixed
        else: do = m>=minm and cash-need>=resall and (not props or m-props[-1]['m']>=gap) and len(props)<5
        if do:
            cash-=need; props.append(dict(m=m,price=price,bal=loan,pmt=pp)); buys.append(m)
        val=sum(P['arv']*hpi if m>q['m']+P['rm'] else q['price'] for q in props); debt=sum(q['bal'] for q in props)
        rows.append(dict(m=m,cash=cash,n=len(props),val=val,debt=debt,nav=cash+val-debt,noi=noi_t,pcf=pcf,contrib=sum(fund_pm[(k-1)//12]*12 for k in range(1,m+1))))
    return buys,rows
plans={'Original (750 $/membre au fonds, 5 ans)':[750]*5,
 'Plan A — rotation an 1, puis 1 500 $ au fonds':[750,1500,1500,1500,1500],
 'Plan A+ — 1 500 $ au fonds dès le mois 1':[1500]*5}
for name,f in plans.items():
    print('==',name)
    for sc in SC:
        b,r=run(sc,f); a=r[-1]
        print(f"  {sc:9s} achats {b}  An5: props {a['n']} val {a['val']:9.0f} dette {a['debt']:9.0f} cash {a['cash']:8.0f} VN {a['nav']:9.0f} apport {a['contrib']:7.0f} x{a['nav']/a['contrib']:.2f} CFprop an5 {sum(x['pcf'] for x in r[48:]):8.0f}")
print()
OUT={}
for sc in SC:
    b,r=run(sc,[750,1500,1500,1500,1500]); OUT[sc]=dict(buys=b,years=[])
    for y in range(1,6):
        a=r[y*12-1]; yr=r[(y-1)*12:y*12]
        d=dict(n=a['n'],contrib=a['contrib'],cash=a['cash'],val=a['val'],debt=a['debt'],eq=a['val']-a['debt'],nav=a['nav'],noi=sum(x['noi'] for x in yr),pcf=sum(x['pcf'] for x in yr))
        OUT[sc]['years'].append(d)
        print(sc,y,{k:round(v) for k,v in d.items()})
    OUT[sc]['cash_m']=[round(x['cash']) for x in r]
json.dump(OUT,open('planA.json','w'))
