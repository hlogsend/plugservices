import json
exec(open('tiers.py').read().split('out={}')[0])
SC={'Prudent':dict(rate=0.055,app=[-0.03,0.0,0.01,0.01,0.01],rg=0.0,vac=0.07,ci=0.02),
    'Base':dict(rate=0.0475,app=[0.0,0.02,0.02,0.02,0.02],rg=0.02,vac=0.05,ci=0.025),
    'Optimiste':dict(rate=0.0425,app=[0.02,0.04,0.04,0.04,0.04],rg=0.03,vac=0.03,ci=0.03)}
FUND=[750,1500,1500,1500,1500]; MEM=12
def dp_for_dscr(price,t,target=1.10,rate=0.0475):
    lo,hi=0.2,1.0
    for _ in range(50):
        m=(lo+hi)/2
        if econ(price,t,dp=m,rate=rate)['dscr']>=target: hi=m
        else: lo=m
    return max(0.2,round(hi+0.005,2))
def sim(price,t,dp,sc,rm=2,resm=6,gap=10,minm=12,maxh=8):
    s=SC[sc]; i=mr(s['rate']); cash=0;hpi=1;ri=1;props=[];rows=[];buys=[]
    for m in range(1,61):
        y=(m-1)//12; hpi*=(1+s['app'][y])**(1/12); ri*=(1+s['rg'])**(1/12)
        infl=MEM*FUND[y]; cash+=max(cash,0)*s['ci']/12-(5200/12+(9500 if m==1 else 0))+infl
        pcf=0
        for p in props:
            p['bal']-=p['pmt']-p['bal']*i
            fixed=p['price']*TAX/12+t['ins']+t['fee']+t['util']
            if m>p['m']+rm:
                g=t['rent']*ri; n=g*(1-s['vac'])-fixed-g*(0.08+t['maint']+t['capex'])
            else: n=-fixed
            pcf+=n-p['pmt']
        cash+=pcf
        pr=price*hpi; need=pr*dp+6300+t['reno']; loan=pr*(1-dp); pp=pmt(loan,s['rate'])
        res=lambda q: resm*(q['pmt']+q['price']*TAX/12+t['ins']+t['fee'])
        newp=dict(m=m,price=pr,bal=loan,pmt=pp)
        if m>=minm and len(props)<maxh and (not props or m-props[-1]['m']>=gap) and cash-need>=sum(res(q) for q in props)+res(newp):
            cash-=need; props.append(newp); buys.append(m)
        val=sum(t['arv']*hpi if m>q['m']+rm else q['price'] for q in props); debt=sum(q['bal'] for q in props)
        contrib=sum(MEM*FUND[(k-1)//12] for k in range(1,m+1))
        rows.append(dict(m=m,cash=cash,pcf=pcf,val=val,debt=debt,nav=cash+val-debt,contrib=contrib,n=len(props)))
    return buys,rows
R={}
for price,t in T.items():
    dpp=dp_for_dscr(price,t)
    R[price]={'lab':t['lab'],'dp_pos':dpp,'house20':econ(price,t),'housePos':econ(price,t,dp=dpp)}
    for var,dp in (('20',0.20),('pos',dpp)):
        for sc in SC:
            b,r=sim(price,t,dp,sc); e=r[-1]
            y5=r[48:]; cf5=sum(x['pcf'] for x in y5)
            gain=e['nav']-e['contrib']
            R[price][f'{var}_{sc}']=dict(buys=b,nav=e['nav'],contrib=e['contrib'],val=e['val'],debt=e['debt'],cf5=cf5,cf_m_member_y5=cf5/12/MEM,gain=gain,gain_m_member=gain/60/MEM,mult=e['nav']/e['contrib'],cf_month_min=min(x['pcf'] for x in r if x['n']>0) if b else 0,
              nav_y=[r[k*12-1]['nav'] for k in range(1,6)],cf_y=[sum(x['pcf'] for x in r[(k-1)*12:k*12]) for k in range(1,6)],n_y=[r[k*12-1]['n'] for k in range(1,6)],contrib_y=[r[k*12-1]['contrib'] for k in range(1,6)],val_y=[r[k*12-1]['val'] for k in range(1,6)],debt_y=[r[k*12-1]['debt'] for k in range(1,6)])
    h=R[price]
    print(f"\n{price} {t['lab']} | DP positif {dpp*100:.0f}% CF/maison {h['housePos']['cf']:.0f} (20%: {h['house20']['cf']:.0f}) capital/maison pos {h['housePos']['cap']:.0f}")
    for var in ('20','pos'):
        for sc in SC:
            x=h[f'{var}_{sc}']
            print(f"  {var:3s} {sc:9s} achats {x['buys']} NAV {x['nav']:9.0f} gain {x['gain']:8.0f} gain/membre/mois {x['gain_m_member']:6.0f} CF an5 {x['cf5']:7.0f} CF/membre/mois an5 {x['cf_m_member_y5']:5.0f} x{x['mult']:.2f} minCFmois {x['cf_month_min']:6.0f}")
json.dump(R,open('tiers_out.json','w'))
