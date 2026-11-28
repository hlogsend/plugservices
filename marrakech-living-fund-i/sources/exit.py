import json
def mr(r): return (1+r/2)**(1/6)-1
def pmt(P,r,y): i=mr(r); n=y*12; return P*i/(1-(1+i)**-n)
SC={'Prudent':dict(rate=0.055,rate_mli=0.0475,app=[-0.03,0.0,0.01,0.01,0.01]+[0.01]*20,rg=0.0,rg_l=0.015,vac=0.07,ci=0.02,over=0.2),
    'Base':dict(rate=0.0475,rate_mli=0.041,app=[0.0,0.02,0.02,0.02,0.02]+[0.02]*20,rg=0.02,rg_l=0.02,vac=0.05,ci=0.025,over=0.0),
    'Optimiste':dict(rate=0.0425,rate_mli=0.0375,app=[0.02,0.04,0.04,0.04,0.04]+[0.03]*20,rg=0.03,rg_l=0.03,vac=0.03,ci=0.03,over=0.0)}
HOUSE=dict(name='Calgary 550 000 $, 30 %',price=550000,rent=3900,tax=0.0066499,ins=180,util=150,var=0.17,reno=5000,arv=570000,closing=6300,dp=0.30,amort=25,prem=0.0,mli=False,resm=6)
MLI=dict(name='Edmonton 6 logements, SCHL MLI Select, 5 %',price=565000,rent=6000,tax=0.0103,ins=400,util=600,var=0.17,reno=15000,arv=575000,closing=20000,dp=0.05,amort=50,prem=0.04,mli=True,resm=6)
FUND=[750,1500,1500,1500,1500]; MEM=12; SELL=0.045; CGTAX=0.2333
def run(P,sc,months=300,maxh=4,gap=10,minm=12):
    if P['mli']: maxh,gap=8,6
    s=SC[sc]; rate=s['rate_mli'] if P['mli'] else s['rate']; i=mr(rate)
    cash=0;hpi=1;ri=1;props=[];rows=[]
    for m in range(1,months+1):
        y=(m-1)//12; hpi*=(1+s['app'][y])**(1/12); ri*=(1+(s['rg'] if y<5 else s['rg_l']))**(1/12)
        infl=MEM*FUND[y] if y<5 else 0
        cash+=max(cash,0)*s['ci']/12-(5200/12+(9500 if m==1 else 0))+infl
        pcf=0
        for p in props:
            if p['bal']>0: p['bal']=max(0,p['bal']-(p['pmt']-p['bal']*i)); pay=p['pmt'] if p['bal']>0 else 0
            else: pay=0
            fixed=p['price']*P['tax']/12+P['ins']+P['util']
            if m>p['m']+2: g=P['rent']*ri; n=g*(1-s['vac'])-fixed-g*P['var']
            else: n=-fixed
            pcf+=n-pay
        cash+=pcf
        if m<=60 and len(props)<maxh:
            pr=P['price']*hpi; need=pr*P['dp']+P['closing']+P['reno']*(1+s['over']); loan=pr*(1-P['dp'])*(1+P['prem']); pp=pmt(loan,rate,P['amort'])
            res=lambda q: P['resm']*(q['pmt']+q['price']*P['tax']/12+P['ins'])
            newp=dict(m=m,price=pr,bal=loan,pmt=pp,cost=pr+P['closing']+P['reno']*(1+s['over']))
            if m>=minm and (not props or m-props[-1]['m']>=gap) and cash-need>=sum(res(q) for q in props)+res(newp):
                cash-=need; props.append(newp)
        val=sum(P['arv']*hpi if m>q['m']+2 else q['price'] for q in props); debt=sum(q['bal'] for q in props)
        rows.append(dict(m=m,cash=cash,pcf=pcf,val=val,debt=debt,props=[dict(q) for q in props]))
    return props,rows
def irr_monthly(flows):
    lo,hi=-0.99,1.0
    f=lambda r: sum(c/(1+r)**t for t,c in enumerate(flows))
    for _ in range(200):
        mid=(lo+hi)/2
        if f(mid)>0: lo=mid
        else: hi=mid
    return (1+mid)**12-1
OUT={}
for P in (HOUSE,MLI):
    OUT[P['name']]={}
    for sc in SC:
        props,rows=run(P,sc); res={}
        for Y in (5,10,15,20,25):
            r=rows[Y*12-1]; gross=r['val']; costs=gross*SELL; net_sale=gross-costs
            basis=sum(q['cost'] for q in props); gain=max(0,net_sale-basis); tax=gain*CGTAX
            pre=r['cash']+net_sale-r['debt']; post=pre-tax
            per_pre=pre/MEM; per_post=post/MEM
            flows=[0]*(Y*12+1)
            for m in range(1,61):
                if m<=Y*12: flows[m]-=1500
            flows[7]+=9000
            flows[Y*12]+=per_post
            irr=irr_monthly(flows)
            paid=1500*min(60,Y*12); netpaid=paid-9000
            res[Y]=dict(units=len(props)*(2 if not P['mli'] else 6),houses=len(props),val=gross,debt=r['debt'],cash=r['cash'],pre=pre,tax=tax,post=post,per=per_post,netpaid=netpaid,mult=per_post/netpaid,irr=irr,gain_m=(per_post-netpaid)/(Y*12),cf_y=sum(x['pcf'] for x in rows[(Y-1)*12:Y*12]))
        OUT[P['name']][sc]=res
        print(P['name'],sc,'achats',[q['m'] for q in props])
        for Y,v in res.items(): print(f"  an {Y:2d}: valeur {v['val']/1e6:5.2f}M dette {v['debt']/1e6:5.2f}M encaisse {v['cash']/1e3:5.0f}k net après impôt {v['post']/1e6:5.2f}M part/membre {v['per']:8.0f} x{v['mult']:.2f} TRI {v['irr']*100:5.1f}% gain/mois {v['gain_m']:5.0f} CF an {v['cf_y']:7.0f}")
    # MLI house-level
e=MLI; loan=e['price']*0.95*1.04; p=pmt(loan,0.041,50); g=e['rent']; noi=g*(1-0.05)-e['price']*e['tax']/12-e['ins']-e['util']-g*e['var']
print('MLI 6plex: loan',round(loan),'pmt',round(p),'NOI',round(noi),'CF',round(noi-p),'DSCR',round(noi/p,2),'cash needed',round(e['price']*0.05+e['closing']+e['reno']+6*(p+e['price']*e['tax']/12+e['ins'])))
for dp,am,r in ((0.15,40,0.041),(0.20,25,0.0475)):
    L=e['price']*(1-dp)*(1.04 if dp<0.2 else 1); pp=pmt(L,r,am); print(' alt dp',dp,'amort',am,'pmt',round(pp),'CF',round(noi-pp),'DSCR',round(noi/pp,2))
json.dump(OUT,open('exit_out.json','w'))
