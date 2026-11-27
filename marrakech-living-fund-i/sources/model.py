import json
TAX=0.0066499
def mrate(r): return (1+r/2)**(1/6)-1
def pmt(P,r,yrs=25):
    i=mrate(r); n=yrs*12; return P*i/(1-(1+i)**-n)
SC={
 'Prudent':   dict(rate=0.055, app=[-0.03,0.0,0.01,0.01,0.01], rg=0.00, vac=0.07, reno_over=0.20, cash_int=0.020),
 'Base':      dict(rate=0.0475,app=[0.0,0.02,0.02,0.02,0.02],  rg=0.02, vac=0.05, reno_over=0.0,  cash_int=0.025),
 'Optimiste': dict(rate=0.0425,app=[0.02,0.04,0.04,0.04,0.04], rg=0.03, vac=0.03, reno_over=0.0,  cash_int=0.030),
}
BASEPROP=dict(price=585000,reno=65000,arv=670000,rent=4100,ins=190,util=150,var=0.17,reno_months=3,closing=6300,dp=0.20,reserve_m=6)
SETUP=9500; ADMIN=5200/12; FUND_IN=9000
def run(scn, contrib_months=60, buy_rule=True, fixed_buys=None):
    s=SC[scn]; cash=0; props=[]; rows=[]; hpi=1.0; rentidx=1.0
    for m in range(1,61):
        y=(m-1)//12
        hpi*= (1+s['app'][y])**(1/12); rentidx*=(1+s['rg'])**(1/12)
        inflow = FUND_IN if m<=contrib_months else 0
        interest = cash*s['cash_int']/12 if cash>0 else 0
        admin = ADMIN + (SETUP if m==1 else 0)
        pcf=0; noi_t=0; debt_t=0
        for p in props:
            i=mrate(s['rate'])
            intm=p['bal']*i; prin=p['pmt']-intm; p['bal']-=prin
            if m> p['m']+p['rm']:
                g=p['rent']*rentidx; noi=g*(1-s['vac'])-(p['taxv']/12+p['ins']+p['util']+g*p['var'])
            else:
                noi=-(p['taxv']/12+p['ins']+p['util'])   # carrying costs during reno
            pcf+=noi-p['pmt']; noi_t+=noi; debt_t+=p['pmt']
        cash += inflow+interest-admin+pcf
        # acquisition trigger
        price=BASEPROP['price']*hpi
        need=price*BASEPROP['dp']+BASEPROP['closing']+BASEPROP['reno']*(1+s['reno_over'])
        loan=price*(1-BASEPROP['dp']); p_pmt=pmt(loan,s['rate'])
        reserve=BASEPROP['reserve_m']*(p_pmt+price*TAX/12+BASEPROP['ins'])
        portfolio_ok = all(m>pp['m']+pp['rm']+6 for pp in props)
        do = (fixed_buys and m in fixed_buys) or (buy_rule and not fixed_buys and m>=12 and cash>=need+reserve*(len(props)+1) and portfolio_ok)
        if do:
            cash-=need
            props.append(dict(m=m,rm=BASEPROP['reno_months'],price=price,bal=loan,pmt=p_pmt,rent=BASEPROP['rent']/rentidx*rentidx, taxv=price*TAX,ins=BASEPROP['ins'],util=BASEPROP['util'],var=BASEPROP['var'],arv=BASEPROP['arv']))
            props[-1]['rent']=BASEPROP['rent']
        val=sum(p['arv']*hpi if m>p['m']+p['rm'] else p['price'] for p in props)
        debt=sum(p['bal'] for p in props)
        rows.append(dict(m=m,cash=cash,inflow=inflow,pcf=pcf,noi=noi_t,debt_s=debt_t,n=len(props),val=val,debt=debt,nav=cash+val-debt,contrib=min(m,contrib_months)*FUND_IN))
    return rows
out={}
for sc in SC:
    r=run(sc); out[sc]=r
    buys=[x['m'] for i,x in enumerate(r) if i==0 and x['n']>0 or i>0 and x['n']>r[i-1]['n']]
    print(sc,'achats aux mois',buys)
    for y in range(1,6):
        a=r[y*12-1]; yr=r[(y-1)*12:y*12]
        print(f" An{y}: props {a['n']} unités {a['n']*2} contrib {a['contrib']:8.0f} cash {a['cash']:8.0f} valeur {a['val']:9.0f} dette {a['debt']:9.0f} VNA {a['nav']:9.0f} NOI {sum(x['noi'] for x in yr):7.0f} CFprop {sum(x['pcf'] for x in yr):7.0f}")
json.dump(out,open('model_out.json','w'))
# option 1: stop at 12 months, buy condo month 13
