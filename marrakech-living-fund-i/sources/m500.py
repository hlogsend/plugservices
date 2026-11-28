import json
src=open('search.py').read(); exec(src[:src.index("RES=[]")])
src2=open('search2.py').read(); exec(src2[src2.index("SMALL={"):src2.index("BIG={")])
GP=SMALL['Grande Prairie — 6 logements MLI']
ADMIN={12:(5200,9500),25:(8000,15000),50:(12000,20000),100:(45000,90000)}
def run500(N,sc,months=300,C=500,buffer=None):
    P=GP; s0=SC[sc]; s=dict(s0,app=[a+P['adj'] for a in s0['app']])
    rate=s['rate_mli']; i=mr(rate); prem=0.04; dp=0.15
    ann,setup=ADMIN[N]; buffer=buffer or 25000*max(1,N/25)
    cash=0;hpi=1;ri=1;props=[];rows=[];dist=[0]*(months+1);intr=0
    for m in range(1,months+1):
        y=(m-1)//12; hpi*=(1+s['app'][y])**(1/12); ri*=(1+(s['rg'] if y<5 else s['rg_l']))**(1/12)
        it=max(cash,0)*s['ci']/12; intr+=it if m<=60 else 0
        cash+=it-(ann*ri/12+(setup if m==1 else 0))+(N*C if m<=60 else 0)
        pcf=0
        for p in props:
            pay=0
            if p['bal']>0: p['bal']=max(0,p['bal']-(p['pmt']-p['bal']*i)); pay=p['pmt'] if p['bal']>0 else 0
            fixed=(p['price']*P['tax']/12+P['ins']+P['util'])*ri/p['ri0']
            if m>p['m']+2: g=P['rent']*ri; n=g*(1-s['vac'])-fixed-g*VAR
            else: n=-fixed
            pcf+=n-pay
        cash+=pcf
        res=lambda q: 6*(q['pmt']+q['price']*P['tax']/12+P['ins'])
        if m<=60:
            pr=P['price']*hpi; need=pr*dp+P['closing']+P['reno']*(1+s['over']); loan=pr*(1-dp)*(1+prem); pp=pmt(loan,rate,45)
            newp=dict(m=m,ri0=ri,price=pr,bal=loan,pmt=pp,cost=pr+P['closing']+P['reno']*(1+s['over']))
            if m>=4 and (not props or m-props[-1]['m']>=2) and cash-need>=sum(res(q) for q in props)+res(newp):
                cash-=need; props.append(newp)
        if m>60 and m%3==0:
            sur=cash-sum(res(q) for q in props if q['bal']>0)-buffer
            if sur>0: cash-=sur; dist[m]+=sur
        val=sum(P['arv']*hpi if m>q['m']+2 else q['price'] for q in props); debt=sum(q['bal'] for q in props)
        rows.append(dict(cash=cash,val=val,debt=debt))
    out=dict(n=len(props),months=[q['m'] for q in props],interest=intr,res={})
    for Y in (5,10,15,20,25):
        r=rows[Y*12-1]; net=r['val']*(1-SELL); basis=sum(q['cost'] for q in props); tax=max(0,net-basis)*CGT
        per=(r['cash']+net-r['debt']-tax)/N
        fl=[0]*(Y*12+1)
        for m in range(1,min(60,Y*12)+1): fl[m]-=C
        for m in range(1,Y*12+1): fl[m]+=dist[m]/N
        fl[Y*12]+=per; cum=sum(dist[1:Y*12+1])/N
        out['res'][Y]=dict(per=per,cum=cum,total=per+cum,irr=irr(fl))
    r=rows[59]; out['nosale5']=(r['cash']+r['val']-r['debt'])/N
    out['q']={Y:sum(dist[(Y-1)*12+1:Y*12+1])/N/12 for Y in (6,10,15,20,25)}  # monthly avg per member
    return out
O={}
for N in (12,25,50,100):
    for sc in ('Prudent','Base'):
        o=run500(N,sc); O[f'{N}_{sc}']=o
        print(N,sc,'imm',o['n'],o['months'],'int %.0f'%o['interest'],'nosale5 %.0f'%o['nosale5'],
          ' | '.join(f"{Y}:{v['total']:.0f} ({v['irr']*100:.1f}%)" for Y,v in o['res'].items()),'mensuel',{k:round(v) for k,v in o['q'].items()})
json.dump(O,open('m500_out.json','w'))
