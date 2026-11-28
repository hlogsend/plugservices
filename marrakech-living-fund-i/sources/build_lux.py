import json
import os, json, math
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE, XL_LEGEND_POSITION, XL_TICK_LABEL_POSITION
from pptx.oxml.ns import qn
from PIL import Image
from lxml import etree
IMG='/tmp/claude-0/-home-user-plugservices/468b4af8-a372-5d5a-93ae-a0f1968f25b8/scratchpad/px/'
CREDITS=json.load(open(IMG+'credits.json'))
def C(h): return RGBColor.from_string(h)
BG=C('0B0C0C'); PANEL=C('141618'); PANEL2=C('1C1F22'); TXT=C('F2ECE2'); MUTED=C('A19B90'); GOLD=C('C8A96A'); GOLD2=C('E6D3A8'); LINE=C('35302A'); NEG=C('D9907E'); POS=C('A9CBA9'); BLACK=C('000000'); HL=C('2A251C')
SERIF='Georgia'; SANS='Calibri'
prs=Presentation(); prs.slide_width=Inches(13.333); prs.slide_height=Inches(7.5); BL=prs.slide_layouts[6]
USED=[]; MISSING=[]
def alpha(sh,val):
    sf=sh.fill._xPr.find(qn('a:solidFill'))[0]; a=etree.SubElement(sf,qn('a:alpha')); a.set('val',str(int(val*1000)))
def rect(s,x,y,w,h,fill,line=None,shape=MSO_SHAPE.RECTANGLE,a=None,lw=0.75):
    sh=s.shapes.add_shape(shape,x,y,w,h); sh.fill.solid(); sh.fill.fore_color.rgb=fill
    if line is None: sh.line.fill.background()
    else: sh.line.color.rgb=line; sh.line.width=Pt(lw)
    sh.shadow.inherit=False
    if a is not None: alpha(sh,a)
    return sh
def grad(s,x,y,w,h,stops,angle=0):
    sh=s.shapes.add_shape(MSO_SHAPE.RECTANGLE,x,y,w,h); sh.line.fill.background(); sh.shadow.inherit=False
    spPr=sh.fill._xPr
    for el in list(spPr):
        if el.tag in (qn('a:solidFill'),qn('a:noFill'),qn('a:gradFill')): spPr.remove(el)
    gf=etree.SubElement(spPr,qn('a:gradFill')); gf.set('rotWithShape','1'); gl=etree.SubElement(gf,qn('a:gsLst'))
    for pos,col,al in stops:
        gs=etree.SubElement(gl,qn('a:gs')); gs.set('pos',str(int(pos*1000))); c=etree.SubElement(gs,qn('a:srgbClr')); c.set('val',col)
        a=etree.SubElement(c,qn('a:alpha')); a.set('val',str(int(al*1000)))
    lin=etree.SubElement(gf,qn('a:lin')); lin.set('ang',str(int(angle*60000))); lin.set('scaled','0')
    # move gradFill right after prstGeom
    pg=spPr.find(qn('a:prstGeom')); spPr.remove(gf); pg.addnext(gf)
    return sh
def txt(s,x,y,w,h,text,size=14,color=TXT,bold=False,font=SANS,align=PP_ALIGN.LEFT,anchor=MSO_ANCHOR.TOP,italic=False,spacing=None,ls=None):
    tb=s.shapes.add_textbox(x,y,w,h); tf=tb.text_frame; tf.word_wrap=True; tf.vertical_anchor=anchor
    tf.margin_left=tf.margin_right=Emu(0); tf.margin_top=tf.margin_bottom=Emu(0)
    for i,p in enumerate(text if isinstance(text,list) else [text]):
        para=tf.paragraphs[0] if i==0 else tf.add_paragraph()
        t,kw=(p if isinstance(p,tuple) else (p,{}))
        r=para.add_run(); r.text=t; f=r.font
        f.size=Pt(kw.get('size',size)); f.bold=kw.get('bold',bold); f.color.rgb=kw.get('color',color); f.name=kw.get('font',font); f.italic=kw.get('italic',italic)
        para.alignment=kw.get('align',align)
        if spacing: para.space_after=Pt(spacing)
        if ls: para.line_spacing=ls
    return tb
def photo(s,fn,x,y,w,h,label=None):
    p=IMG+fn
    try: Image.open(p).verify(); ok=True
    except Exception: ok=False
    if not ok:
        rect(s,x,y,w,h,PANEL2); MISSING.append(fn); return
    im=Image.open(p); iw,ih=im.size; tr=w/h; ir=iw/ih
    pic=s.shapes.add_picture(p,x,y,w,h)
    if ir>tr: c=(1-tr/ir)/2; pic.crop_left=c; pic.crop_right=c
    else: c=(1-ir/tr)/2; pic.crop_top=c; pic.crop_bottom=c
    if fn not in USED: USED.append(fn)
    if label: txt(s,x+Inches(.2),y+h-Inches(.35),w-Inches(.4),Inches(.25),label,size=8.5,color=GOLD2,italic=True)
def rule(s,x,y,w,col=GOLD,wt=1.25):
    ln=s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT,x,y,x+w,y); ln.line.color.rgb=col; ln.line.width=Pt(wt)
def base(title=None,kicker=None,src=None,num=True):
    s=prs.slides.add_slide(BL); bg=s.background.fill; bg.solid(); bg.fore_color.rgb=BG
    if title:
        if kicker: txt(s,Inches(.7),Inches(.42),Inches(9),Inches(.3),kicker.upper(),size=10.5,color=GOLD,bold=True)
        txt(s,Inches(.7),Inches(.72),Inches(12),Inches(.8),title,size=30,color=TXT,font=SERIF)
        rule(s,Inches(.7),Inches(1.5),Inches(.9))
    if num:
        n=len(prs.slides)
        rule(s,Inches(.7),Inches(7.0),Inches(11.93),LINE,0.5)
        txt(s,Inches(.7),Inches(7.08),Inches(9.6),Inches(.25),(src+'  ·  ' if src else '')+'Document de discussion — aucun rendement garanti',size=8,color=MUTED)
        txt(s,Inches(10.6),Inches(7.08),Inches(2.03),Inches(.25),f'MARRAKECH LIVING FUND I   {n:02d}',size=8,color=GOLD,align=PP_ALIGN.RIGHT,bold=True)
    return s
def notes(s,t): s.notes_slide.notes_text_frame.text=t
def kpi(s,x,y,w,big,small,bs=30,col=GOLD2):
    txt(s,x,y,w,Inches(.7),big,size=bs,color=col,font=SERIF)
    txt(s,x,y+Inches(.72),w,Inches(.8),small,size=11.5,color=MUTED)
def table(s,x,y,w,rows,colw,rowh=0.42,size=12,hl=(),fb=True,center=False):
    nr,nc=len(rows),len(rows[0]); gt=s.shapes.add_table(nr,nc,x,y,w,Inches(rowh*nr)); t=gt.table
    sid=gt._element.graphic.graphicData.tbl.tblPr.find(qn('a:tableStyleId'))
    if sid is not None: sid.text='{5940675A-B579-460E-94D1-54222C63F5DA}'
    for j,cw in enumerate(colw): t.columns[j].width=Inches(cw)
    for i,row in enumerate(rows):
        t.rows[i].height=Inches(rowh)
        for j,v in enumerate(row):
            c=t.cell(i,j); c.text=''; c.margin_left=c.margin_right=Inches(.1); c.margin_top=c.margin_bottom=Inches(.03); c.vertical_anchor=MSO_ANCHOR.MIDDLE
            p=c.text_frame.paragraphs[0]; r=p.add_run(); r.text=str(v); f=r.font; f.size=Pt(size); f.name=SANS
            c.fill.solid()
            if i==0: c.fill.fore_color.rgb=BG; f.color.rgb=GOLD; f.bold=True; f.size=Pt(size-1.5)
            elif i in hl: c.fill.fore_color.rgb=HL; f.color.rgb=GOLD2; f.bold=True
            else: c.fill.fore_color.rgb=PANEL if i%2 else PANEL2; f.color.rgb=TXT
            if fb and j==0 and i>0: f.bold=True
            if j>0 and (center or (isinstance(v,str) and v[:1] in '0123456789−-+≈')): p.alignment=PP_ALIGN.CENTER if center else PP_ALIGN.RIGHT
            # thin gold bottom border on header
    return t
def style_chart(ch,legend=True,size=11):
    ch.font.size=Pt(size); ch.font.name=SANS; ch.font.color.rgb=MUTED; ch.has_legend=legend
    if legend: ch.legend.position=XL_LEGEND_POSITION.BOTTOM; ch.legend.include_in_layout=False; ch.legend.font.size=Pt(size); ch.legend.font.color.rgb=TXT
SRC='SCHL ; Ville de Grande Prairie ; ATB 2026 ; AREA ; annonces immobilières ; modèle MLF I'

# 1 COVER
s=base(num=False); photo(s,'lux_house_night.jpg',0,0,prs.slide_width,prs.slide_height)
grad(s,0,0,prs.slide_width,prs.slide_height,[(0,'000000',92),(55,'000000',70),(100,'000000',10)],0)
txt(s,Inches(.9),Inches(1.35),Inches(7),Inches(.35),'UNE OCCASION IMMOBILIÈRE PRIVÉE · ALBERTA',size=11,color=GOLD,bold=True)
txt(s,Inches(.9),Inches(1.85),Inches(7.5),Inches(2.2),['Marrakech','Living Fund I'],size=58,color=TXT,font=SERIF)
rule(s,Inches(.9),Inches(4.15),Inches(1.4))
txt(s,Inches(.9),Inches(4.4),Inches(6.6),Inches(1),'Trente-six logements dont une région a besoin. Un patrimoine que douze fondateurs bâtissent ensemble.',size=17,color=GOLD2,font=SERIF,italic=True)
txt(s,Inches(.9),Inches(6.3),Inches(7),Inches(.6),['Présentation aux membres fondateurs · Novembre 2026',('Document de discussion — ce n’est pas une offre de valeurs mobilières. Aucun rendement n’est garanti.',{'size':9,'color':MUTED,'italic':True})],size=12,color=TXT)
notes(s,"Le message : 12 personnes, 1 500 $ par mois pendant 5 ans, 36 logements à Grande Prairie, une ville où l'on manque de logements. Photo illustrative : "+CREDITS['lux_house_night.jpg'])

# 2 IDEA
s=base('Notre idée en une minute','L’essentiel',src='Modèle MLF I, scénario de base')
photo(s,'apt_night.jpg',Inches(8.55),0,Inches(4.78),Inches(7.5))
grad(s,Inches(8.55),0,Inches(1.6),Inches(7.5),[(0,'0B0C0C',100),(100,'0B0C0C',0)],0)
txt(s,Inches(.7),Inches(1.85),Inches(7.6),Inches(1.4),'Chacun verse 1 500 $ par mois pendant 5 ans. Ensemble, nous achetons six immeubles de 6 logements à Grande Prairie. Les loyers couvrent les prêts, puis nous reviennent chaque trimestre.',size=19,font=SERIF,color=TXT,ls=1.1)
for i,(b,sm) in enumerate([('1 500 $','par mois et par membre, pendant 60 mois'),('36','logements achetés en 5 ans'),('≈ 1 230 $','revenu moyen par membre et par mois vers l’an 10 (base)'),('16 %','rendement annuel visé sur 20 ans (base) · 11 % en prudent')]):
    x=Inches(.7)+(i%2)*Inches(3.9); y=Inches(3.55)+(i//2)*Inches(1.6)
    kpi(s,x,y,Inches(3.6),b,sm,bs=32)
notes(s,"Scénario de base, politique de distribution trimestrielle à partir de l'an 6 : revenu moyen ≈ 3 700 $ par trimestre et par membre vers l'an 10 (≈ 1 230 $ par mois) ; rendement annuel (TRI) de 16,4 % sur 20 ans en base, 10,8 % en prudent, avant impôt personnel. Apport net de chaque membre : 81 000 $ (90 000 $ versés moins 9 000 $ reçus de la tontine).")

# 3 PROVINCES
s=base('Pourquoi l’Alberta, plutôt que le Québec ou l’Ontario','Le choix de la province',src='rentals.ca, housingportal.ca (plafonds 2026) ; wowa.ca, Ratehub (taxes de mutation) ; gouvernements provinciaux')
rows=[['Province','Hausse de loyer 2026','Taxe à l’achat','Taxe de vente sur travaux','Ce que cela veut dire'],
['Alberta','Libre (au prix du marché)','Aucune (frais ≈ 0,1 %)','5 % (TPS seulement)','Notre choix : loyers au marché, pas de taxe d’achat'],
['Saskatchewan','Libre','Frais de titres ≈ 0,3 %','11 % (TPS + TVP)','Bonne alternative, taxes foncières plus lourdes'],
['Manitoba','Plafonnée : 1,8 %','≈ 1,5 %','12 %','Loyers encadrés'],
['Québec','Référence TAL ≈ 3,1 %, contestable','Taxe de bienvenue 0,5 % à 3 %','≈ 15 % (TPS + TVQ)','Prix bas en région, mais loyers encadrés'],
['Ontario','Plafonnée : 2,1 % (avant 2018)','Jusqu’à 2 % (+ Toronto)','13 % (TVH)','Prix élevés, loyers encadrés'],
['Colombie-Britannique','Plafonnée : 2,3 %','1 % à 3 % et plus','12 %','Prix les plus élevés au pays'],
['Atlantique','Plafond 3 % (N.-B.), 5 % (N.-É.)','≈ 1 % à 1,5 %','15 % (TVH)','Petits marchés, loyers encadrés']]
table(s,Inches(.7),Inches(1.85),Inches(11.93),rows,[2.0,2.55,2.35,2.1,2.93],rowh=.53,size=11.5,hl=(1,))
txt(s,Inches(.7),Inches(6.25),Inches(11.9),Inches(.6),'En Alberta, chaque dollar de loyer peut suivre le marché, l’achat ne coûte presque rien en taxes et les travaux coûtent 10 % de moins en taxe de vente qu’au Québec.',size=13,color=GOLD2,font=SERIF,italic=True)
notes(s,"Plafonds 2026 (sources : rentals.ca, housingportal.ca) : Alberta, Saskatchewan et Terre-Neuve sans plafond ; Ontario 2,1 % pour les logements occupés avant le 15 novembre 2018 ; Colombie-Britannique 2,3 % ; Manitoba 1,8 % ; Nouveau-Brunswick 3 % ; Nouvelle-Écosse 5 % ; Québec : taux de référence du Tribunal administratif du logement d'environ 3,1 %, que le locataire peut refuser et faire fixer par le TAL. Taxes de mutation : l'Alberta n'a qu'un frais d'enregistrement (50 $ + 5 $ par 5 000 $) ; au Québec, les droits de mutation (« taxe de bienvenue ») varient selon le prix et la municipalité, jusqu'à 3 % hors Montréal. Taxes de vente : TPS 5 % ; TVP 6 % (SK), 7 % (MB, C.-B.) ; TVH 13 % (ON), 15 % (Atlantique) ; TVQ 9,975 %.\n\nLe Québec offre des prix par logement plus bas dans certaines régions, mais la marge de manœuvre sur les loyers est limitée et les délais du TAL sont souvent longs. L'Alberta offre aussi le taux d'imposition provincial des sociétés le plus bas (8 %). Ces règles changent : l'avocat et le fiscaliste les confirmeront.")

# 4 GRANDE PRAIRIE
s=base('Grande Prairie : là où les logements manquent','La ville',src=SRC)
photo(s,'prairie_barn.jpg',0,Inches(1.75),Inches(5.4),Inches(5.25),label='Prairie albertaine — photo illustrative')
grad(s,Inches(3.8),Inches(1.75),Inches(1.6),Inches(5.25),[(0,'0B0C0C',0),(100,'0B0C0C',100)],0)
facts=[('2,3 %','de logements libres (SCHL) ; moins de 2 % selon la Ville. Sous 3 %, le marché est serré.'),('300 000','personnes du nord-ouest de l’Alberta et de la C.-B. y travaillent, s’y soignent et y achètent.'),('+1,6 %','de croissance de la population par an prévue jusqu’en 2051, plus vite que Calgary ou Edmonton.'),('≈ 120 000 $','le prix d’un logement en immeuble locatif, deux fois moins qu’à Calgary.')]
for i,(b,sm) in enumerate(facts):
    y=Inches(1.85)+i*Inches(1.22)
    txt(s,Inches(5.8),y,Inches(2.55),Inches(.7),b,size=27,font=SERIF,color=GOLD2)
    txt(s,Inches(8.45),y+Inches(.08),Inches(4.2),Inches(1.1),sm,size=12.5,color=TXT)
notes(s,"Grande Prairie (70 385 habitants en 2024) est la plaque tournante du nord-ouest : hôpital régional, collège, commerces, énergie, foresterie, transport. 366 mises en chantier en 2025 (+88,7 %). Dans les petites villes autour, plus de 20 municipalités n'avaient aucun logement libre (sondage provincial 2023) : un immeuble en ville sert aussi cette demande, tout en restant finançable et revendable. Prix des immeubles en vente : 7 logements à 925 000 $ (cap rate 8,43 %), 30 logements à 3,6 M$, 23 logements à 2,3 M$ à Wembley. À surveiller : migration vers l'Alberta en baisse de 70 % au début de 2026 ; économie liée en partie à l'énergie. Photo : "+CREDITS['prairie_barn.jpg'])

# 5 PLAN
s=base('Le plan en quatre temps','Le chemin',src='Modèle MLF I, scénario de base')
steps=[('An 1','La tontine','Chacun verse 1 500 $. Chaque mois, un membre reçoit 9 000 $. Le fonds garde 9 000 $.'),('Ans 2 à 5','Les achats','18 000 $ par mois au fonds. Un immeuble de 6 logements tous les 8 à 10 mois : 6 immeubles.'),('Dès l’an 6','Les revenus','Les versements des membres s’arrêtent. Les loyers nets sont versés chaque trimestre.'),('An 10 et +','Le patrimoine','La valeur des immeubles grandit. Les membres décident : garder, refinancer ou vendre.')]
for i,(when,t,b) in enumerate(steps):
    x=Inches(.7)+i*Inches(3.0)
    rect(s,x,Inches(1.95),Inches(2.8),Inches(4.0),PANEL,line=LINE)
    rect(s,x,Inches(1.95),Inches(2.8),Inches(.06),GOLD)
    txt(s,x+Inches(.25),Inches(2.25),Inches(2.3),Inches(.4),when.upper(),size=11,color=GOLD,bold=True)
    txt(s,x+Inches(.25),Inches(2.7),Inches(2.3),Inches(.6),t,size=22,font=SERIF,color=TXT)
    txt(s,x+Inches(.25),Inches(3.5),Inches(2.3),Inches(2.3),b,size=13,color=MUTED)
txt(s,Inches(.7),Inches(6.25),Inches(11.9),Inches(.5),'Achats prévus aux mois 16, 26, 34, 42, 49 et 56, toujours avec six mois de paiements en réserve pour chaque immeuble.',size=13,color=GOLD2,font=SERIF,italic=True)
notes(s,"Tontine (Ndjangui) de 12 mois comme prévu par les fondateurs ; puis toute la contribution au fonds ; à partir de l'an 6, distribution trimestrielle des loyers nets au-delà de la réserve et d'un coussin de 25 000 $ (option recommandée, voir la diapositive 10).")

# 6 ONE BUILDING
s=base('Un immeuble type : ce qui entre et ce qui sort chaque mois','Un immeuble',src='Modèle MLF I, onglet « Option_retenue »')
cats=['+ Loyers (6 × 1 250 $)','− Logements vides (5 %)','− Taxes foncières','− Assurance','− Chauffage et services','− Gestion, entretien, réserve','= Revenu net','− Hypothèque','= Surplus du mois']
vals=[7500,375,600,450,650,1275,4150,2570,1580]
cd=CategoryChartData(); cd.categories=cats; cd.add_series('$ / mois',vals)
gf=s.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED,Inches(.5),Inches(1.75),Inches(7.6),Inches(5.15),cd); ch=gf.chart; style_chart(ch,legend=False,size=12)
pl=ch.plots[0]; pl.gap_width=40; pl.has_data_labels=True; pl.data_labels.number_format='#,##0" $"'; pl.data_labels.number_format_is_linked=False; pl.data_labels.font.size=Pt(11); pl.data_labels.font.color.rgb=TXT
ch.category_axis.reverse_order=True; ch.category_axis.tick_label_position=XL_TICK_LABEL_POSITION.LOW; ch.category_axis.tick_labels.font.color.rgb=TXT; ch.category_axis.format.line.color.rgb=LINE
ch.value_axis.visible=False; ch.value_axis.has_major_gridlines=False
ser=pl.series[0]; ser.invert_if_negative=False
for idx in range(len(vals)):
    pt=ser.points[idx]; pt.format.fill.solid(); pt.format.fill.fore_color.rgb= GOLD if idx in (0,6,8) else C('4A453D')
for i,(b,sm) in enumerate([('720 000 $','prix, soit 120 000 $ par logement'),('164 700 $','capital du fonds par immeuble, réserve comprise'),('+1 580 $','de surplus par mois dès la première année'),('−27 %','baisse des loyers possible avant une perte')]):
    kpi(s,Inches(8.6),Inches(1.8)+i*Inches(1.28),Inches(4.2),b,sm,bs=27)
notes(s,"Hypothèses : loyers moyens 1 250 $ (Grande Prairie : 2 ch. ≈ 1 427 $, 1 ch. ≈ 900–1 050 $) ; vacance 5 % ; taxes ≈ 1 % ; assurance 450 $ ; services 650 $ ; gestion, entretien et réserve 17 % des loyers. Prêt SCHL MLI Select : 85 % du prix + prime ≈ 4 % = 636 500 $, 45 ans, ≈ 4,10 % : 2 570 $ par mois. Couverture (revenu net ÷ hypothèque) : 1,61 ; minimum SCHL : 1,10.")

# 7 FINANCING
s=base('La SCHL rend l’achat possible avec 15 % de mise de fonds','Le financement',src='Guides MLI Select 2026 (courtiers), à confirmer auprès d’un prêteur agréé SCHL')
rows=[['Ce que la SCHL offre','Ce que la SCHL demande'],['Un prêt jusqu’à 85 % du prix (jusqu’à 95 % possible)','Au moins 5 logements par immeuble'],['Un amortissement de 45 à 50 ans : des paiements bas','Des « points » : quelques logements à loyer abordable pendant 10 ans'],['Un taux plus bas, car le prêt est assuré','Un revenu net d’au moins 1,10 fois l’hypothèque — nous : 1,61'],['Le même programme partout au Canada','Une valeur nette des emprunteurs d’au moins 25 % du prêt (≈ 159 000 $ par immeuble)']]
table(s,Inches(.7),Inches(1.85),Inches(11.93),rows,[5.96,5.97],rowh=.66,size=13.5,fb=False)
rect(s,Inches(.7),Inches(5.4),Inches(11.93),Inches(1.4),PANEL,line=GOLD)
txt(s,Inches(1.0),Inches(5.52),Inches(11.4),Inches(1.2),[('Pourquoi 15 % plutôt que 5 %',{'bold':True,'color':GOLD,'size':13}),('À 5 %, on achèterait 8 immeubles, mais la dette dépasserait 5 M$. À 15 %, la dette reste sous 4 M$, chaque immeuble rapporte plus et la valeur nette demandée aux membres est plus faible.',{'size':13})],spacing=4)
notes(s,"Pour 1 à 4 logements, un investisseur doit mettre au moins 20 %. MLI Select est réservé aux immeubles de 5 logements et plus. La valeur nette exigée se calcule sur l'ensemble des emprunteurs et garants (≈ 955 000 $ pour 6 immeubles). Les prêteurs demandent aussi de l'expérience : le fonds signe avec une firme de gestion locale reconnue.")

# STRUCTURE
s=base('La structure : où va votre argent chaque mois','La structure',src='Structure proposée, à valider par un avocat et un fiscaliste albertains')
tiers=[('1','Caisse de la tontine','Convention entre les 12 membres. Compte séparé, deux signatures.','Année 1 : 750 $ par membre et par mois. Chaque mois, 9 000 $ à un membre.'),
 ('2','Marrakech Living Holdings Ltd.','Société par actions de l’Alberta, convention unanime des actionnaires.','750 $ en année 1, puis 1 500 $ par membre et par mois (années 2 à 5). Une action votante par membre ; apports inscrits en prêt d’actionnaire.'),
 ('3','Une société par immeuble','Six filiales à 100 %. Chacune détient le titre et porte son prêt SCHL.','Reçoit les loyers ; le surplus remonte à la société principale. Un problème reste dans son immeuble.')]
for i,(n,t,a,b) in enumerate(tiers):
    x=Inches(.7)+i*Inches(4.03)
    rect(s,x,Inches(1.85),Inches(3.83),Inches(3.0),PANEL,line=LINE); rect(s,x,Inches(1.85),Inches(3.83),Inches(.05),GOLD)
    txt(s,x+Inches(.25),Inches(2.0),Inches(3.4),Inches(2.8),[('NIVEAU '+n,{'size':10.5,'bold':True,'color':GOLD}),(t,{'size':17,'font':SERIF,'color':GOLD2}),(a,{'size':11.5,'color':TXT}),(b,{'size':11.5,'color':MUTED})],spacing=5)
    if i<2: txt(s,x+Inches(3.83),Inches(3.05),Inches(.2),Inches(.4),'›',size=22,color=GOLD,align=PP_ALIGN.CENTER)
rect(s,Inches(.7),Inches(5.05),Inches(11.93),Inches(1.75),HL,line=GOLD)
txt(s,Inches(.95),Inches(5.17),Inches(11.5),Inches(1.6),[('L’argent en attente est-il rémunéré ? Oui.',{'size':15,'font':SERIF,'color':GOLD2}),('Entre deux achats, l’encaisse est placée dans un compte à intérêt élevé ou un CPG encaissable de la société : 2,5 % par an dans le modèle (2 % prudent, 3 % optimiste). Cela donne environ 15 700 $ sur 5 ans, soit ≈ 1 300 $ par membre, imposés dans la société (≈ 46,7 %, en partie remboursable). C’est un petit plus : l’argent ne reste que 4 à 10 mois en banque avant chaque achat. Le vrai rendement vient des immeubles.',{'size':12,'color':TXT})],spacing=4)
notes(s,"Pourquoi une société et pas une fiducie ou un « fonds » au sens légal : plus simple à créer, plus facile à financer par la SCHL et les banques, moins coûteuse. Le mot « Fund » reste le nom du projet, pas le nom légal. Le traitement des apports (actions ou prêt d'actionnaire) doit être confirmé par le fiscaliste avant la constitution.")

# 8 MEMBER (recommended: quarterly)
s=base('Ce que chaque membre reçoit et possède','Votre argent',src='Modèle MLF I ; distribution trimestrielle dès l’an 6 ; avant impôt personnel')
rows=[['Après…','5 ans (si vente*)','10 ans','15 ans','20 ans','25 ans'],['Votre apport net','81 000 $','81 000 $','81 000 $','81 000 $','81 000 $'],['Votre part à l’an 5, sans vente — base · prudent','88 700 $ · 69 500 $','—','—','—','—'],['Revenus déjà reçus (cumul)','—','77 200 $','160 600 $','261 100 $','380 300 $'],['Valeur de votre part si tout est vendu','71 200 $','103 200 $','145 500 $','193 900 $','249 400 $'],['Total pour vous — base','71 200 $','180 400 $','306 200 $','455 000 $','629 700 $'],['Total pour vous — prudent','53 500 $','117 800 $','194 000 $','284 600 $','390 100 $'],['Rendement annuel — base · prudent','−5,7 % · −18,3 %','14,1 % · 6,1 %','16,0 % · 9,7 %','16,4 % · 10,8 %','16,4 % · 11,3 %']]
table(s,Inches(.7),Inches(1.85),Inches(11.93),rows,[3.73,1.64,1.64,1.64,1.64,1.64],rowh=.43,size=11.5,hl=(5,))
txt(s,Inches(.7),Inches(5.6),Inches(11.9),Inches(1.2),[('En clair',{'bold':True,'color':GOLD,'size':13}),('Vous versez 1 500 $ par mois pendant 5 ans et recevez une fois 9 000 $ la première année. Dès l’an 6, vous recevez environ 3 700 à 6 400 $ par trimestre. Après 10 ans, vous avez reçu environ 77 000 $ et vous possédez encore votre part. * Une vente à l’an 5 n’est pas prévue : les frais d’achat et de vente n’auraient pas encore été couverts. Sans vente, votre part vaut déjà plus que votre apport net.',{'size':12.5})],spacing=4)
notes(s,"TRI calculé sur les vrais flux d'un membre : −1 500 $ par mois pendant 60 mois, +9 000 $ au mois 7, les distributions trimestrielles reçues, puis sa part de la vente (après frais de vente de 4,5 % et impôt de la société sur le gain). Les distributions sont des dividendes de la société : elles seront imposées au nom de chaque membre ; l'impôt personnel n'est pas compté ici.")

# 9 GROWTH CHART
s=base('Le revenu arrive tôt, la valeur continue de grandir','Dans le temps',src='Modèle MLF I, scénario de base')
cd=CategoryChartData(); cd.categories=['5 ans','10 ans','15 ans','20 ans','25 ans']
cd.add_series('Revenus reçus',[0,77183,160647,261107,380333]); cd.add_series('Valeur de votre part',[71207,103197,145529,193890,249367])
gf=s.shapes.add_chart(XL_CHART_TYPE.COLUMN_STACKED,Inches(.5),Inches(1.75),Inches(8.0),Inches(5.15),cd); ch=gf.chart; style_chart(ch)
for ser,col in zip(ch.plots[0].series,[GOLD,C('5A5348')]): ser.format.fill.solid(); ser.format.fill.fore_color.rgb=col
ch.plots[0].gap_width=60; ch.value_axis.tick_labels.number_format='#,##0" $"'; ch.value_axis.tick_labels.number_format_is_linked=False; ch.value_axis.major_gridlines.format.line.color.rgb=LINE; ch.value_axis.format.line.fill.background(); ch.category_axis.tick_labels.font.color.rgb=TXT; ch.category_axis.format.line.color.rgb=LINE
for i,(b,sm) in enumerate([('≈ 3 700 $','par membre et par trimestre vers l’an 10 (≈ 2 300 $ en prudent)'),('≈ 6 400 $','par trimestre vers l’an 25, car les loyers montent'),('81 000 $','votre apport net, récupéré en revenus vers l’an 10')]):
    kpi(s,Inches(8.95),Inches(1.85)+i*Inches(1.7),Inches(3.8),b,sm,bs=28)
notes(s,"Distributions trimestrielles par membre (base) : an 6 ≈ 5 400 $ (le premier versement inclut les surplus accumulés des années 2 à 5), an 10 ≈ 3 700 $, an 15 ≈ 4 500 $, an 20 ≈ 5 400 $, an 25 ≈ 6 400 $. Prudent : ≈ 2 700 $, 2 300 $, 2 800 $, 3 300 $, 3 900 $.")

# 10 DIST VS REPAY
s=base('Verser les loyers chaque trimestre, ou rembourser les prêts ?','Le choix des membres',src='Modèle MLF I, scénario de base, 25 ans ; avant impôt personnel')
rows=[['Scénario de base','A · Verser chaque trimestre','B · Mixte 50 / 50','C · Rembourser d’abord'],['Revenu par membre et par trimestre, ans 6 à 18','≈ 3 700 à 5 400 $','≈ 1 100 à 1 600 $','0 $'],['Revenu par trimestre après la fin des prêts','—','≈ 10 000 $ (dès l’an 21)','≈ 9 300 à 10 300 $ (dès l’an 18)'],['Dette restante à 25 ans','2,8 M$','0 $','0 $'],['Total pour un membre à 25 ans (reçu + part)','629 700 $','745 400 $','766 500 $'],['Rendement annuel sur 25 ans — base','16,4 %','12,2 %','11,5 %'],['Rendement annuel sur 25 ans — prudent','11,3 %','9,3 %','8,8 %']]
table(s,Inches(.7),Inches(1.85),Inches(11.93),rows,[4.33,2.53,2.53,2.54],rowh=.52,size=12.5,center=True)
rect(s,Inches(.7),Inches(5.65),Inches(11.93),Inches(1.2),PANEL,line=GOLD)
txt(s,Inches(1.0),Inches(5.75),Inches(11.4),Inches(1.05),[('Notre recommandation : A, avec une règle de sécurité',{'bold':True,'color':GOLD,'size':13}),('Verser les loyers chaque trimestre donne le meilleur rendement et un vrai revenu. Si la couverture d’un immeuble passe sous 1,30 au renouvellement du prêt, le fonds passe automatiquement au remboursement (B ou C).',{'size':12.5})],spacing=3)
notes(s,"Pourquoi A rapporte plus en rendement annuel : l'argent revient aux membres plus tôt, et chaque dollar versé vaut plus qu'un dollar qui ne fait qu'économiser 4,1 % d'intérêt. Pourquoi C laisse plus d'argent au total : il n'y a plus de dette ni d'intérêts à payer. Le choix appartient aux membres ; il peut être revu chaque année par vote.")

# PLAN 500
s=base('Et si chacun versait 500 $ par mois, sans tontine ?','Une variante',src='Modèle MLF I, Grande Prairie, 15 % de mise de fonds, distribution trimestrielle dès l’an 6 ; avant impôt personnel')
R500=json.load(open('rows500.json'))
table(s,Inches(.7),Inches(1.75),Inches(11.93),R500,[4.13,1.95,1.95,1.95,1.95],rowh=.4,size=11,hl=(6,))
txt(s,Inches(.7),Inches(6.25),Inches(11.93),Inches(.7),[('Au moins 25 membres. À 12, on n’achète que 2 immeubles, tard. Au-delà de 50, il faut une notice d’offre, des états financiers audités et ≈ 90 000 $ de frais de départ ; 20 immeubles à Grande Prairie, c’est trop pour une seule ville : on ajoute Red Deer ou Lethbridge.',{'size':11.5,'color':TXT})])
notes(s,"Hypothèses : 500 $ par membre et par mois pendant 60 mois, pas de tontine. Premier achat dès que l'encaisse couvre la mise de fonds, les frais et 6 mois de réserve par immeuble (au plus tôt au mois 4, au moins 2 mois entre deux achats). Frais de la société par an / au départ : 12 membres 5 200 / 9 500 $ ; 25 : 8 000 / 15 000 $ ; 50 : 12 000 / 20 000 $ ; 100 : 45 000 / 90 000 $ (notice d'offre, audit). Règle de placement : l'exemption de l'émetteur fermé (NI 45-106, art. 2.4) vaut jusqu'à 50 porteurs ; au-delà, l'exemption de la notice d'offre (art. 2.9) limite en Alberta un investisseur non admissible à 10 000 $ par 12 mois : 6 000 $ par an passe, mais un avocat doit le confirmer. Une vente à l'an 5 reste perdante dans tous les cas.")

# 11 ENHANCE
s=base('Cinq façons de rendre l’occasion encore meilleure','Créer de la valeur',src='Modèle MLF I, scénario de base, distribution trimestrielle')
rows=[['Levier','Total pour un membre après 10 ans','Rendement 10 ans','Rendement 25 ans'],['Plan de référence','180 400 $','14,1 %','16,4 %'],['Loyers +5 % (au départ des locataires, petits rafraîchissements)','207 900 $','16,3 %','18,5 %'],['Acheter 5 % sous le prix demandé','217 800 $','17,1 %','18,1 %'],['Dépenses −10 % (énergie, assurance et gestion groupées pour 36 logements)','205 800 $','16,0 %','18,3 %'],['Taux −0,5 point (terme de 10 ans négocié)','205 000 $','15,9 %','17,9 %'],['Les quatre leviers ensemble (7 immeubles au lieu de 6)','262 200 $','22,2 %','22,7 %']]
table(s,Inches(.7),Inches(1.85),Inches(8.0),rows,[4.4,1.4,1.1,1.1],rowh=.6,size=11.5,hl=(6,))
rect(s,Inches(9.0),Inches(1.85),Inches(3.63),Inches(4.95),PANEL,line=LINE)
txt(s,Inches(9.25),Inches(2.0),Inches(3.2),Inches(4.7),[('Et au-delà des chiffres',{'bold':True,'color':GOLD,'size':13}),('Louer en bloc à un grand employeur (hôpital, collège, industrie) : loyers garantis.',{}),('Un partenariat avec une communauté autochtone : accès à d’autres programmes et points SCHL.',{}),('Des travaux d’efficacité énergétique : factures plus basses et points SCHL.',{}),('Refinancer un immeuble stabilisé vers l’an 10 pour en acheter un autre.',{})],size=12,color=TXT,spacing=8)
notes(s,"Chaque levier a été simulé séparément dans le modèle (scénario de base). Avec les quatre leviers, le capital requis par immeuble baisse et le fonds achète 7 immeubles en 5 ans au lieu de 6. Les leviers qualitatifs (bail de groupe, partenariat autochtone, efficacité énergétique, refinancement) ne sont pas chiffrés : ils doivent être confirmés au cas par cas.")

# 12 RISKS
s=base('Risques et mesures d’atténuation','Les risques',src='Évaluation MLF I ; probabilité et impact qualitatifs')
risks=[('Économie régionale, logements vides',2,3,'Réserve de 6 mois ; loyers peuvent baisser de 27 % ; 2e ville dès le 4e immeuble'),('Taux plus élevé au renouvellement',2,2,'Termes fixes de 10 ans, échelonnés ; couverture de 1,61'),('Travaux imprévus (immeubles anciens)',3,2,'Inspection et étude de l’état du bâtiment ; réserve de 17 % des loyers'),('Conditions de la SCHL, valeur nette',2,3,'Pré-qualification des 12 bilans ; courtier SCHL ; garants identifiés'),('Défaut de paiement d’un membre',2,2,'Prélèvement automatique ; billet à ordre ; rachat de la part'),('Gestion ou locataires difficiles',2,2,'Firme locale reconnue ; sélection stricte ; rapport mensuel'),('Feux de forêt, sinistres',1,3,'Assurance complète avec perte de loyers ; immeubles en ville'),('Baisse des prix, revente difficile',2,2,'Horizon de 10 ans ; aucune vente forcée'),('Changement de règles (fiscalité, SCHL)',1,2,'Avocat et fiscaliste ; structure souple')]
gx,gy,cw,chh=Inches(1.05),Inches(1.95),Inches(1.4),Inches(1.42)
col={(1,1):'1F2A22',(1,2):'1F2A22',(2,1):'1F2A22',(1,3):'3A3322',(2,2):'3A3322',(3,1):'3A3322',(2,3):'4A2B24',(3,2):'4A2B24',(3,3):'5C2E25'}
for pr in (1,2,3):
    for im in (1,2,3):
        rect(s,gx+(im-1)*cw,gy+(3-pr)*chh,cw-Inches(.05),chh-Inches(.05),C(col[(pr,im)]))
placed={}
for n,(name,pr,im,mit) in enumerate(risks,1):
    k=placed.get((pr,im),0); placed[(pr,im)]=k+1
    x=gx+(im-1)*cw+Inches(.12)+(k%3)*Inches(.43); y=gy+(3-pr)*chh+Inches(.15)+(k//3)*Inches(.45)
    c=rect(s,x,y,Inches(.37),Inches(.37),GOLD,shape=MSO_SHAPE.OVAL); tf=c.text_frame; tf.margin_left=tf.margin_right=0; tf.text=str(n); pp=tf.paragraphs[0]; pp.alignment=PP_ALIGN.CENTER; r=pp.runs[0]; r.font.size=Pt(10); r.font.bold=True; r.font.color.rgb=BG
txt(s,gx,gy+3*chh+Inches(.05),3*cw,Inches(.3),'IMPACT →  faible · moyen · élevé',size=9.5,color=MUTED,bold=True,align=PP_ALIGN.CENTER)
tb=txt(s,Inches(.25),gy+Inches(1.3),Inches(.9),Inches(1.4),'PROBABILITÉ',size=9.5,color=MUTED,bold=True); tb.rotation=-90
rows=[['#','Risque','Mesure d’atténuation']]+[[str(n),r[0],r[3]] for n,r in enumerate(risks,1)]
table(s,Inches(5.6),Inches(1.85),Inches(7.03),rows,[0.4,2.6,4.03],rowh=.48,size=10.5,fb=False)
notes(s,"Le risque principal est de vendre trop tôt : avant 5 ans, chaque membre perd de l'argent. Le plan prévoit un horizon d'au moins 10 ans. Les incendies de forêt touchent régulièrement le nord de l'Alberta : l'assurance doit inclure la perte de loyers.")

# 13 PROTECTIONS
s=base('Ce qui protège votre argent','Les protections',src='Politique d’investissement et convention entre les membres proposées')
photo(s,'living.jpg',Inches(8.9),Inches(1.85),Inches(3.73),Inches(4.95),label='Photo illustrative')
items=[('Une réserve','Six mois de paiements, taxes et assurance pour chaque immeuble, toujours en banque.'),('Une marge','Les loyers peuvent baisser de 27 % avant qu’un immeuble perde de l’argent.'),('Un prêt assuré','Taux fixe, paiement bas sur 45 ans, assurance de la SCHL.'),('Une société par immeuble','Une société albertaine, et une société par immeuble pour isoler les risques.'),('Deux signatures','Aucune dépense de plus de 2 500 $ sans deux signatures ; rapport mensuel à tous.'),('Un gestionnaire','Une firme locale gère les locataires, les loyers et l’entretien.')]
for i,(t,b) in enumerate(items):
    x=Inches(.7)+(i%2)*Inches(4.0); y=Inches(1.85)+(i//2)*Inches(1.68)
    rect(s,x,y,Inches(3.8),Inches(1.5),PANEL,line=LINE); rect(s,x,y,Inches(.05),Inches(1.5),GOLD)
    txt(s,x+Inches(.3),y+Inches(.18),Inches(3.35),Inches(1.25),[(t,{'size':16,'color':GOLD2,'font':SERIF}),(b,{'size':12,'color':TXT})],spacing=5)
notes(s,"Autres règles : aucune vente avant l'an 10 sauf vote des 2/3 ; aucun achat sans réserve complète ; assurance responsabilité des administrateurs ; examen annuel par un CPA ; prélèvement automatique et billet à ordre pour la tontine. Photo : "+CREDITS['living.jpg'])

# 14 DECISIONS
s=base('Ce que nous décidons ensemble','Les décisions',src='Liste complète : document « Questions à trancher »')
dec=['S’engager à verser 1 500 $ par mois pendant 60 mois','Faire la tontine la première année, puis tout verser au fonds','Acheter des immeubles de 6 logements à Grande Prairie, avec 15 % de mise de fonds (SCHL)','Verser les loyers nets chaque trimestre dès l’an 6, avec la règle de sécurité','Créer une société albertaine et engager un avocat et un comptable (≈ 9 500 $)']
for i,dd in enumerate(dec):
    y=Inches(1.9)+i*Inches(.98)
    rect(s,Inches(.7),y,Inches(11.93),Inches(.82),PANEL,line=LINE)
    txt(s,Inches(.95),y+Inches(.12),Inches(.8),Inches(.6),f'{i+1:02d}',size=24,font=SERIF,color=GOLD)
    txt(s,Inches(1.9),y+Inches(.22),Inches(10.5),Inches(.5),dd,size=17,color=TXT)
notes(s,"Ces cinq décisions lancent le projet. Les 43 questions et leurs réponses proposées sont dans le document joint.")

# 15 CLOSE
s=base(num=False); photo(s,'living_dining.jpg',0,0,prs.slide_width,prs.slide_height)
grad(s,0,0,prs.slide_width,prs.slide_height,[(0,'000000',35),(100,'000000',92)],90)
txt(s,Inches(.9),Inches(1.2),Inches(11),Inches(.4),'PROCHAINES ÉTAPES',size=12,color=GOLD,bold=True)
txt(s,Inches(.9),Inches(1.7),Inches(11.5),Inches(1.8),['Douze fondateurs. Une discipline.','Trente-six logements.'],size=42,color=TXT,font=SERIF)
rule(s,Inches(.9),Inches(3.65),Inches(1.4))
for i,(t,b) in enumerate([('Dans 30 jours','Chaque membre confirme son engagement de 60 mois.'),('Dans 60 jours','La société est créée ; l’avocat confirme les règles ; les comptes sont ouverts.'),('Dans 90 jours','Premier prélèvement et première tontine ; un courtier vérifie la valeur nette du groupe.')]):
    x=Inches(.9)+i*Inches(3.95)
    txt(s,x,Inches(4.45),Inches(3.6),Inches(1.8),[(t,{'size':20,'font':SERIF,'color':GOLD2}),(b,{'size':13.5,'color':TXT})],spacing=6)
txt(s,Inches(.9),Inches(6.6),Inches(11.5),Inches(.5),'Sources : SCHL ; Ville de Grande Prairie ; ATB ; AREA ; rentals.ca ; guides MLI Select 2026 ; annonces immobilières. Photos : Pexels. Estimations de novembre 2026, non garanties.',size=9,color=MUTED,italic=True)
notes(s,"Photos : "+' | '.join(CREDITS[f] for f in USED if f in CREDITS))
prs.save('Marrakech_Living_Fund_I_Presentation.pptx'); print('slides',len(prs.slides),'missing',MISSING)
