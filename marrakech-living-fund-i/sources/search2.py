import json
exec(open('search.py').read().split("RES=[]")[0])
# small-city appreciation discount (points per year vs big-city path)
def run2(P,dp,sc,prepay,adj):
    s0=SC[sc]; SC[sc]=dict(s0,app=[a+adj for a in s0['app']])
    try: return run(P,dp,sc,prepay)
    finally: SC[sc]=s0
SMALL={
 'Grande Prairie — bungalow + suite':dict(price=400000,rent=3050,tax=0.0100,ins=170,util=150,reno=5000,arv=410000,closing=6000,mli=False,maxh=5,gap=10,dps=[0.31,0.35],adj=-0.005,vac='2,3 %',rent2='1 427 $'),
 'Lethbridge — bungalow + suite':dict(price=460000,rent=3400,tax=0.0105,ins=170,util=150,reno=5000,arv=470000,closing=6000,mli=False,maxh=5,gap=10,dps=[0.32,0.36],adj=-0.005,vac='4,3 %',rent2='1 593 $'),
 'Red Deer — bungalow + suite':dict(price=420000,rent=3100,tax=0.0105,ins=170,util=150,reno=5000,arv=430000,closing=6000,mli=False,maxh=5,gap=10,dps=[0.33,0.37],adj=-0.005,vac='3,2 %',rent2='1 418 $'),
 'Medicine Hat — bungalow + suite':dict(price=400000,rent=2700,tax=0.0095,ins=165,util=150,reno=5000,arv=410000,closing=6000,mli=False,maxh=5,gap=10,dps=[0.38,0.42],adj=-0.005,vac='3,2 %',rent2='1 217 $'),
 'Camrose — bungalow + suite':dict(price=380000,rent=2850,tax=0.0105,ins=165,util=150,reno=5000,arv=390000,closing=6000,mli=False,maxh=5,gap=10,dps=[0.33,0.37],adj=-0.005,vac='1,6 %',rent2='1 346 $'),
 'Grande Prairie — 6 logements MLI':dict(price=720000,rent=7500,tax=0.0100,ins=450,util=650,reno=15000,arv=735000,closing=20000,mli=True,maxh=8,gap=6,dps=[0.05,0.10,0.15],adj=-0.005,vac='2,3 %',rent2='1 427 $'),
}
BIG={'Calgary — bungalow + suite':T['Calgary — bungalow + suite'],'Edmonton — bungalow + suite':T['Edmonton — bungalow + suite'],'Edmonton — 6 logements MLI':T['Edmonton — 6 logements MLI']}
RES=[]
for name,P in list(BIG.items())+list(SMALL.items()):
    adj=P.get('adj',0)
    for dp in P['dps']:
        e={};nb=0
        for sc in SC:
            props,rows=run2(P,dp,sc,True,adj); e[sc]=exits(props,rows); nb=len(props)
            # house-level monthly CF in base after rent-up
        RES.append(dict(name=name,dp=dp,units=nb*(6 if P['mli'] else 2),houses=nb,e=e))
for Y in (10,15,20,25):
    print('== vente',Y)
    for r in sorted(RES,key=lambda r:-r['e']['Prudent'][Y]['irr'])[:12]:
        p,b,o=(r['e'][s][Y]['irr']*100 for s in ('Prudent','Base','Optimiste'))
        print(f"  {r['name'][:34]:34s} {r['dp']*100:3.0f}% biens {r['houses']} log {r['units']:2d} TRI {p:5.1f}/{b:5.1f}/{o:5.1f} part {r['e']['Base'][Y]['per']:8.0f}")
json.dump(RES,open('search2_out.json','w'),default=float)
