import json
TAX=0.0066499
def mr(r): return (1+r/2)**(1/6)-1
def pmt(P,r,y=25): i=mr(r); n=y*12; return P*i/(1-(1+i)**-n)
T={ # price, label, rent, other, fee, ins, util, reno, mgmt, maint, capex
 200000:dict(lab='Condo 1–2 ch. (immeuble plus ancien)',rent=1600,fee=480,ins=35,util=0,reno=4000,maint=.03,capex=.02,arv=205000),
 350000:dict(lab='Condo 2 ch. récent ou maison en rangée',rent=2150,fee=380,ins=45,util=0,reno=6000,maint=.04,capex=.03,arv=360000),
 450000:dict(lab='Jumelé (demi-duplex) 3 ch.',rent=2550,fee=0,ins=120,util=0,reno=8000,maint=.05,capex=.04,arv=465000),
 550000:dict(lab='Bungalow avec suite légale existante',rent=3900,fee=0,ins=180,util=150,reno=10000,maint=.05,capex=.04,arv=570000)}
def econ(price,t,rate=0.0475,dp=0.20,mgmt=0.08,vac=0.05):
    g=t['rent']; opex=g*vac+price*TAX/12+t['ins']+t['fee']+t['util']+g*(mgmt+t['maint']+t['capex'])
    noi=g-opex; loan=price*(1-dp); p=pmt(loan,rate); cf=noi-p
    i=mr(rate); b=loan
    for _ in range(12): b-=p-b*i
    cap=price*dp+6300+t['reno']+6*(p+price*TAX/12+t['ins']+t['fee'])
    return dict(noi=noi,pmt=p,cf=cf,dscr=noi/p,cap=cap,prin=loan-b,caprate=noi*12/price)
def dp_breakeven(price,t,**k):
    lo,hi=0.0,1.0
    for _ in range(50):
        m=(lo+hi)/2
        if econ(price,t,dp=m,**k)['cf']>=0: hi=m
        else: lo=m
    return hi
out={}
for price,t in T.items():
    e=econ(price,t); e2=econ(price,t,mgmt=0.0)
    be=dp_breakeven(price,t); be_self=dp_breakeven(price,t,mgmt=0.0)
    out[price]=dict(t=t,e=e,be=be,be_self=be_self)
    print(f"{price} {t['lab'][:28]:28s} CF20 {e['cf']:6.0f} DSCR {e['dscr']:.2f} cap {e['caprate']*100:.2f}% capital {e['cap']:7.0f} | DP pour CF>=0: {be*100:4.0f}% (autogestion {be_self*100:3.0f}%) | prin1 {e['prin']:5.0f}")
