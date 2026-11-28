exec(open('pptx_helpers.py').read())
SRC_GP='SCHL (marché locatif 2025) ; Ville de Grande Prairie ; ATB (profil économique 2026) ; AREA (juill. 2026) ; annonces d’immeubles à Grande Prairie (nov. 2026)'

# 1 COVER
s=base(num=False); photo(s,'aerial.jpg',0,0,prs.slide_width,prs.slide_height,desc='Quartier résidentiel')
rect(s,0,0,prs.slide_width,prs.slide_height,CH,alpha=55); rect(s,0,0,Inches(7.0),prs.slide_height,CH,alpha=72)
txt(s,Inches(.8),Inches(1.5),Inches(6),Inches(.4),'12 FONDATEURS · 1 500 $ PAR MOIS · 36 LOGEMENTS',size=12,color=GO,bold=True)
txt(s,Inches(.8),Inches(2.0),Inches(6),Inches(2),['MARRAKECH','LIVING FUND I'],size=46,color=WH,font=SERIF)
ln=s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT,Inches(.8),Inches(4.05),Inches(2.3),Inches(4.05)); ln.line.color.rgb=GO; ln.line.width=Pt(2)
txt(s,Inches(.8),Inches(4.25),Inches(6),Inches(1),'Des logements dont une région a besoin. Un patrimoine que nous bâtissons ensemble.',size=18,color=SAND,font=SERIF,italic=True)
txt(s,Inches(.8),Inches(5.6),Inches(6),Inches(.6),'Présentation aux membres fondateurs · Novembre 2026',size=13,color=LG)
txt(s,Inches(.8),Inches(6.7),Inches(6),Inches(.5),'Document de discussion. Ce n’est pas une offre de valeurs mobilières. Aucun rendement n’est garanti.',size=9,color=LG,italic=True)
notes(s,"Le message en une phrase : en mettant 1 500 $ par mois en commun pendant 5 ans, 12 personnes peuvent posséder ensemble 36 logements à Grande Prairie, une ville où l'on manque de logements, et laisser les loyers rembourser les hypothèques.\n\nPhoto illustrative : "+CREDITS.get('aerial.jpg',''))

# 2 THE IDEA
s=base('Notre idée en une minute','L’idée',src='Modèle MLF I, scénario de base ; option retenue : immeubles de 6 logements à Grande Prairie')
txt(s,Inches(.6),Inches(1.75),Inches(12),Inches(1.0),'Chacun verse 1 500 $ par mois pendant 5 ans. Ensemble, nous achetons six petits immeubles de 6 logements à Grande Prairie. Les locataires paient les hypothèques. Après 10 ans, la part de chaque membre vaut environ 2,3 fois ce qu’il a mis.',size=19,font=SERIF,color=CH)
for i,(b,sm) in enumerate([('1 500 $','par mois et par membre, pendant 60 mois'),('36','logements achetés en 5 ans (6 immeubles)'),('≈ 189 000 $','valeur de la part d’un membre après 10 ans (base), pour 81 000 $ versés au fonds'),('≈ 18 ans','pour rembourser toutes les hypothèques avec les loyers')]):
    x=Inches(.6)+i*Inches(3.08)
    rect(s,x,Inches(3.35),Inches(2.9),Inches(2.35),WH,line=LG); rect(s,x,Inches(3.35),Inches(2.9),Inches(.08),GO)
    txt(s,x+Inches(.2),Inches(3.6),Inches(2.55),Inches(.7),b,size=30,font=SERIF,color=FO)
    txt(s,x+Inches(.2),Inches(4.4),Inches(2.55),Inches(1.2),sm,size=12,color=GR)
rect(s,Inches(.6),Inches(5.95),Inches(12.15),Inches(.85),LG)
txt(s,Inches(.85),Inches(6.05),Inches(11.7),Inches(.7),'Scénario prudent : part ≈ 123 500 $ après 10 ans (1,5 fois l’apport). La condition : garder les immeubles au moins 10 ans. Une vente avant ferait perdre de l’argent.',size=12.5,color=CH,anchor=MSO_ANCHOR.MIDDLE)
notes(s,"Les chiffres viennent du modèle financier, scénario de base (taux 4,10 % pour un prêt assuré SCHL, appréciation 1,5 % par an, loyers +2 % par an, dépenses en hausse au même rythme que les loyers).\n\nApport net d'un membre : 90 000 $ versés sur 5 ans, moins 9 000 $ reçus une fois par la tontine la première année, soit 81 000 $. Part après 10 ans si tout est vendu : 189 189 $ (base), 123 523 $ (prudent), 243 886 $ (optimiste), après frais de vente et impôt de la société, avant impôt personnel.")

# 3 THE NEED
s=base('Grande Prairie manque de logements','Pourquoi là',src=SRC_GP)
photo(s,'mature.jpg',Inches(7.6),Inches(1.75),Inches(5.15),Inches(5.05),label='Photo illustrative — n’est pas un immeuble du fonds',desc='Quartier résidentiel')
facts=[('2,3 %','de logements libres (SCHL) ; moins de 2 % selon la Ville. Sous 3 %, un marché est considéré comme serré.'),('300 000','personnes du nord-ouest de l’Alberta et de la C.-B. viennent y travailler, se soigner et acheter.'),('+1,6 % par an','de croissance de la population prévue jusqu’en 2051, plus vite que Calgary ou Edmonton.'),('≈ 120 000 $','le prix d’un logement dans un immeuble locatif, contre plus de 275 000 $ à Calgary.')]
for i,(b,sm) in enumerate(facts):
    y=Inches(1.8)+i*Inches(1.2)
    txt(s,Inches(.6),y,Inches(2.4),Inches(.6),b,size=24,font=SERIF,color=FO)
    txt(s,Inches(3.05),y+Inches(.05),Inches(4.3),Inches(1.05),sm,size=13,color=CH)
txt(s,Inches(.6),Inches(6.6),Inches(6.8),Inches(.4),'Dans les petites villes autour, plus de 20 municipalités n’avaient aucun logement libre (sondage provincial 2023).',size=11,color=GR,italic=True)
notes(s,"Pourquoi Grande Prairie plutôt qu'un village : les villages manquent aussi de logements, mais un immeuble y est difficile à revendre et à financer, et un seul employeur peut faire varier toute la demande. Grande Prairie (70 385 habitants en 2024) est la plaque tournante du nord-ouest : hôpital régional, collège, commerces, énergie, foresterie et transport.\n\nDonnées : SCHL, vacance 2,3 % ; Ville de Grande Prairie, vacance sous 2 % ; ATB, croissance prévue 1,6 % par an 2025–2051 et bassin de plus de 300 000 personnes ; 366 mises en chantier en 2025 (+88,7 %) ; prix moyen d'une maison détachée 428 506 $ (AREA, juill. 2026) ; immeubles en vente : 7 logements à 925 000 $ (cap rate 8,43 %), 30 logements à 3,6 M$, 23 logements à 2,3 M$ à Wembley.\n\nÀ surveiller : la migration vers l'Alberta a baissé de 70 % au début de 2026 ; la région hors de la ville perd des habitants ; l'économie dépend en partie de l'énergie.")

# 4 THE PLAN
s=base('Le plan en trois étapes','Comment',src='Modèle MLF I, scénario de base')
steps=[('Année 1','La tontine','Chacun verse 1 500 $. Chaque mois, un membre reçoit 9 000 $. Le fonds garde 9 000 $ par mois.'),('Années 2 à 5','Les achats','Les 18 000 $ par mois vont au fonds. Un immeuble de 6 logements tous les 8 à 10 mois : 6 immeubles en tout.'),('Années 6 à 18','Les loyers travaillent','Plus de versements des membres. Les loyers nets remboursent les hypothèques plus vite.'),('Après l’an 18','Les revenus','Sans dette, les loyers nets peuvent être versés aux membres, ou les immeubles vendus.')]
for i,(when,t,b) in enumerate(steps):
    x=Inches(.6)+i*Inches(3.08)
    sh=rect(s,x,Inches(1.8),Inches(2.95),Inches(.7),FO if i<3 else GO,shape=MSO_SHAPE.CHEVRON if i else MSO_SHAPE.PENTAGON)
    tf=sh.text_frame; tf.text=when; p=tf.paragraphs[0]; p.alignment=PP_ALIGN.CENTER; r=p.runs[0]; r.font.size=Pt(14); r.font.bold=True; r.font.color.rgb=WH; r.font.name=SANS
    txt(s,x+Inches(.1),Inches(2.8),Inches(2.8),Inches(.5),t,size=19,font=SERIF,color=FO)
    txt(s,x+Inches(.1),Inches(3.4),Inches(2.8),Inches(2.0),b,size=13.5,color=CH)
rect(s,Inches(.6),Inches(5.7),Inches(12.15),Inches(1.1),LG)
txt(s,Inches(.85),Inches(5.8),Inches(11.7),Inches(.9),'Achats prévus aux mois 16, 26, 34, 42, 49 et 56. Chaque achat n’a lieu que si le fonds garde six mois de paiements en réserve pour chaque immeuble.',size=13,color=CH,anchor=MSO_ANCHOR.MIDDLE)
notes(s,"Étape 1 : tontine (Ndjangui) de 12 mois, comme prévu par les fondateurs ; 108 000 $ de capital à la fin de l'année. Étape 2 : à partir du mois 13, toute la contribution va au fonds (18 000 $ par mois). Étape 3 : à partir de l'an 6, les surplus remboursent les hypothèques par anticipation (au plus 15 % du prêt par an), en gardant la réserve. Étape 4 : dette remboursée vers l'an 18 (base) ou 22 (prudent).")

# 5 ONE BUILDING
s=base('Un immeuble type : ce qui entre et ce qui sort chaque mois','Un immeuble',src='Modèle MLF I, onglet « Option_retenue » ; prix et loyers estimés à partir des annonces et de la SCHL')
cats=['+ Loyers (6 × 1 250 $)','− Logements vides (5 %)','− Taxes foncières','− Assurance','− Chauffage et services','− Gestion, entretien, réserve','= Revenu net','− Hypothèque','= Surplus du mois']
vals=[7500,375,600,450,650,1275,4150,2570,1580]
cd=CategoryChartData(); cd.categories=cats; cd.add_series('$ / mois',vals)
gf=s.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED,Inches(.5),Inches(1.7),Inches(7.4),Inches(5.15),cd); ch=gf.chart; style_chart(ch,legend=False,size=12)
pl=ch.plots[0]; pl.gap_width=35; pl.has_data_labels=True; pl.data_labels.number_format='#,##0" $"'; pl.data_labels.number_format_is_linked=False; pl.data_labels.font.size=Pt(11)
from pptx.enum.chart import XL_TICK_LABEL_POSITION
ch.category_axis.reverse_order=True; ch.category_axis.tick_label_position=XL_TICK_LABEL_POSITION.LOW; ch.value_axis.visible=False; ch.value_axis.has_major_gridlines=False
ser=pl.series[0]; ser.invert_if_negative=False
for idx in range(len(vals)):
    pt=ser.points[idx]; pt.format.fill.solid(); pt.format.fill.fore_color.rgb= FO if idx in (0,6,8) else SAND
for i,(b,sm) in enumerate([('720 000 $','prix (120 000 $ par logement)'),('164 700 $','capital du fonds par immeuble, réserve comprise'),('+1 580 $','de surplus par mois, dès la première année'),('−27 %','les loyers peuvent baisser de 27 % avant que l’immeuble perde de l’argent')]):
    y=Inches(1.75)+i*Inches(1.28)
    txt(s,Inches(8.3),y,Inches(4.4),Inches(.6),b,size=26,font=SERIF,color=FO)
    txt(s,Inches(8.3),y+Inches(.6),Inches(4.4),Inches(.6),sm,size=12,color=GR)
notes(s,"Hypothèses par immeuble : prix 720 000 $ ; loyers moyens de 1 250 $ (Grande Prairie : 2 ch. ≈ 1 427 $, 1 ch. ≈ 900–1 050 $) ; vacance 5 % ; taxes ≈ 1,0 % de la valeur ; assurance 450 $ ; services payés par le propriétaire 650 $ ; gestion, entretien et réserve de gros travaux 17 % des loyers.\n\nFinancement SCHL MLI Select : prêt de 85 % du prix plus une prime de ≈ 4 %, soit ≈ 636 500 $, amorti sur 45 ans à ≈ 4,10 % : 2 570 $ par mois. Capital du fonds : 15 % de mise de fonds (108 000 $) + frais d'achat (≈ 20 000 $) + remise en état (15 000 $) + réserve de 6 mois.\n\nLe ratio de couverture (revenu net ÷ hypothèque) est de 1,61 ; la SCHL exige au moins 1,10. Les loyers devraient baisser de 27 % pour que le surplus tombe à zéro.")

# 6 FINANCING
s=base('Comment la SCHL rend l’achat possible avec 15 % de mise de fonds','Le financement',src='Guides MLI Select 2026 (courtiers), à confirmer auprès d’un prêteur agréé SCHL')
rows=[['Ce que la SCHL offre','Ce que la SCHL demande'],['Prêt jusqu’à 85 % du prix (95 % possible)','Au moins 5 logements dans l’immeuble'],['Amortissement jusqu’à 45 ou 50 ans : paiements bas','Des points : par exemple, quelques logements loués à un loyer abordable pendant 10 ans'],['Taux plus bas, car le prêt est assuré','Un revenu net d’au moins 1,10 fois l’hypothèque (nous : 1,61)'],['Le même programme partout au Canada','Une valeur nette des emprunteurs d’au moins 25 % du prêt (≈ 159 000 $ par immeuble)']]
table(s,Inches(.6),Inches(1.75),Inches(12.15),rows,[6.075,6.075],rowh=.62,size=13)
rect(s,Inches(.6),Inches(5.1),Inches(12.15),Inches(1.75),FO)
txt(s,Inches(.85),Inches(5.2),Inches(11.7),Inches(1.6),[('Pourquoi 15 % et pas 5 %',{'bold':True,'color':GO,'size':13}),('Avec 5 %, on pourrait acheter 8 immeubles, mais la dette dépasserait 5 M$ et une baisse de marché ferait très mal. Avec 15 %, la dette reste sous 4 M$, chaque immeuble rapporte davantage et la demande de valeur nette aux membres est plus faible.',{'size':12.5,'color':WH})],spacing=3)
notes(s,"Pour 1 à 4 logements, la SCHL exige au moins 20 % de mise de fonds pour un investisseur. Le programme MLI Select est réservé aux immeubles de 5 logements et plus ; c'est pourquoi le plan vise des immeubles de 6 logements.\n\nLa valeur nette exigée (≈ 159 000 $ par immeuble, ≈ 955 000 $ pour 6) se calcule sur l'ensemble des emprunteurs et des garants : il faut faire le tour de la valeur nette des 12 membres avant l'assemblée. Les prêteurs demandent aussi de l'expérience de gestion : le fonds signera avec une firme de gestion locale reconnue.")

# 7 MEMBER
s=base('Ce que chaque membre met, et ce qu’il possède','Votre part',src='Modèle MLF I, onglet « Option_retenue » ; après frais de vente et impôt de la société, avant impôt personnel')
rows=[['Si tout est vendu après…','5 ans','10 ans','15 ans','20 ans','25 ans'],['Votre apport net au fonds','81 000 $','81 000 $','81 000 $','81 000 $','81 000 $'],['Valeur de votre part — scénario de base','71 200 $','189 200 $','342 800 $','544 600 $','794 100 $'],['Valeur de votre part — scénario prudent','53 500 $','123 500 $','219 400 $','349 900 $','516 900 $'],['Rendement annuel (TRI) — base','−5,7 %','12,2 %','12,4 %','11,6 %','10,8 %'],['Rendement annuel (TRI) — prudent','−18,3 %','6,0 %','8,4 %','8,8 %','8,7 %']]
table(s,Inches(.6),Inches(1.75),Inches(12.15),rows,[4.4,1.55,1.55,1.55,1.55,1.55],rowh=.5,size=13,hl_rows=(2,),first_bold=True)
rect(s,Inches(.6),Inches(5.0),Inches(12.15),Inches(1.85),LG)
txt(s,Inches(.85),Inches(5.1),Inches(11.7),Inches(1.7),[('En clair',{'bold':True,'color':FO,'size':13}),('Vous versez 1 500 $ par mois pendant 5 ans. La première année, vous recevez une fois 9 000 $. Ensuite, vous ne versez plus rien. Si on vend après 10 ans, votre part vaut environ 189 000 $ (123 500 $ si les conditions sont mauvaises). Si on vend avant 5 ans, vous perdez de l’argent : c’est pourquoi nous gardons les immeubles au moins 10 ans.',{'size':12.5})],spacing=3)
notes(s,"Le rendement annuel (TRI) se calcule sur les vrais flux d'argent d'un membre : −1 500 $ par mois pendant 60 mois, +9 000 $ une fois au mois 7, puis sa part de la vente. Scénario optimiste : part de 243 900 $ après 10 ans (TRI 16,1 %) et de 1 100 900 $ après 25 ans.\n\nAvant 5 ans, la vente perd de l'argent parce que les frais d'achat, les primes SCHL et les frais de vente (4,5 %) n'ont pas encore été couverts par la hausse de valeur et le remboursement des prêts.")

# 8 GROWTH
s=base('Le temps fait grandir votre part','Votre part dans le temps',src='Modèle MLF I, scénarios de base et prudent')
cd=CategoryChartData(); cd.categories=['5 ans','10 ans','15 ans','20 ans','25 ans']
cd.add_series('Votre apport net',[81000]*5); cd.add_series('Votre part — prudent',[53469,123523,219396,349859,516894]); cd.add_series('Votre part — base',[71207,189189,342752,544629,794108])
gf=s.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED,Inches(.5),Inches(1.7),Inches(8.0),Inches(5.15),cd); ch=gf.chart; style_chart(ch)
for ser,col in zip(ch.plots[0].series,[GR,SAND,FO]): ser.format.fill.solid(); ser.format.fill.fore_color.rgb=col
ch.plots[0].gap_width=55; ch.value_axis.tick_labels.number_format='#,##0" $"'; ch.value_axis.tick_labels.number_format_is_linked=False; ch.value_axis.major_gridlines.format.line.color.rgb=LG
for i,(b,sm) in enumerate([('≈ 1 040 $','de surplus de loyer par membre et par mois dès l’an 6 (base), qui sert à rembourser les prêts'),('An 18','plus aucune hypothèque (an 22 en prudent)'),('≈ 3 100 $','par membre et par mois de loyers nets possibles ensuite (≈ 1 100 $ en prudent)')]):
    y=Inches(1.8)+i*Inches(1.7)
    txt(s,Inches(8.9),y,Inches(3.85),Inches(.6),b,size=26,font=SERIF,color=FO)
    txt(s,Inches(8.9),y+Inches(.62),Inches(3.85),Inches(1.0),sm,size=12,color=GR)
notes(s,"Les surplus de loyer ne sont pas versés tant que les hypothèques ne sont pas remboursées : chaque dollar remboursé économise ≈ 4,10 % d'intérêt. Une fois la dette éteinte, les loyers nets estimés atteignent ≈ 449 000 $ par an pour le fonds en scénario de base (≈ 3 100 $ par membre et par mois), avant impôt.")

# 9 PROTECTIONS
s=base('Ce qui protège votre argent','Les protections',src='Politique d’investissement proposée ; convention entre les membres')
items=[('Une réserve','Six mois de paiements, taxes et assurance pour chaque immeuble, toujours en banque.'),('Une marge','Les loyers peuvent baisser de 27 % avant qu’un immeuble perde de l’argent.'),('Un prêt assuré','Taux fixe, paiement bas sur 45 ans, assurance de la SCHL.'),('Une société','Une société albertaine, et une société par immeuble pour isoler les risques.'),('Deux signatures','Aucune dépense de plus de 2 500 $ sans deux signatures. Rapport mensuel à tous.'),('Un gestionnaire','Une firme locale gère les locataires, les loyers et l’entretien.')]
for i,(t,b) in enumerate(items):
    x=Inches(.6)+(i%3)*Inches(4.08); y=Inches(1.8)+(i//3)*Inches(2.5)
    rect(s,x,y,Inches(3.9),Inches(2.3),WH,line=LG); rect(s,x,y,Inches(.08),Inches(2.3),GO)
    txt(s,x+Inches(.3),y+Inches(.25),Inches(3.45),Inches(1.9),[(t,{'bold':True,'size':17,'color':FO,'font':SERIF}),(b,{'size':13})],spacing=6)
notes(s,"Autres règles : aucune vente avant l'an 10 sauf vote des 2/3 ; aucun achat si la réserve n'est pas complète ; assurance responsabilité des administrateurs ; examen annuel des comptes par un CPA ; chaque membre signe un prélèvement automatique et un billet à ordre pour la tontine.")

# 10 RISKS
s=base('Les risques, dits franchement','Les risques',src='Modèle MLF I, scénario prudent ; SCHL ; ATB')
rows=[['Risque','Ce que cela veut dire','Notre réponse'],['Vendre trop tôt','Avant 5 ans, chaque membre perd de l’argent.','Garder les immeubles au moins 10 ans.'],['Économie régionale','Grande Prairie dépend en partie de l’énergie et de la forêt.','Réserve, marge de 27 % sur les loyers, plus tard une 2e ville.'],['Financement','La SCHL et le prêteur doivent accepter le dossier.','Pré-approbation avant chaque offre ; garants identifiés tôt.'],['Valeur nette','≈ 159 000 $ de valeur nette exigée par immeuble.','Faire le tour des 12 bilans avant de commencer.'],['Vieux immeubles','Des travaux peuvent coûter plus que prévu.','Inspection complète ; réserve de gros travaux de 17 % des loyers.'],['Scénario prudent','Taux 4,75 %, logements vides 7 %, prix en baisse la 1re année.','Même dans ce cas : 1,5 fois l’apport après 10 ans.']]
table(s,Inches(.6),Inches(1.7),Inches(12.15),rows,[2.6,4.9,4.65],rowh=.66,size=12.5,first_bold=True)
notes(s,"Nous présentons ces risques parce qu'un document destiné à des investisseurs doit le faire, et parce que cela protège les administrateurs. Les chiffres du scénario prudent sont dans le modèle Excel.")

# 11 DECISIONS
s=base('Ce que nous devons décider ensemble','Les décisions',src='Liste complète : document « Questions à trancher »')
dec=['S’engager à verser 1 500 $ par mois pendant 60 mois','Faire la tontine la 1re année, puis tout verser au fonds','Acheter des immeubles de 6 logements à Grande Prairie, avec 15 % de mise de fonds (SCHL)','Garder les immeubles au moins 10 ans ; utiliser les loyers pour rembourser les prêts','Créer une société albertaine et engager un avocat et un comptable (≈ 9 500 $)']
for i,d in enumerate(dec):
    y=Inches(1.8)+i*Inches(.98)
    c=rect(s,Inches(.6),y,Inches(.7),Inches(.7),GO,shape=MSO_SHAPE.OVAL); tf=c.text_frame; tf.text=str(i+1); p=tf.paragraphs[0]; p.alignment=PP_ALIGN.CENTER; r=p.runs[0]; r.font.size=Pt(20); r.font.bold=True; r.font.color.rgb=WH
    txt(s,Inches(1.6),y+Inches(.12),Inches(11),Inches(.6),d,size=18,color=CH)
notes(s,"Ces cinq décisions suffisent pour lancer le projet. Les autres réponses (rotation, défaut de paiement, gouvernance, sortie) sont dans le document des questions, avec une réponse proposée pour chacune.")

# 12 CLOSE
s=base(num=False); photo(s,'house2.jpg',0,0,prs.slide_width,prs.slide_height,desc='Maison')
rect(s,0,0,prs.slide_width,prs.slide_height,CH,alpha=62)
txt(s,Inches(.9),Inches(1.4),Inches(11),Inches(.4),'PROCHAINES ÉTAPES',size=13,color=GO,bold=True)
txt(s,Inches(.9),Inches(1.9),Inches(11.5),Inches(1.6),['12 personnes. 1 500 $ par mois.','36 logements dont une ville a besoin.'],size=38,color=WH,font=SERIF)
for i,(t,b) in enumerate([('Dans 30 jours','Chaque membre confirme son engagement de 60 mois.'),('Dans 60 jours','La société est créée ; l’avocat confirme les règles ; les comptes sont ouverts.'),('Dans 90 jours','Premier prélèvement. Premier versement de la tontine. Un courtier vérifie la valeur nette du groupe.')]):
    x=Inches(.9)+i*Inches(3.9)
    txt(s,x,Inches(4.3),Inches(3.6),Inches(1.8),[(t,{'size':20,'font':SERIF,'color':GO}),(b,{'size':13.5,'color':WH})],spacing=4)
txt(s,Inches(.9),Inches(6.5),Inches(11.5),Inches(.6),'Sources : SCHL ; Ville de Grande Prairie ; ATB ; AREA ; guides MLI Select 2026 ; annonces immobilières. Photos : Pexels. Estimations de novembre 2026, non garanties.',size=9,color=LG,italic=True)
notes(s,"Photos : "+' | '.join(CREDITS[f] for f in USED if f in CREDITS))
prs.save('Marrakech_Living_Fund_I_Presentation.pptx'); print('slides',len(prs.slides),'missing',MISSING)
