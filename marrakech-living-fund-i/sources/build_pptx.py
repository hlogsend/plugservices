import os
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE, XL_LEGEND_POSITION, XL_LABEL_POSITION
from pptx.oxml.ns import qn
from PIL import Image
from lxml import etree
IMG='/tmp/claude-0/-home-user-plugservices/468b4af8-a372-5d5a-93ae-a0f1968f25b8/scratchpad/px/'
IV=RGBColor(0xF7,0xF3,0xEC); CH=RGBColor(0x1F,0x24,0x21); FO=RGBColor(0x2F,0x4F,0x3E); GO=RGBColor(0xB0,0x8D,0x57)
GR=RGBColor(0x6B,0x6B,0x66); LG=RGBColor(0xE6,0xDF,0xD3); WH=RGBColor(0xFF,0xFF,0xFF); RD=RGBColor(0x9E,0x3B,0x2F); SAND=RGBColor(0xD9,0xC9,0xAE)
SERIF='Georgia'; SANS='Calibri'
prs=Presentation(); prs.slide_width=Inches(13.333); prs.slide_height=Inches(7.5)
BL=prs.slide_layouts[6]
CREDITS={
 'skyline_kensington.jpg':'« Calgary Skyline from North near Kensington », Ash-M-Bishop, CC0, Wikimedia Commons',
 'mature.jpg':'« Mature Neighbourhood », Michael from Calgary, CC BY 2.0, Wikimedia Commons',
 'skyline_hahn.jpg':'« Calgary, Canada April 2022 – Skyline 2 », Sharon Hahn Darlin, CC BY 2.0, Wikimedia Commons',
 'monterey.jpg':'« Calgary – Monterey Park », Benefactor123, CC BY 3.0, Wikimedia Commons',
 'downtown.jpg':'« Downtown Calgary », Daniel (Glasgow), CC BY 2.0, Wikimedia Commons',
 'peace_bridge.jpg':'« The Peace Bridge, downtown Calgary », CC BY 2.0, Wikimedia Commons',
 'skyline_nw.jpg':'« Calgary skyline from the northwest », Ethan Sahagun, CC BY 4.0, Wikimedia Commons',
 'bow_river.jpg':'« Bow River Calgary », Bernard Spragg, CC0, Wikimedia Commons',
 'skyline_river.jpg':'« Calgary Skyline from the river », Mule hollandaise, CC BY 4.0, Wikimedia Commons',
 'trip_downtown.jpg':'« A trip downtown Calgary », CC BY 2.0, Wikimedia Commons',
}
USED=[]; MISSING=[]
import json as _j
if os.path.exists(IMG+'credits.json'): CREDITS=_j.load(open(IMG+'credits.json'))
def ok(fn):
    p=IMG+fn
    try: Image.open(p).verify(); return True
    except Exception: return False
def rect(s,x,y,w,h,fill,line=None,shape=MSO_SHAPE.RECTANGLE,alpha=None):
    sh=s.shapes.add_shape(shape,x,y,w,h); sh.fill.solid(); sh.fill.fore_color.rgb=fill
    if line is None: sh.line.fill.background()
    else: sh.line.color.rgb=line; sh.line.width=Pt(1)
    sh.shadow.inherit=False
    if alpha is not None:
        sf=sh.fill._xPr.find(qn('a:solidFill'))[0]; a=etree.SubElement(sf,qn('a:alpha')); a.set('val',str(int(alpha*1000)))
    return sh
def txt(s,x,y,w,h,text,size=14,color=CH,bold=False,font=SANS,align=PP_ALIGN.LEFT,anchor=MSO_ANCHOR.TOP,italic=False,spacing=None):
    tb=s.shapes.add_textbox(x,y,w,h); tf=tb.text_frame; tf.word_wrap=True; tf.vertical_anchor=anchor
    tf.margin_left=tf.margin_right=Emu(0); tf.margin_top=tf.margin_bottom=Emu(0)
    paras=text if isinstance(text,list) else [text]
    for i,p in enumerate(paras):
        para=tf.paragraphs[0] if i==0 else tf.add_paragraph()
        if isinstance(p,tuple): t,kw=p
        else: t,kw=p,{}
        r=para.add_run(); r.text=t; f=r.font
        f.size=Pt(kw.get('size',size)); f.bold=kw.get('bold',bold); f.color.rgb=kw.get('color',color); f.name=kw.get('font',font); f.italic=kw.get('italic',italic)
        para.alignment=kw.get('align',align)
        if spacing: para.space_after=Pt(spacing)
    return tb
def photo(s,fn,x,y,w,h,label=None,desc=''):
    if ok(fn):
        im=Image.open(IMG+fn); iw,ih=im.size; tr=w/h; ir=iw/ih
        pic=s.shapes.add_picture(IMG+fn,x,y,w,h)
        if ir>tr: c=(1-tr/ir)/2; pic.crop_left=c; pic.crop_right=c
        else: c=(1-ir/tr)/2; pic.crop_top=c; pic.crop_bottom=c
        if fn not in USED: USED.append(fn)
    else:
        rect(s,x,y,w,h,RGBColor(0x3A,0x40,0x3B))
        if w>Inches(10): txt(s,x+w-Inches(4.2),y+Inches(.3),Inches(3.8),Inches(.6),[('PHOTO À INSÉRER',{'bold':True,'size':11,'color':SAND,'align':PP_ALIGN.RIGHT}),(desc,{'size':10,'color':LG,'align':PP_ALIGN.RIGHT})])
        else: txt(s,x+Inches(.3),y+h/2-Inches(.4),w-Inches(.6),Inches(.8),[('PHOTO À INSÉRER',{'bold':True,'size':12,'color':SAND}),(desc,{'size':11,'color':LG})],align=PP_ALIGN.CENTER)
        MISSING.append((len(prs.slides),fn,desc))
    if label:
        txt(s,x+Inches(.15),y+h-Inches(.32),w-Inches(.3),Inches(.25),label,size=9,color=WH,italic=True)
def base(title=None,kicker=None,dark=False,num=True,src=None):
    s=prs.slides.add_slide(BL); bg=s.background.fill; bg.solid(); bg.fore_color.rgb=CH if dark else IV
    if title:
        if kicker: txt(s,Inches(.6),Inches(.32),Inches(9),Inches(.3),kicker.upper(),size=11,color=GO,bold=True)
        txt(s,Inches(.6),Inches(.64),Inches(12.1),Inches(.8),title,size=28,color=WH if dark else CH,font=SERIF)
        ln=s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT,Inches(.6),Inches(1.42),Inches(1.6),Inches(1.42)); ln.line.color.rgb=GO; ln.line.width=Pt(2)
    if num:
        n=len(prs.slides)
        txt(s,Inches(.6),Inches(7.08),Inches(9.5),Inches(.25),(src+'  ·  ' if src else '')+'Document de discussion — aucun rendement garanti',size=8,color=GR if not dark else LG)
        txt(s,Inches(11.2),Inches(7.08),Inches(1.55),Inches(.25),f'MARRAKECH LIVING FUND I  ·  {n}',size=8,color=GO,align=PP_ALIGN.RIGHT,bold=True)
    return s
def notes(s,t): s.notes_slide.notes_text_frame.text=t
def kpi(s,x,y,w,big,small,color=FO,bigsize=34,dark=False):
    txt(s,x,y,w,Inches(.65),big,size=bigsize,color=GO if dark else color,font=SERIF)
    txt(s,x,y+Inches(.68),w,Inches(.6),small,size=12,color=LG if dark else GR)
def table(s,x,y,w,rows,colw,rowh=0.34,size=11,header=True,hl_rows=(),first_bold=False):
    nr,nc=len(rows),len(rows[0])
    gt=s.shapes.add_table(nr,nc,x,y,w,Inches(rowh*nr)); t=gt.table
    tblPr=gt._element.graphic.graphicData.tbl.tblPr
    sid=tblPr.find(qn('a:tableStyleId'))
    if sid is not None: sid.text='{5940675A-B579-460E-94D1-54222C63F5DA}'  # no style, table grid
    for j,cw in enumerate(colw): t.columns[j].width=Inches(cw)
    for i,row in enumerate(rows):
        t.rows[i].height=Inches(rowh)
        for j,v in enumerate(row):
            c=t.cell(i,j); c.text=''; c.margin_left=c.margin_right=Inches(.08); c.margin_top=c.margin_bottom=Inches(.03)
            c.vertical_anchor=MSO_ANCHOR.MIDDLE
            p=c.text_frame.paragraphs[0]; r=p.add_run(); r.text=str(v); f=r.font; f.size=Pt(size); f.name=SANS
            c.fill.solid()
            if header and i==0: c.fill.fore_color.rgb=FO; f.color.rgb=WH; f.bold=True
            elif i in hl_rows: c.fill.fore_color.rgb=SAND; f.bold=True; f.color.rgb=CH
            else: c.fill.fore_color.rgb=WH if i%2 else RGBColor(0xFB,0xF9,0xF5); f.color.rgb=CH
            if first_bold and j==0 and not (header and i==0): f.bold=True
            if j>0: p.alignment=PP_ALIGN.RIGHT if isinstance(v,str) and (v[:1].isdigit() or v[:1] in '-+–−') else PP_ALIGN.LEFT
    return t
def style_chart(ch,legend=True,size=11):
    ch.font.size=Pt(size); ch.font.name=SANS; ch.font.color.rgb=CH
    ch.has_legend=legend
    if legend: ch.legend.position=XL_LEGEND_POSITION.BOTTOM; ch.legend.include_in_layout=False; ch.legend.font.size=Pt(size)
def money(v): return f"{v:,.0f} $".replace(',',' ')

# 1 COVER
s=base(num=False); photo(s,'skyline_kensington.jpg',0,0,prs.slide_width,prs.slide_height,desc='Skyline de Calgary (pleine page)')
rect(s,0,0,prs.slide_width,prs.slide_height,CH,alpha=55)
rect(s,0,0,Inches(6.6),prs.slide_height,CH,alpha=72)
txt(s,Inches(.8),Inches(1.6),Inches(5.6),Inches(.4),'CALGARY · ALBERTA · PROJET PILOTE',size=12,color=GO,bold=True)
txt(s,Inches(.8),Inches(2.1),Inches(5.8),Inches(2),['MARRAKECH','LIVING FUND I'],size=46,color=WH,font=SERIF)
ln=s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT,Inches(.8),Inches(4.15),Inches(2.3),Inches(4.15)); ln.line.color.rgb=GO; ln.line.width=Pt(2)
txt(s,Inches(.8),Inches(4.35),Inches(5.6),Inches(.5),'Collective capital. Real estate. Long-term wealth.',size=18,color=SAND,font=SERIF,italic=True)
txt(s,Inches(.8),Inches(5.4),Inches(5.6),Inches(.9),['Présentation aux 12 investisseurs fondateurs','Novembre 2026'],size=13,color=LG)
txt(s,Inches(.8),Inches(6.7),Inches(5.6),Inches(.5),'Document de discussion. Ne constitue pas une offre de valeurs mobilières ni un conseil juridique, fiscal ou financier. Nom de travail.',size=9,color=LG,italic=True)
notes(s,"Ouverture. Objectif de la rencontre : présenter le concept, montrer les chiffres réels, et obtenir une décision sur les points à trancher avant de collecter le premier dollar.\n\nMessage clé : ce projet peut fonctionner, mais seulement si les contributions se poursuivent au-delà de 12 mois, si la structure juridique est mise en place correctement et si nous achetons la bonne propriété au bon prix.\n\nPhoto : "+CREDITS['skyline_kensington.jpg'])

# 2 VISION
s=base('Douze fondateurs, une discipline commune, un patrimoine à bâtir','Préambule',src='Calculs internes, modèle financier MLF I')
photo(s,'mature.jpg',Inches(.6),Inches(1.75),Inches(6.1),Inches(5.0),label='Quartier résidentiel — photo illustrative',desc='Rue résidentielle de Calgary')
txt(s,Inches(7.2),Inches(1.8),Inches(5.5),Inches(1.4),'Une discipline d’épargne commune, transformée en logements locatifs détenus ensemble à Calgary.',size=18,color=CH,font=SERIF)
kpi(s,Inches(7.2),Inches(3.3),Inches(2.6),'12','membres fondateurs')
kpi(s,Inches(9.9),Inches(3.3),Inches(2.8),'1 500 $','par membre, par mois')
kpi(s,Inches(7.2),Inches(4.65),Inches(2.6),'108 000 $','capital du fonds après 12 mois')
kpi(s,Inches(9.9),Inches(4.65),Inches(2.8),'4 · 8','maisons · logements visés en 5 ans')
rect(s,Inches(7.2),Inches(6.05),Inches(5.5),Inches(.7),LG)
txt(s,Inches(7.4),Inches(6.12),Inches(5.2),Inches(.6),'Une maison par année dès l’an 2, chacune positive dès sa location. Sur 5 ans, valeur nette ≈ 1,21 fois le capital apporté (base). Rien n’est garanti.',size=11,color=CH,anchor=MSO_ANCHOR.MIDDLE)
notes(s,"La force du modèle n'est pas un rendement rapide : c'est la discipline (épargne forcée), l'effet de levier hypothécaire et le temps.\n\nObjectif retenu par les fondateurs : une maison par année. Plan A : Ndjangui 50/50 la première année, puis 100 % des 1 500 $ au fonds à partir du mois 13. Résultat (scénario de base) : achats aux mois 18, 29, 41 et 52, soit 4 bungalows à 550 000 $ avec suite légale existante (8 logements), achetés avec 30 % de mise de fonds et une remise en état de 5 000 $ ; valeur des actifs ≈ 2,47 M$, dette ≈ 1,53 M$, valeur nette du fonds ≈ 1,17 M$ pour 972 000 $ apportés (1,21x), avant impôt et frais de vente.\nScénario prudent : 1,10x. Scénario optimiste : 1,35x.\n\nPhoto : "+CREDITS['mature.jpg'])

# 3 NDJANGUI
s=base('Le Ndjangui : une tradition d’entraide mise au service d’un capital commun','Article I — De la tontine rotative',src='Mécanisme proposé par les fondateurs ; recommandations de structuration MLF I')
import math
cx,cy,R=Inches(3.6),Inches(4.35),Inches(2.15)
rect(s,cx-Inches(1.25),cy-Inches(1.25),Inches(2.5),Inches(2.5),FO,shape=MSO_SHAPE.OVAL)
txt(s,cx-Inches(1.1),cy-Inches(.75),Inches(2.2),Inches(1.5),[('18 000 $',{'size':26,'font':SERIF,'color':WH,'align':PP_ALIGN.CENTER}),('collectés chaque mois',{'size':11,'color':SAND,'align':PP_ALIGN.CENTER})],align=PP_ALIGN.CENTER)
for k in range(12):
    a=-math.pi/2+2*math.pi*k/12; x=cx+int(R*math.cos(a))-Inches(.33); y=cy+int(R*math.sin(a))-Inches(.33)
    c=rect(s,x,y,Inches(.66),Inches(.66),GO if k==0 else WH,line=GO,shape=MSO_SHAPE.OVAL)
    tf=c.text_frame; tf.text=str(k+1); p=tf.paragraphs[0]; p.alignment=PP_ALIGN.CENTER; r=p.runs[0]; r.font.size=Pt(14); r.font.bold=True; r.font.color.rgb=WH if k==0 else FO; r.font.name=SANS
txt(s,Inches(1.2),Inches(6.6),Inches(4.8),Inches(.35),'Ce mois-ci, le membre 1 reçoit l’allocation. Le rang est tiré au sort.',size=10,color=GR,italic=True,align=PP_ALIGN.CENTER)
for i,(t,b,col) in enumerate([('50 % · 9 000 $','Allocation rotative : versée chaque mois à un membre désigné. Chaque membre la reçoit une fois par cycle de 12 mois.',GO),('50 % · 9 000 $','Capital du fonds : conservé dans un compte distinct, utilisé seulement selon la politique d’investissement.',FO)]):
    y=Inches(1.9)+i*Inches(1.55)
    rect(s,Inches(7.0),y,Inches(.12),Inches(1.25),col)
    txt(s,Inches(7.3),y,Inches(5.4),Inches(1.3),[(t,{'size':20,'font':SERIF,'color':col}),(b,{'size':13})],spacing=4)
rect(s,Inches(7.0),Inches(5.15),Inches(5.75),Inches(1.65),LG)
txt(s,Inches(7.25),Inches(5.27),Inches(5.3),Inches(1.5),[('Notre recommandation',{'bold':True,'size':12,'color':FO}),('Deux conventions et deux comptes : la caisse rotative reste une entente privée entre membres ; la société ne reçoit que les 750 $ par membre destinés au capital. Une banque comprend une société immobilière ; elle ne finance pas une tontine.',{'size':12})],spacing=3)
notes(s,"Fonctionnement : 12 membres × 1 500 $ = 18 000 $ par mois. 9 000 $ vont au bénéficiaire du mois (rotation), 9 000 $ au capital du fonds.\n\nPourquoi séparer : (1) le prêteur analysera les états financiers de la société — des sorties mensuelles de 9 000 $ vers des particuliers brouilleraient le dossier ; (2) l'allocation n'est pas un revenu de la société ; (3) les règles de défaut sont différentes pour la caisse rotative (prêt implicite entre membres) et pour le capital (actions/prêts d'actionnaires).\n\nÀ valider par l'avocat : la participation à la caisse rotative et aux actions peut constituer un placement de valeurs mobilières ; la convention doit être rédigée en conséquence.")

# 4 HOW 1500 WORKS
s=base('Le chemin de vos 1 500 $ chaque mois','Article II — Des contributions',src='Vérification arithmétique : onglet « Ndjangui » du modèle Excel')
y0=Inches(1.85)
for i,(big,small) in enumerate([('12','membres'),('×',''),('1 500 $','par mois'),('=',''),('18 000 $','collectés / mois')]):
    x=[Inches(.6),Inches(1.45),Inches(2.15),Inches(4.6),Inches(5.3)][i]
    w=[Inches(.9),Inches(.6),Inches(2.4),Inches(.6),Inches(3.2)][i]
    txt(s,x,y0,w,Inches(.7),big,size=36 if big not in '×=' else 30,color=FO if big not in '×=' else GO,font=SERIF,align=PP_ALIGN.CENTER if big in '×=' else PP_ALIGN.LEFT)
    if small: txt(s,x,y0+Inches(.72),w,Inches(.3),small,size=12,color=GR)
# split bar
bx,by,bw=Inches(.6),Inches(3.25),Inches(8.9)
rect(s,bx,by,bw/2,Inches(.9),GO); rect(s,bx+bw/2,by,bw/2,Inches(.9),FO)
txt(s,bx+Inches(.2),by+Inches(.12),bw/2-Inches(.4),Inches(.7),[('9 000 $ → 1 membre',{'size':18,'bold':True,'color':WH}),('allocation rotative du mois',{'size':11,'color':WH})])
txt(s,bx+bw/2+Inches(.2),by+Inches(.12),bw/2-Inches(.4),Inches(.7),[('9 000 $ → le fonds',{'size':18,'bold':True,'color':WH}),('capital immobilier, compte distinct',{'size':11,'color':WH})])
rows=[['Sur 12 mois','Montant'],['Contribution totale d’un membre','18 000 $'],['Allocation reçue par chaque membre (une fois)','9 000 $'],['Total des contributions','216 000 $'],['Total des allocations distribuées','108 000 $'],['Capital conservé pour l’immobilier','108 000 $']]
table(s,Inches(.6),Inches(4.45),Inches(5.6),rows,[4.0,1.6],rowh=.36,size=12,hl_rows=(5,))
rect(s,Inches(6.6),Inches(4.45),Inches(6.15),Inches(2.3),WH,line=LG)
txt(s,Inches(6.85),Inches(4.58),Inches(5.7),Inches(2.1),[('Ce que l’allocation n’est pas',{'bold':True,'color':RD,'size':13}),('Les 9 000 $ ne sont pas un rendement : c’est votre propre argent, avancé ou retenu par le groupe. On continue de payer 1 500 $ par mois après l’avoir reçue.',{'size':12}),('Le vrai problème d’équité',{'bold':True,'color':FO,'size':13}),('Le membre 1 reçoit 9 000 $ après avoir versé 750 $ : il emprunte 8 250 $ sans intérêt. Le membre 12 prête 8 250 $ pendant 11 mois. Le risque de défaut repose sur les premiers bénéficiaires.',{'size':12})],spacing=3)
txt(s,Inches(9.8),Inches(3.3),Inches(3.0),Inches(.9),'Toutes les opérations ont été vérifiées : 12 × 1 500 = 18 000 ; 18 000 × 12 = 216 000 ; 9 000 × 12 = 108 000.',size=10,color=GR,italic=True)
notes(s,"Le mécanisme est arithmétiquement exact. Mais il crée une asymétrie : les premiers bénéficiaires empruntent sans intérêt au groupe, les derniers prêtent sans intérêt.\n\nAméliorations proposées sans dénaturer l'idée :\n1) Billet à ordre signé par chaque bénéficiaire pour le solde restant dû à la caisse, garanti par ses actions du fonds (droit de compensation).\n2) Prélèvements préautorisés obligatoires pour les 12 membres.\n3) Option : petite compensation (ex. 1 à 2 %) payée par les rangs 1 à 6 et versée aux rangs 7 à 12, ou ordre fixé par enchère — à décider par les membres.\n4) Option de réinvestissement volontaire : un membre peut convertir tout ou partie de son allocation en capital du fonds (plus d'actions). Si 4 membres le font, le fonds gagne 36 000 $ et accélère la première acquisition d'environ 4 mois.")

# 5 CAPITAL FORMATION
s=base('Douze mois pour réunir 108 000 $, puis 18 000 $ par mois','Article III — De la formation du capital',src='Modèle MLF I, onglets « Accumulation » et « Proj_Base » ; frais de démarrage et d’administration estimés')
cd=CategoryChartData(); cd.categories=[f'M{m}' for m in range(1,13)]
cd.add_series('Capital du fonds (cumul)',[9000*m for m in range(1,13)]); cd.add_series('Allocations versées aux membres (cumul)',[9000*m for m in range(1,13)])
gf=s.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED,Inches(.5),Inches(1.7),Inches(7.6),Inches(5.1),cd); ch=gf.chart; style_chart(ch)
ch.plots[0].series[0].format.fill.solid(); ch.plots[0].series[0].format.fill.fore_color.rgb=FO
ch.plots[0].series[1].format.fill.solid(); ch.plots[0].series[1].format.fill.fore_color.rgb=SAND
ch.plots[0].gap_width=60; ch.value_axis.has_major_gridlines=True; ch.value_axis.major_gridlines.format.line.color.rgb=LG; ch.value_axis.tick_labels.number_format='#,##0" $"'; ch.value_axis.tick_labels.number_format_is_linked=False
rows=[['Point d’étape','Capital brut','Encaisse nette*'],['Mois 1','9 000 $','−900 $'],['Mois 3','27 000 $','16 200 $'],['Mois 6','54 000 $','42 100 $'],['Mois 9','81 000 $','68 100 $'],['Mois 12','108 000 $','94 300 $'],['Mois 17 (Plan A)','198 000 $','183 500 $'],['Mois 24 (après maison 1)','324 000 $','125 200 $']]
table(s,Inches(8.4),Inches(1.75),Inches(4.35),rows,[1.65,1.35,1.35],rowh=.36,size=11,hl_rows=(5,7))
txt(s,Inches(8.4),Inches(4.75),Inches(4.35),Inches(.5),'* après 9 500 $ de frais de démarrage, 5 200 $/an d’administration et intérêts à 2,5 %. Plan A : 18 000 $/mois au fonds dès le mois 13.',size=9,color=GR,italic=True)
rect(s,Inches(8.4),Inches(5.35),Inches(4.35),Inches(1.45),FO)
txt(s,Inches(8.6),Inches(5.45),Inches(4.0),Inches(1.3),[('Constat',{'bold':True,'color':GO,'size':12}),('Une maison par année exige ≈ 192 000 $ de capital neuf chaque année (30 % de mise de fonds, frais, réserve). Le 50/50 n’en produit que 108 000 $ : dès le mois 13, les 18 000 $ vont au fonds (Plan A) — ou la contribution passe à 2 250 $ (Plan B).',{'size':12,'color':WH})],spacing=3)
notes(s,"Les deux séries sont égales par construction : la moitié des contributions sert la rotation, l'autre moitié le fonds.\n\nEncaisse nette (scénario de base) calculée dans l'onglet Proj_Base : mois 12 = 94 268 $ ; mois 24 = 200 638 $. Les valeurs intermédiaires de la table sont arrondies.\n\nOption 1 (arrêt à 12 mois) testée dans l'onglet « Option1_Condo » : achat d'un condo 2 ch. au mois 13 → il reste ≈ 23 900 $ ; le condo perd ≈ 590 $/mois et le fonds paie ≈ 433 $/mois de frais ; la réserve est épuisée en ≈ 23 mois. Conclusion : l'Option 1 n'est pas viable sans appels de fonds.")

# 6 WHAT WE CAN BUY
s=base('Quatre prix cibles mis à l’épreuve des mêmes règles','Article V — Des biens admissibles',src='Modèle MLF I, onglet « Options_prix » ; taux 4,75 %, vacance 5 %, gestion 8 %, taxe 0,66499 % ; prix et loyers estimatifs nov. 2026')
cards=[('downtown.jpg','200 000 $','Condo 1–2 ch., immeuble ancien','−222 $','46 %','+73 $','Frais de condo de 480 $ : le loyer ne suffit pas.','Immeuble de condos'),
 ('monterey.jpg','350 000 $','Condo récent ou maison en rangée','−488 $','50 %','+108 $','Le pire ratio : il faut la moitié du prix comptant.','Maisons en rangée'),
 ('skyline_nw.jpg','450 000 $','Jumelé (demi-duplex) 3 ch.','−423 $','43 %','+164 $','Un seul loyer pour une maison entière.','Maisons résidentielles'),
 ('house2.jpg','550 000 $','Bungalow avec suite légale existante','−90 $','30 %','+223 $','Deux loyers, aucun permis à obtenir : option retenue.','Bungalow')]
for i,(fn,price,t,cf20,dp,cfp,note,desc) in enumerate(cards):
    x=Inches(.6)+i*Inches(3.08); w=Inches(2.9); hl=(i==3)
    photo(s,fn,x,Inches(1.7),w,Inches(1.55),desc=desc)
    rect(s,x,Inches(3.25),w,Inches(3.5),SAND if hl else WH,line=GO if hl else LG)
    txt(s,x+Inches(.18),Inches(3.35),w-Inches(.36),Inches(.75),[(price,{'size':20,'font':SERIF,'color':FO}),(t,{'size':10.5,'color':GR})])
    for k,(lab,val,col) in enumerate([('Cash-flow / mois à 20 % de mise de fonds',cf20,RD),('Mise de fonds qui rend la maison positive',dp,CH),('Cash-flow / mois avec cette mise de fonds',cfp,FO)]):
        yy=Inches(4.18)+k*Inches(.6)
        txt(s,x+Inches(.18),yy,w-Inches(.36),Inches(.22),lab,size=8.5,color=GR)
        txt(s,x+Inches(.18),yy+Inches(.2),w-Inches(.36),Inches(.35),val,size=15,bold=True,color=col)
    txt(s,x+Inches(.18),Inches(6.0),w-Inches(.36),Inches(.7),note,size=10.5,color=CH,bold=hl)
txt(s,Inches(.6),Inches(6.8),Inches(12),Inches(.2),'Mise de fonds « positive » : celle qui donne un DSCR (NOI ÷ paiement hypothécaire) d’au moins 1,10. Photos illustratives : aucune n’est une propriété du fonds.',size=8,color=GR,italic=True)
notes(s,"Attendu que les fondateurs ont demandé d'examiner des prix cibles de 200 000 $, 350 000 $, 450 000 $ et 550 000 $, chacun a été soumis aux mêmes règles : vacance 5 %, gestion 8 %, entretien et réserve de gros travaux selon le type, taxe foncière de Calgary 0,66499 %, taux de 4,75 %, amortissement de 25 ans.\n\nConstat : une maison moins chère n'est pas une maison plus rentable. À 200 000 $ et 350 000 $, on n'achète à Calgary que des condos ou des maisons en rangée, dont les frais de copropriété (380 à 480 $/mois) absorbent le loyer. Le jumelé à 450 000 $ n'a qu'un loyer. Le bungalow à 550 000 $ avec une suite légale déjà existante encaisse deux loyers (≈ 2 350 $ + 1 550 $) et n'exige ni permis ni travaux majeurs : c'est la seule option presque à l'équilibre à 20 % (−90 $/mois) et elle devient positive à 30 % de mise de fonds (+223 $/mois, DSCR 1,10).\n\nLes montants négatifs sont affichés tels quels : ils indiquent la correction à apporter (la mise de fonds), et les dissimuler rendrait le document trompeur pour les investisseurs.")

# 7 CANADA MARKETS
s=base('Où acheter au Canada : cinq villes passées au même crible','Article IV — Du marché visé',src='RAE Edmonton (oct. 2026), SRA (sept. 2026), WRREB via nesto (sept. 2026), CREB (oct. 2026), liv.rent, rentals.ca, SCHL ; modèle MLF I, onglet « Villes »')
rows=[['Ville','Prix (2 logements)','Loyers / mois','Rendement brut','Cap rate','Cash-flow à 20 %','Mise de fonds DSCR 1,10','Cash-flow à cette mise','Maisons en 5 ans','Gain / membre / mois'],
['Calgary (AB)','550 000 $','3 900 $','8,5 %','5,3 %','−90 $','30 %','+223 $','4','282 $'],
['Edmonton (AB)','450 000 $','3 300 $','8,8 %','5,0 %','−175 $','34 %','+182 $','5','201 $'],
['Saskatoon (SK)','420 000 $','3 150 $','9,0 %','4,9 %','−190 $','35 %','+168 $','5','207 $'],
['Regina (SK)','350 000 $','2 850 $','9,8 %','5,3 %','−55 $','30 %','+144 $','5','179 $'],
['Winnipeg (MB)','400 000 $','3 100 $','9,3 %','5,1 %','−118 $','32 %','+155 $','5','178 $'],
['Calgary + Edmonton','alternance','—','—','—','—','30–34 %','+182 à +223 $','4','258 $']]
table(s,Inches(.6),Inches(1.7),Inches(12.15),rows,[1.85,1.3,1.05,1.05,0.9,1.15,1.35,1.4,1.0,1.1],rowh=.46,size=11,hl_rows=(1,),first_bold=True)
rect(s,Inches(.6),Inches(5.1),Inches(12.15),Inches(1.75),LG)
txt(s,Inches(.85),Inches(5.2),Inches(11.7),Inches(1.6),[('Constat et résolution',{'bold':True,'color':FO,'size':13}),('Les villes des Prairies offrent des loyers plus élevés par rapport au prix (rendement brut de 8,8 % à 9,8 %), mais leurs taxes foncières plus lourdes ramènent le rendement net près de 5 %, comme à Calgary. Elles permettent toutefois d’acheter une maison de plus en cinq ans. Il est résolu de commencer par Calgary, puis d’ajouter Edmonton (même province, même droit locatif, aucun enregistrement extraprovincial) ; Regina reste l’option de réserve si les prix albertains montent.',{'size':11.5})],spacing=3)
notes(s,"Attendu que les fondateurs ont autorisé l'acquisition partout au Canada, cinq marchés ont été comparés avec la même maison type à deux logements (bungalow avec suite ou duplex), la même méthode et une remise en état de 5 000 $.\n\nDonnées (estimations, novembre 2026) :\n• Calgary : CREB oct. 2026 ; loyers 2 350 $ + 1 550 $ ; taxe 0,665 %.\n• Edmonton : RAE oct. 2026 — référence composite 417 200 $, détachée moyenne 550 510 $, jumelée 410 683 $ ; 2 ch. ≈ 1 634 $ (rentals.ca, mars 2026) ; suites de sous-sol 2 ch. 1 250–1 400 $ ; taxe ≈ 1,03 % (municipal 0,774 % + part provinciale).\n• Saskatoon : référence 439 600 $ (SRA, sept. 2026) ; taxe ≈ 1,2 % (estimation).\n• Regina : référence 343 900 $ (SRA, sept. 2026) ; taxe ≈ 1,3 % (estimation).\n• Winnipeg : maison unifamiliale 413 600 $ (WRREB, sept. 2026) ; 2 ch. 1 764 $ (sept. 2026) ; taxe ≈ 1,2 % (estimation) ; taxe de mutation provinciale incluse dans les frais de clôture ; loyers encadrés (ligne directrice 1,8 % en 2026).\n\nLes loyers ont été relevés en passant à des immeubles à deux logements, pas en gonflant les hypothèses : chaque loyer reste dans la fourchette observée sur le marché. Hors Alberta, la société doit s'enregistrer comme société extraprovinciale et respecter la loi locale sur la location résidentielle. Le Nouveau-Brunswick et le nord de l'Ontario n'ont pas été retenus faute de données de loyers fiables et à jour ; ils pourront être étudiés plus tard.")

# 8 STRATEGY
s=base('Sur cinq ans, l’option à 550 000 $ crée le plus de valeur','Article VI — De la politique d’investissement',src='Modèle MLF I, onglet « Options_prix » (résultats du moteur de simulation), scénario de base, Plan A')
rows=[['Prix cible','Mise de fonds','Maisons en 5 ans','Mois d’achat','Cash-flow / maison / mois','Valeur nette an 5','Gain / membre / mois*'],
['200 000 $','46 %','5','13 · 23 · 33 · 43 · 53','+73 $','1 027 000 $','77 $'],
['350 000 $','50 %','4','18 · 29 · 41 · 52','+108 $','1 056 000 $','116 $'],
['450 000 $','43 %','4','19 · 32 · 44 · 57','+164 $','1 093 000 $','168 $'],
['550 000 $ (retenue)','30 %','4','18 · 29 · 41 · 52','+223 $','1 175 000 $','282 $']]
table(s,Inches(.6),Inches(1.75),Inches(12.15),rows,[2.3,1.3,1.5,2.35,1.9,1.6,1.2],rowh=.5,size=12.5,hl_rows=(4,),first_bold=True)
txt(s,Inches(.6),Inches(4.35),Inches(12.1),Inches(.3),'* hausse de la valeur nette du fonds au-delà du capital apporté, divisée entre 12 membres et sur 60 mois. Valeur non versée en argent, non garantie, avant impôt et frais de vente.',size=9.5,color=GR,italic=True)
rect(s,Inches(.6),Inches(4.8),Inches(12.15),Inches(2.05),LG)
txt(s,Inches(.85),Inches(4.92),Inches(11.7),Inches(1.9),[('Il est résolu ce qui suit',{'bold':True,'color':FO,'size':14}),('1. Le fonds n’acquiert que des maisons comportant une suite secondaire déjà légale et inscrite, au prix maximal de 550 000 $, dans des quartiers établis de Calgary.',{'size':12}),('2. La mise de fonds est fixée à 30 % du prix, de sorte que chaque maison dégage un cash-flow positif dès sa mise en location (DSCR d’au moins 1,10).',{'size':12}),('3. Aucun condo n’est acquis pendant la phase pilote ; aucune acquisition n’a lieu si la réserve de six mois n’est pas constituée.',{'size':12})],spacing=3)
notes(s,"Les quatre options ont été simulées sur 60 mois avec le même plan de financement (Plan A : 9 000 $/mois au fonds la première année, 18 000 $/mois ensuite), la même règle d'achat (au plus une maison tous les 10 mois, réserve de six mois par maison) et la mise de fonds qui rend chaque maison positive.\n\nPourquoi le 550 000 $ l'emporte : il exige à peine plus de capital par maison que le 350 000 $ (≈ 192 000 $ contre ≈ 194 000 $) mais encaisse presque le double de loyer, et il prend de la valeur comme une maison individuelle plutôt que comme un condo.\n\nÀ 20 % de mise de fonds, on achèterait une maison de plus (5 au lieu de 4) et la valeur nette serait légèrement plus élevée (≈ 1 208 000 $), mais chaque maison serait déficitaire et le portefeuille afficherait des pertes de trésorerie pendant 5 ans. Nous recommandons la structure à 30 %, qui est plus robuste et plus simple à financer.\n\nÀ un taux de 5,5 % (scénario prudent), même la structure à 30 % redevient à l'équilibre (−21 $/mois par maison) : la clause de réserve protège le fonds dans ce cas.")

# 9 FIRST ACQUISITION
s=base('La première maison, du compromis d’achat à la remise des clés','Article VII — De la première acquisition',src='Modèle MLF I, onglet « Acquisition_1 » ; exemple illustratif, aucune propriété identifiée à ce jour')
rows=[['Budget d’acquisition (scénario de base)','Montant'],['Prix d’achat','550 000 $'],['Hypothèque (70 %)','385 000 $'],['Mise de fonds (30 %)','165 000 $'],['Frais juridiques','1 800 $'],['Inspection (incl. électricité, plomberie)','900 $'],['Évaluation','600 $'],['Enregistrement du titre et de l’hypothèque','2 400 $'],['Assurance pendant la remise en état','600 $'],['Remise en état initiale (budget réduit de moitié)','5 000 $'],['Réserve (6 mois de paiements, taxes, assurance)','16 000 $'],['Capital total requis du fonds','192 300 $']]
table(s,Inches(.6),Inches(1.75),Inches(6.5),rows,[4.8,1.7],rowh=.4,size=12,hl_rows=(11,))
photo(s,'mature.jpg',Inches(7.4),Inches(1.75),Inches(5.35),Inches(2.55),label='Photo illustrative — n’est pas une propriété du fonds',desc='Bungalow avec suite')
for i,(b,sm) in enumerate([('570 000 $','valeur estimée après remise en état'),('185 000 $','équité dès l’achat'),('3 900 $','loyers / mois (2 350 + 1 550)'),('≈ 8 300 $','capital remboursé la 1re année')]):
    x=Inches(7.4)+(i%2)*Inches(2.75); y=Inches(4.5)+(i//2)*Inches(1.15)
    kpi(s,x,y,Inches(2.6),b,sm,bigsize=24)
txt(s,Inches(7.4),Inches(6.75),Inches(5.4),Inches(.3),'Vers le mois 18, puis une maison par année : mois 29, 41 et 52.',size=10,color=GR,italic=True)
notes(s,"Le récit de la première acquisition. Au mois 14, le comité d'investissement obtient une pré-approbation écrite. Entre les mois 14 et 18, il visite les bungalows de quartiers établis dont la suite secondaire figure déjà au registre des suites de la Ville de Calgary. Il présente une offre d'achat conditionnelle (financement, inspection, examen du titre et des baux en cours, 10 à 15 jours). Les membres approuvent l'acquisition aux deux tiers. L'avocat du fonds procède à la clôture et à l'enregistrement au Land Titles Office ; l'Alberta ne perçoit aucune taxe de mutation. La maison est remise en état et louée dans les deux mois.\n\nÀ vérifier avant l'offre : inscription de la suite au registre de la Ville, conformité incendie et séparation, issues, chauffage et compteurs, baux existants et dépôts de garantie, historique des loyers.\n\nScénario prudent : 194 300 $ requis (dépassement de 20 % sur la remise en état). La remise en état a été réduite de moitié (5 000 $) à la demande des fondateurs : c'est possible parce que la suite est déjà légale, mais une inspection défavorable peut l'augmenter.")

# 10 PROPERTY CASH FLOW
s=base('Chaque mois, la maison paie ses frais et dégage un surplus','Article VIII — De l’exploitation',src='Modèle MLF I, onglets « Acquisition_1 » et « Options_prix »')
cats=['+ Loyers bruts','− Vacance (5 %)','− Taxes foncières','− Assurance','− Services publics','− Gestion (8 %)','− Entretien (5 %)','− Réserve travaux (4 %)','= NOI','− Hypothèque (4,75 %)','= Cash-flow net']
vals=[3900,195,305,180,150,312,195,156,2407,2185,223]
cd=CategoryChartData(); cd.categories=cats; cd.add_series('$ / mois',vals)
gf=s.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED,Inches(.5),Inches(1.7),Inches(7.3),Inches(5.2),cd); ch=gf.chart; style_chart(ch,legend=False,size=11)
pl=ch.plots[0]; pl.gap_width=35; pl.has_data_labels=True; pl.data_labels.number_format='#,##0" $"'; pl.data_labels.number_format_is_linked=False; pl.data_labels.font.size=Pt(10)
from pptx.enum.chart import XL_TICK_LABEL_POSITION
ch.category_axis.reverse_order=True; ch.category_axis.tick_label_position=XL_TICK_LABEL_POSITION.LOW; ch.value_axis.visible=False; ch.value_axis.has_major_gridlines=False
ser=pl.series[0]; ser.invert_if_negative=False
for idx,v in enumerate(vals):
    pt=ser.points[idx]; pt.format.fill.solid(); pt.format.fill.fore_color.rgb= FO if idx in (0,8,10) else SAND
rows=[['Indicateur','Prudent','Base','Optim.'],['Taux','5,50 %','4,75 %','4,25 %'],['Cash-flow / mois','−21 $','+223 $','+408 $'],['DSCR','0,99','1,10','1,20'],['Cap rate (coût total)','5,0 %','5,2 %','5,3 %'],['Rendement brut','8,4 %','8,4 %','8,4 %'],['Cash-on-cash','−0,1 %','+1,4 %','+2,5 %']]
table(s,Inches(8.1),Inches(1.75),Inches(4.65),rows,[1.95,0.9,0.9,0.9],rowh=.37,size=11.5,hl_rows=(2,))
rect(s,Inches(8.1),Inches(4.6),Inches(4.65),Inches(2.25),FO)
txt(s,Inches(8.3),Inches(4.7),Inches(4.3),Inches(2.1),[('Ce qui rend la maison positive',{'bold':True,'color':GO,'size':12}),('• Deux loyers sous un même toit',{}),('• Une suite déjà légale : aucun délai de permis',{}),('• 30 % de mise de fonds au lieu de 20 %',{}),('• À 5,5 %, la maison revient à l’équilibre : la réserve couvre l’écart',{})],size=11.5,color=WH,spacing=2)
notes(s,"Avec 30 % de mise de fonds, chaque maison dégage environ 223 $ par mois après hypothèque dans le scénario de base. Le surplus reste dans le fonds et s'ajoute à la réserve et aux prochaines mises de fonds.\n\nLe rendement d'une maison vient de trois sources : (1) le cash-flow (≈ 2 700 $/an), (2) le remboursement du capital hypothécaire par les locataires (≈ 8 300 $/an la première année), (3) l'appréciation éventuelle, qui n'est pas garantie.\n\nDans le scénario prudent (taux de 5,5 %, vacance de 7 %), la maison est à −21 $/mois, soit à l'équilibre. Nous l'indiquons parce qu'un document destiné à des investisseurs doit présenter les scénarios défavorables ; c'est aussi ce qui protège les administrateurs en cas de litige.")

# 11 FINANCING
s=base('Le financement : ce que les prêteurs offrent, et à quel prix','Article IX — Du financement',src='Banque du Canada (taux directeur 2,50 % au 28 oct. 2026, via Ratehub) ; Ratehub et nesto (sept. 2026) ; fiches SCHL Income Property. Fourchettes indicatives, non garanties.')
rows=[['Type de financement','Mise de fonds','Taux indicatif*','Durée / terme','Avantages','Inconvénients'],
['Hypothèque conventionnelle locative (particuliers)','20 % min.','≈ 4,4–5,0 %','Terme 1–5 ans ; amort. 25–30 ans','Meilleur taux non assuré','Les membres empruntent personnellement ; test de résistance'],
['SCHL Income Property (2–4 logements)','20 % min.','Taux assuré + prime 2,90 %','Amort. 25 ans','Taux plus bas ; adapté à une maison + suite','Prix < 1 M$ ; pointage 680 ; offre selon le prêteur'],
['Hypothèque à une société (résidentielle)','20–35 %','≈ 4,8–5,8 %','Terme 1–5 ans','Actif dans la société','Garanties personnelles quasi certaines'],
['Financement commercial (5 logements et +)','25–35 %','≈ 5,5–7,0 %','Terme 1–10 ans','Basé sur le revenu de l’immeuble','DSCR ≥ 1,20 exigé ; hors de portée au départ'],
['Prêteur alternatif (B)','20–35 %','≈ 6–8 %','1–2 ans','Plus souple sur les revenus','Frais de dossier ; à refinancer ensuite'],
['Prêt privé / prêt relais (bridge)','25–35 %','≈ 8–12 % + 1–3 % de frais','6–24 mois','Rapide, pour les travaux','Coûteux ; risque si la sortie échoue'],
['Marge de crédit / refinancement','Équité existante','Préférentiel + 0,5–2 %','Ouvert / selon le terme','Récupère de l’équité','Dépend de l’évaluation ; jamais garanti']]
table(s,Inches(.6),Inches(1.7),Inches(12.15),rows,[2.75,1.25,1.8,1.95,2.1,2.3],rowh=.56,size=10.5,first_bold=True)
txt(s,Inches(.6),Inches(6.35),Inches(12.1),Inches(.6),'* Repères de marché : meilleurs taux fixes 5 ans assurés ≈ 4,09–4,39 % (sept. 2026). Les prêts locatifs, non assurés ou à des sociétés se négocient au-dessus. Taux à confirmer auprès de 3 prêteurs et d’un courtier au moment de la demande. Ce ne sont pas des offres.',size=10,color=GR,italic=True)
notes(s,"Différences par type d'emprunteur :\n• Particulier : qualification sur revenus personnels (ATD/ABD), test de résistance (taux contractuel + 2 % ou 5,25 %, le plus élevé, pour les prêts non assurés).\n• Société propriétaire : la banque analyse la société ET exige des garanties personnelles d'administrateurs/actionnaires ; une société nouvelle n'a pas d'historique.\n• Immeuble locatif 1–4 logements : financement résidentiel, une partie des loyers est prise en compte (compensation ou ajout de 50 % à 80 % des loyers selon le prêteur).\n• 5 logements et plus : financement commercial, axé sur le DSCR (souvent ≥ 1,20 au taux de qualification) ; SCHL MLI Select possible plus tard.\n• Groupe d'investisseurs : la banque ne finance pas un groupe informel ; elle finance une entité juridique et des garants identifiés.\n\nSCHL Income Property (fiches 2021–2024, à revérifier) : 2 à 4 logements, mise de fonds minimale 20 %, prix ou valeur après travaux < 1 M$, au moins un emprunteur ou garant avec pointage ≥ 680, primes 1,45 % (≤ 65 % RPV), 2,00 % (65–75 %), 2,90 % (75–80 %).")

# 12 LOAN QUALIFICATION
s=base('Ce que le prêteur exigera avant de signer','Article X — Des conditions du prêt',src='Pratiques de prêt canadiennes ; ligne directrice B-20 du BSIF (test de résistance) ; fiches SCHL')
cols=[('Profil des emprunteurs et garants',['Pointage de crédit : 680+ au minimum pour au moins un emprunteur (SCHL) ; 700+ préférable','Revenus stables : 2 ans de T4 / avis de cotisation ; 2–3 ans pour les travailleurs autonomes','Ratios d’endettement personnels sous les seuils du prêteur, après le test de résistance','Actifs, dettes existantes, autres propriétés et historique bancaire de 90 jours','Mise de fonds prouvée : relevés de 90 jours ; source vérifiable']),
 ('Documents de la société',['Statuts, règlements, registre des actionnaires et des administrateurs','Résolution du conseil autorisant l’emprunt et les garanties','Convention unanime des actionnaires','États financiers (ou avis au lecteur) et relevés bancaires de la société','Plan d’affaires et politique d’investissement']),
 ('Documents de la propriété',['Contrat d’achat accepté','Évaluation par un évaluateur agréé par le prêteur','Rapport d’inspection et estimations des travaux','Loyers projetés ou baux signés ; permis de la suite','Assurance propriétaire-bailleur confirmée'])]
for i,(t,items) in enumerate(cols):
    x=Inches(.6)+i*Inches(4.1)
    rect(s,x,Inches(1.75),Inches(3.9),Inches(.5),FO); txt(s,x+Inches(.18),Inches(1.75),Inches(3.6),Inches(.5),t,size=13,bold=True,color=WH,anchor=MSO_ANCHOR.MIDDLE)
    rect(s,x,Inches(2.25),Inches(3.9),Inches(2.95),WH,line=LG)
    txt(s,x+Inches(.2),Inches(2.38),Inches(3.5),Inches(2.8),['• '+it for it in items],size=11,spacing=5)
rect(s,Inches(.6),Inches(5.4),Inches(12.15),Inches(1.45),CH)
txt(s,Inches(.85),Inches(5.5),Inches(11.7),Inches(1.3),[('La réalité',{'bold':True,'color':GO,'size':13}),('Une société nouvelle ne se qualifie pas seule : 3 ou 4 membres garants à revenus solides seront exigés. Aucune banque ne financera la tontine. Avec une maison par année, la dette atteint ≈ 1,5 M$ à l’an 5 : la capacité d’emprunt des garants devient la vraie limite. Prévoir un prêteur de portefeuille dès la 3e maison.',{'size':12,'color':WH})],spacing=3)
notes(s,"Garanties personnelles : presque toujours exigées pour une société sans historique. Risques pour les garants : responsabilité pour la totalité du prêt (garantie solidaire, habituellement), impact sur leur capacité d'emprunt personnelle (la dette garantie peut être prise en compte par leur propre banque).\n\nMesures proposées :\n• Identifier dès maintenant les membres prêts à garantir et faire une pré-qualification confidentielle par un courtier.\n• Compensation des garants (ex. frais de garantie annuels de 0,5 % à 1 % du prêt garanti, ou actions privilégiées) — à décider par les membres.\n• Convention d'indemnisation : les autres membres s'engagent à indemniser proportionnellement les garants.\n• Garantie limitée à un montant plutôt qu'illimitée, si le prêteur l'accepte.")

# 13 CORPORATE STRUCTURE
s=base('Une société albertaine, des conventions écrites, des responsabilités limitées','Article XI — De la structure juridique',src='Analyse préliminaire — à valider par un avocat en droit des sociétés et en valeurs mobilières (Alberta) et par un fiscaliste')
def box(x,y,w,h,t,sub,fill=WH,tc=CH,line=FO):
    rect(s,x,y,w,h,fill,line=line); txt(s,x+Inches(.12),y+Inches(.08),w-Inches(.24),h-Inches(.16),[(t,{'bold':True,'size':12.5,'color':tc,'align':PP_ALIGN.CENTER}),(sub,{'size':10,'color':tc if fill!=WH else GR,'align':PP_ALIGN.CENTER})],anchor=MSO_ANCHOR.MIDDLE)
def line(x1,y1,x2,y2,dash=False):
    c=s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT,x1,y1,x2,y2); c.line.color.rgb=GO; c.line.width=Pt(1.5)
    if dash: c.line.dash_style=4
box(Inches(3.2),Inches(1.7),Inches(3.4),Inches(.8),'12 membres fondateurs','actionnaires à parts égales',fill=FO,tc=WH)
box(Inches(.6),Inches(3.05),Inches(2.7),Inches(1.0),'Convention Ndjangui','entente privée · compte rotatif distinct')
box(Inches(3.6),Inches(3.05),Inches(2.6),Inches(1.0),'MLF Holdings Ltd.','société albertaine · convention unanime des actionnaires',fill=SAND)
box(Inches(6.5),Inches(3.05),Inches(1.9),Inches(1.0),'Prêteur','hypothèque · garanties')
box(Inches(2.4),Inches(4.6),Inches(2.3),Inches(.9),'Maison no 1','détenue par la société (ou PropCo 1)')
box(Inches(5.0),Inches(4.6),Inches(2.3),Inches(.9),'Maisons 2, 3, 4','une PropCo par maison (ou regroupées)',line=GO)
box(Inches(1.0),Inches(5.9),Inches(3.0),Inches(.85),'Gestionnaire immobilier','contrat externe')
box(Inches(4.4),Inches(5.9),Inches(3.0),Inches(.85),'Comptable externe','états financiers · T2 · rapports')
line(Inches(4.9),Inches(2.5),Inches(1.95),Inches(3.05)); line(Inches(4.9),Inches(2.5),Inches(4.9),Inches(3.05)); line(Inches(6.2),Inches(3.55),Inches(6.5),Inches(3.55))
line(Inches(4.9),Inches(4.05),Inches(3.55),Inches(4.6)); line(Inches(4.9),Inches(4.05),Inches(6.15),Inches(4.6),dash=True)
line(Inches(3.55),Inches(5.5),Inches(2.5),Inches(5.9)); line(Inches(4.9),Inches(5.5),Inches(5.9),Inches(5.9))
rows=[['Option','Pour un pilote de 12','Pourquoi'],['1 · Société albertaine','Recommandée','Responsabilité limitée, simple, finançable, ~2–5 k$/an'],['2 · Holdco + PropCo','Dès la 2e propriété','Isole chaque actif ; plus de frais'],['3 · Société en commandite','Plus tard','Utile pour de nouveaux investisseurs passifs'],['4 · Fonds privé','Non','Régime des fonds d’investissement, gestionnaire inscrit']]
table(s,Inches(8.75),Inches(1.7),Inches(4.0),rows,[1.35,1.05,1.6],rowh=.62,size=9.5,first_bold=True,hl_rows=(1,))
rect(s,Inches(8.75),Inches(5.0),Inches(4.0),Inches(1.85),LG)
txt(s,Inches(8.92),Inches(5.08),Inches(3.7),Inches(1.75),[('Points d’attention',{'bold':True,'color':RD,'size':11.5}),('• Le mot « Fund » peut laisser croire à un fonds réglementé : dénomination légale suggérée sans « Fund ».',{}),('• Vendre des actions à 12 personnes est un placement de valeurs mobilières : dispense requise (art. 2.4 ou 2.5 du Règlement 45-106).',{}),('• Revenu locatif passif imposé ≈ 46,7 % dans la société, dont une partie remboursable.',{})],size=10,spacing=2)
notes(s,"Comparatif détaillé :\n1) Société albertaine (ABCA) : responsabilité limitée des actionnaires (sauf garanties personnelles et responsabilité des administrateurs) ; constitution ≈ 1 500–3 000 $ avec avocat, convention unanime ≈ 3 000–7 000 $ ; frais annuels (rapport annuel, comptabilité, T2) ≈ 2 500–5 000 $. Facile d'ajouter des propriétés ; nouveaux investisseurs possibles par émission d'actions (dispense requise).\n2) Holdco + PropCo : chaque propriété dans sa société (ou en fiducie de prête-nom) : isole les risques et facilite une vente ou un refinancement ; coûts annuels supplémentaires par société.\n3) Société en commandite (GP + LP) : transparence fiscale (pertes aux associés), mais complexité et coûts plus élevés ; responsabilité limitée des commanditaires perdue s'ils participent à la gestion — problème pour 12 membres actifs.\n4) Structure de fonds privé : déclencherait probablement le régime des fonds d'investissement et l'inscription d'un gestionnaire ; disproportionné.\n\nValeurs mobilières (Alberta, Règlement 45-106) : dispense d'émetteur fermé (art. 2.4) — nombre limité de porteurs, restrictions de transfert dans les statuts, porteurs appartenant aux catégories prescrites (administrateurs, parents, amis proches, associés proches, investisseurs qualifiés, personnes qui ne sont pas « le public »). Elle ne s'applique pas à un « fonds d'investissement » : autre raison de ne pas se présenter comme un fonds. Alternative : dispense famille, amis et associés (art. 2.5), qui peut exiger un rapport de placement. L'avocat doit confirmer la dispense applicable à chaque membre AVANT d'accepter des fonds.\n\nFiscalité (à confirmer par fiscaliste) : revenu de placement d'une SPCC en Alberta imposé ≈ 46,7 % dont ≈ 30,7 % remboursable lors du versement de dividendes imposables ; déduction pour amortissement et récupération ; les allocations rotatives ne sont généralement pas un revenu (remboursement/avance de son propre argent) — à documenter comme prêts entre membres. Contributions au fonds : actions ordinaires nominales + prêts d'actionnaires ou actions privilégiées — choix à faire avec le fiscaliste (les prêteurs exigent souvent une subordination des prêts d'actionnaires).")

# 14 GOVERNANCE
s=base('Chacun a une voix ; personne ne signe seul','Article XIII — De la gouvernance',src='Proposition MLF I — à intégrer dans la convention unanime des actionnaires')
box(Inches(.6),Inches(1.75),Inches(5.6),Inches(.7),'Assemblée des 12 membres','1 membre = 1 voix · assemblée annuelle + au besoin',fill=FO,tc=WH)
box(Inches(1.6),Inches(2.75),Inches(3.6),Inches(.7),'Conseil d’administration (5)','élu pour 2 ans · réunion mensuelle',fill=SAND)
for i,(t,sub) in enumerate([('Président','préside, représente'),('Trésorier','comptes, rapports mensuels'),('Secrétaire','procès-verbaux, registres')]):
    box(Inches(.6)+i*Inches(1.9),Inches(3.75),Inches(1.8),Inches(.8),t,sub)
box(Inches(.6),Inches(4.85),Inches(2.7),Inches(.8),'Comité d’investissement (3)','analyse et recommande les achats')
box(Inches(3.5),Inches(4.85),Inches(2.7),Inches(.8),'Gestionnaire externe','locataires, loyers, entretien')
rect(s,Inches(.6),Inches(5.95),Inches(5.6),Inches(.9),LG)
txt(s,Inches(.8),Inches(6.0),Inches(5.3),Inches(.85),[('Contrôles',{'bold':True,'color':FO,'size':11}),('Double signature au-delà de 2 500 $ · rapport financier mensuel aux 12 · examen annuel par un CPA · aucun prêt aux membres.',{'size':10.5})],spacing=2)
rows=[['Décision','Qui décide','Seuil'],['Opérations courantes','Gestionnaire / trésorier','≤ 2 500 $'],['Dépenses de 2 500 $ à 15 000 $','Conseil','Majorité + 2 signatures'],['Travaux de plus de 15 000 $','Conseil + avis du comité','Majorité des 2/3 du conseil'],['Acquisition','Membres, sur recommandation du comité','2/3 des membres'],['Vente','Membres','2/3 des membres'],['Refinancement','Membres','2/3 des membres'],['Entrée d’un nouvel investisseur','Membres','75 %'],['Retrait d’un membre','Procédure de la convention','Conseil + rachat'],['Défaut de paiement','Procédure automatique','Conseil constate'],['Changement de stratégie ou dissolution','Membres','75 % (ou unanimité)']]
table(s,Inches(6.5),Inches(1.75),Inches(6.25),rows,[2.55,2.15,1.55],rowh=.46,size=10.5,first_bold=True)
notes(s,"Gestion immobilière — recommandation : gestion EXTERNE pour les premières acquisitions.\n• Interne : économise ≈ 8–10 % des loyers (≈ 330–410 $/mois) mais repose sur la disponibilité bénévole d'un membre, crée des conflits (qui fait quoi, qui est payé), et expose les membres à des erreurs juridiques (Residential Tenancies Act de l'Alberta, dépôts de garantie, avis).\n• Externe : ≈ 8–10 % des loyers encaissés + frais de location (souvent 50 % à 100 % d'un mois de loyer) ; sélection des locataires, inspections, conformité, disponibilité 24 h/24.\n• Le conseil reste responsable : appel d'offres auprès de 3 gestionnaires, contrat avec indicateurs (vacance, délais d'entretien, rapports mensuels).\n\nRègles de transparence : accès en lecture au compte bancaire pour tous les membres ; tableau de bord mensuel (contributions reçues, retards, encaisse, cash-flow par propriété) ; registre des conflits d'intérêts (aucun membre ne peut vendre une propriété au fonds ou y faire des travaux rémunérés sans vote et sans 2 soumissions indépendantes).")

# 15 RISK
s=base('Les risques connus, et la réponse prévue à chacun','Article XIV — Des facteurs de risque',src='Évaluation MLF I ; probabilité et impact qualitatifs')
risks=[('Défaut de paiement d’un membre',3,3,'Prélèvement préautorisé, billet à ordre, compensation sur les actions'),('Départ d’un membre',2,2,'Préavis de 6 mois, rachat à la valeur comptable moins 10–20 %'),('Conflit entre investisseurs',2,3,'Convention unanime, médiation puis arbitrage'),('Refus de financement',3,3,'Pré-approbation, 3–4 garants, prêteur de portefeuille dès la 3e maison'),('Hausse des taux',2,3,'Terme fixe 5 ans, test à +1,5 %, réserve'),('Baisse des prix',2,2,'Achat sous le marché, horizon de 10 ans, pas de vente forcée'),('Vacance locative',2,2,'Deux unités, loyers au marché, gestionnaire'),('Locataire mauvais payeur',2,2,'Sélection rigoureuse, dépôt, assurance loyers'),('Réparations imprévues',3,2,'Inspection, réserve de 4 % + 6 mois'),('Dépassement de budget',3,2,'Prix fixe, contingence de 20 %, 3 soumissions'),('Problème juridique',1,3,'Avocat dès le départ, permis, assurance'),('Problème de copropriété',2,2,'Éviter les condos ; sinon lire l’état certifié'),('Mauvaise gestion',2,3,'Double signature, rapports mensuels, audit annuel'),('Manque de liquidité',2,3,'Contributions continues, réserve minimale de 6 mois'),('Rythme d’achat trop rapide',2,3,'Déclencheur de réserve obligatoire ; on saute une année au besoin')]
gx,gy,cw,chh=Inches(.9),Inches(1.95),Inches(1.55),Inches(1.4)
colors={(1,1):'E3EBDF',(1,2):'E3EBDF',(2,1):'E3EBDF',(1,3):'F1E3C6',(2,2):'F1E3C6',(3,1):'F1E3C6',(2,3):'E9C2B4',(3,2):'E9C2B4',(3,3):'D79A8A'}
for p in (1,2,3):
    for im in (1,2,3):
        x=gx+(im-1)*cw; y=gy+(3-p)*chh
        rect(s,x,y,cw-Inches(.05),chh-Inches(.05),RGBColor.from_string(colors[(p,im)]))
placed={}
for n,(name,p,im,mit) in enumerate(risks,1):
    k=placed.get((p,im),0); placed[(p,im)]=k+1
    x=gx+(im-1)*cw+Inches(.12)+(k%3)*Inches(.47); y=gy+(3-p)*chh+Inches(.15)+(k//3)*Inches(.45)
    c=rect(s,x,y,Inches(.4),Inches(.4),CH,shape=MSO_SHAPE.OVAL); tf=c.text_frame; tf.margin_left=tf.margin_right=0; tf.text=str(n); pp=tf.paragraphs[0]; pp.alignment=PP_ALIGN.CENTER; r=pp.runs[0]; r.font.size=Pt(10); r.font.bold=True; r.font.color.rgb=WH
txt(s,gx,gy+3*chh+Inches(.05),3*cw,Inches(.3),'IMPACT  →   faible · moyen · élevé',size=10,color=GR,bold=True,align=PP_ALIGN.CENTER)
tb=txt(s,Inches(.35),gy+Inches(1.2),Inches(.45),Inches(2),'PROBABILITÉ',size=10,color=GR,bold=True); tb.rotation=-90
rows=[['#','Risque','Mesure d’atténuation']]+[[str(n),r[0],r[3]] for n,r in enumerate(risks,1)]
table(s,Inches(5.75),Inches(1.7),Inches(7.0),rows,[0.35,2.45,4.2],rowh=.33,size=9.5)
notes(s,"Mesures transversales :\n• Fonds de réserve : 6 mois de paiements, taxes et assurance par propriété + réserve de 4 % des loyers pour les gros travaux.\n• Assurance : propriétaire-bailleur (incendie, responsabilité civile ≥ 2 M$, perte de loyers), assurance chantier pendant les travaux, assurance responsabilité des administrateurs (A&D).\n• Limites d'endettement : RPV maximal de 80 % à l'achat ; aucun prêt privé pour la mise de fonds ; DSCR projeté ≥ 1,10 au taux du marché.\n• Politique de distribution : aucune distribution aux membres avant que la réserve cible soit atteinte et que 2 propriétés soient stabilisées ; ensuite au plus 50 % du cash-flow libre.\n• Plan de sortie : horizon de 10 ans ; à l'an 10, vote sur la vente, le refinancement ou la poursuite ; droit de premier refus entre membres pour les actions.\n• Pénalités : des frais de retard raisonnables (ex. 50 $ + intérêt au taux préférentiel + 2 %) ; une pénalité disproportionnée pourrait être inopposable en droit canadien — à faire valider par l'avocat.")

# 16 ROADMAP
s=base('Cinq années, quatre maisons, une étape à la fois','Article XV — Du calendrier d’exécution',src='Calendrier indicatif, scénario de base ; acquisitions conditionnelles aux déclencheurs')
tx0,tw=Inches(3.3),Inches(9.4); months=63
def mx(m): return tx0+int(tw*(m+3)/months)
for yr in range(0,6):
    x=mx(yr*12); c=s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT,x,Inches(1.8),x,Inches(6.2)); c.line.color.rgb=LG
    txt(s,x+Inches(.05),Inches(1.7),Inches(1),Inches(.25),'Départ' if yr==0 else f'An {yr}',size=10,color=GR,bold=True)
phases=[('1 · Organisation','avocat, société, comptes, convention',[(-3,0)],GO),('2 · Ndjangui (cycle 1)','50/50, rotation, rapports mensuels',[(0,12)],FO),('3 · Capital 100 % au fonds','18 000 $/mois dès le mois 13',[(12,60)],FO),('4 · Recherche et financement','quartiers, loyers, pré-approbation',[(12,18),(23,29),(35,41),(46,52)],SAND),('5 · Acquisition et location','offre, clôture, remise en état',[(18,20),(29,31),(41,43),(52,54)],GO),('6 · Exploitation','location, gestion, suivi',[(20,60)],FO)]
for i,(t,sub,segs,col) in enumerate(phases):
    y=Inches(2.1)+i*Inches(.68)
    txt(s,Inches(.6),y,Inches(2.6),Inches(.6),[(t,{'bold':True,'size':12,'color':CH}),(sub,{'size':9.5,'color':GR})])
    for a,b in segs: rect(s,mx(a),y+Inches(.08),max(mx(b)-mx(a),Inches(.15)),Inches(.36),col,shape=MSO_SHAPE.ROUNDED_RECTANGLE)
for j,(m,t) in enumerate([(0,'1er dollar'),(12,'Fin du Ndjangui'),(18,'Maison 1'),(29,'Maison 2'),(41,'Maison 3'),(52,'Maison 4')]):
    x=mx(m); d=rect(s,x-Inches(.09),Inches(6.25),Inches(.18),Inches(.18),GO,shape=MSO_SHAPE.DIAMOND)
    txt(s,x-Inches(.6),Inches(6.48),Inches(1.2),Inches(.45),t,size=9.5,color=CH,bold=True,align=PP_ALIGN.CENTER)
notes(s,"Phase 1 — Organisation (3 mois avant le 1er dollar) : confirmer les 12 membres ; valider la capacité de contribution de chacun ; adopter les règles ; consulter un avocat (sociétés + valeurs mobilières) et un fiscaliste ; choisir la structure ; constituer la société ; ouvrir deux comptes (rotatif et fonds) avec double signature ; mettre en place la comptabilité (logiciel + CPA) ; signer la convention Ndjangui et la convention unanime des actionnaires.\nPhase 2 — Accumulation : collecter par prélèvements préautorisés ; documenter chaque paiement ; verser l'allocation le 5 de chaque mois ; placer le capital dans un compte d'épargne/CPG encaissable ; rapport mensuel ; constituer la réserve.\nPhase 3 — Recherche (mois 12–18 pour la maison 1, puis chaque année) : quartiers cibles (communautés établies avec sous-sols convertibles et bon accès au transport) ; comparer 20+ propriétés ; loyers comparables ; analyses de cash-flow ; pré-approbation écrite.\nPhase 4 — Acquisition (≈ mois 18, 29, 41, 52) : offre conditionnelle ; diligence (inspection, zonage, titre, permis) ; financement final ; clôture.\nPhase 5 — Exploitation : assurance, travaux, permis, location, gestion, suivi mensuel.\nPhase 6 — Expansion : déclencheurs de la 2e acquisition : encaisse après achat ≥ réserve de 6 mois pour chaque propriété ; propriété 1 louée depuis 6 mois au moins avec DSCR ≥ 1,10 ; pré-approbation ; vote des 2/3. Rythme visé : une maison par année. Dans le modèle, les conditions sont remplies aux mois 18, 29, 41 et 52 (base) ; 18, 29, 40 et 51 (prudent) ; 18, 30, 42 et 53 (optimiste). Si une condition manque, on saute l'année : la réserve n'est jamais sacrifiée au calendrier.")

# 17 FINANCIAL OUTLOOK
s=base('Où le fonds se trouvera dans cinq ans, selon trois scénarios','Article XVI — Des projections',src='Modèle MLF I, onglets « Proj_* » et « Synthèse_5ans » ; avant impôt et frais de vente')
nav={'Prudent':[94074,312030,547965,799603,1067269],'Base':[94268,321923,576962,859951,1174717],'Optimiste':[94463,330401,608721,933446,1311814]}
cd=CategoryChartData(); cd.categories=['An 1','An 2','An 3','An 4','An 5']
cd.add_series('Capital apporté',[108000,324000,540000,756000,972000])
for k,v in nav.items(): cd.add_series('Valeur nette — '+k,v)
gf=s.shapes.add_chart(XL_CHART_TYPE.LINE_MARKERS,Inches(.5),Inches(1.7),Inches(6.6),Inches(5.15),cd); ch=gf.chart; style_chart(ch,size=10.5)
for ser,col,dash in zip(ch.plots[0].series,[GR,RD,FO,GO],[True,False,False,False]):
    ser.format.line.color.rgb=col; ser.format.line.width=Pt(2.5 if not dash else 1.5); ser.smooth=False
    if dash: ser.format.line.dash_style=4
    ser.marker.format.fill.solid(); ser.marker.format.fill.fore_color.rgb=col; ser.marker.format.line.color.rgb=col
ch.value_axis.tick_labels.number_format='#,##0" $"'; ch.value_axis.tick_labels.number_format_is_linked=False; ch.value_axis.major_gridlines.format.line.color.rgb=LG
rows=[['Fin de l’an 5','Prudent','Base','Optimiste'],['Taux · appréciation','5,5 % · ≈ 0 %','4,75 % · 2 %','4,25 % · 4 %'],['Maisons · logements','4 · 8','4 · 8','4 · 8'],['Valeur des actifs','2 279 000 $','2 468 000 $','2 721 000 $'],['Hypothèques','1 444 000 $','1 526 000 $','1 619 000 $'],['Équité immobilière','834 000 $','942 000 $','1 102 000 $'],['Encaisse et réserves','233 000 $','233 000 $','210 000 $'],['Cash-flow immobilier an 5','−4 300 $','+11 900 $','+20 000 $'],['Valeur nette du fonds','1 067 000 $','1 175 000 $','1 312 000 $'],['Par membre','88 900 $','97 900 $','109 300 $'],['Multiple / capital apporté','1,10x','1,21x','1,35x']]
table(s,Inches(7.35),Inches(1.7),Inches(5.4),rows,[2.0,1.13,1.13,1.14],rowh=.38,size=10.5,hl_rows=(8,10),first_bold=True)
txt(s,Inches(7.35),Inches(6.0),Inches(5.4),Inches(.9),'Plan A : 972 000 $ apportés au fonds (81 000 $ par membre ; chacun a aussi reçu 9 000 $ de rotation l’an 1). Quatre bungalows avec suite, achetés à 30 % de mise de fonds. La création de richesse se joue sur 10 ans et plus.',size=10.5,color=CH)
notes(s,"Hypothèses par scénario (onglet « Hypothèses ») :\n• Prudent : taux 5,5 % ; appréciation −3 % an 1, 0 % an 2, +1 % ensuite ; loyers stables ; vacance 7 % ; dépassement de travaux de 20 % ; intérêts sur l'encaisse 2 %.\n• Base : 4,75 % ; 0 % an 1 puis +2 %/an ; loyers +2 %/an ; vacance 5 % ; intérêts 2,5 %.\n• Optimiste : 4,25 % ; +2 % an 1 puis +4 %/an ; loyers +3 %/an ; vacance 3 % ; intérêts 3 %.\n\nNon modélisé : impôt de la société (probablement faible au départ en raison des intérêts et de l'amortissement fiscal), frais de vente (≈ 4–5 %), refinancement, inflation des frais d'administration. La valeur des actifs repose sur une valeur après remise en état de 570 000 $ (dollars 2026) indexée — à confirmer par évaluation.\n\nLecture : avec l'option à 550 000 $ et 30 % de mise de fonds, la valeur nette dépasse le capital apporté dans les trois scénarios à l'an 5 (1,10x, 1,21x, 1,35x). Dans le scénario prudent, le cash-flow immobilier reste légèrement négatif (≈ −4 300 $ par an pour 4 maisons) ; il est couvert par les contributions et la réserve. Le projet ne convient qu'à des membres capables de laisser leur capital investi au moins 10 ans.")

# 18 RULES
# 17b EXIT
s=base('Si tout était vendu : le rendement après 5 à 25 ans','Article XVI bis — De la liquidation du portefeuille',src='Modèle MLF I, onglet « Revente_5_a_25_ans » ; scénario de base, 4 maisons à Calgary ; avant impôt personnel')
rows=[['Vente de toutes les maisons après…','5 ans','10 ans','15 ans','20 ans','25 ans'],
['Valeur des maisons','2,47 M$','2,72 M$','3,01 M$','3,32 M$','3,67 M$'],
['Hypothèques restantes (remboursement anticipé)','1,53 M$','0,99 M$','0,39 M$','0 $','0 $'],
['Encaisse (réserve conservée)','0,23 M$','0,09 M$','0,09 M$','0,55 M$','1,65 M$'],
['Produit net après frais de vente et impôt','1,06 M$','1,64 M$','2,45 M$','3,53 M$','4,88 M$'],
['Part d’un membre','88 100 $','136 700 $','203 800 $','294 100 $','406 300 $'],
['Multiple sur son apport net de 81 000 $','1,09x','1,69x','2,52x','3,63x','5,02x'],
['TRI annuel du membre — base','3,8 %','7,4 %','7,8 %','7,7 %','7,5 %'],
['TRI annuel — prudent · optimiste','−0,3 % · 8,0 %','4,1 % · 10,1 %','5,1 % · 9,9 %','5,5 % · 9,5 %','5,7 % · 9,0 %'],
['Gain moyen par membre et par mois','119 $','464 $','682 $','888 $','1 084 $']]
table(s,Inches(.6),Inches(1.7),Inches(12.15),rows,[4.35,1.56,1.56,1.56,1.56,1.56],rowh=.42,size=11.5,hl_rows=(5,7),first_bold=True)
rect(s,Inches(.6),Inches(6.05),Inches(12.15),Inches(.85),LG)
txt(s,Inches(.85),Inches(6.12),Inches(11.7),Inches(.75),[('Lecture : vendre après 5 ans ne fait que rendre le capital (les frais de vente de 4,5 % absorbent le gain). À partir de l’an 6, les loyers nets remboursent les hypothèques : la dette est éteinte vers l’an 20 et le TRI se stabilise autour de 7,5 % par an dans le scénario de base.',{'size':11.5})])
notes(s,"Méthode. Les membres contribuent pendant 60 mois ; aucune maison n'est achetée après l'an 5 ; les maisons sont conservées et les hypothèques renouvelées au même taux ; l'appréciation après l'an 5 est de 1 %, 2 % ou 3 % par an (prudent, base, optimiste) et les loyers croissent de 1,5 %, 2 % ou 3 %. À la vente, on déduit des frais de 4,5 % (courtage et juridique), les soldes hypothécaires et un impôt de la société d'environ 23,3 % du gain en capital (la moitié du gain est imposable au taux d'environ 46,7 % des revenus de placement d'une SPCC albertaine ; une partie est remboursable au versement de dividendes, ce qui n'est pas compté ici, par prudence). L'impôt personnel des membres n'est pas compris.\n\nLe TRI est calculé sur les flux réels d'un membre : −1 500 $ par mois pendant 60 mois, +9 000 $ d'allocation rotative au mois 7, puis sa part du produit net. Aucune distribution n'est supposée avant la vente ; en pratique, le cash-flow accumulé pourrait être distribué à partir de l'an 6, ce qui ne change pas la valeur totale.\n\nLes résultats ne sont pas garantis : ils dépendent de l'appréciation, des taux de renouvellement et de la vacance.")

# 17b2 WINNERS
s=base('Les options qui rapportent dans les trois scénarios','Article XVI ter — De la sélection des options',src='Modèle MLF I, onglets « Options_gagnantes » et « Remboursement_anticipe » ; recherche systématique sur 28 options × 3 scénarios × 5 horizons')
rows=[['Vente après…','5 ans','10 ans','15 ans','20 ans','25 ans'],
['Options gagnantes (TRI > 0 dans les 3 scénarios)','2 sur 28','28 sur 28','28 sur 28','28 sur 28','28 sur 28'],
['Meilleure option en maisons','Calgary, 40 %','Calgary, 30 %, remb.','Calgary, 30 %, remb.','Calgary, 30 %, remb.','Calgary, 30 %, remb.'],
['TRI prudent / base / optimiste','0,4 / 3,4 / 6,4 %','4,1 / 7,4 / 10,1 %','5,1 / 7,8 / 9,9 %','5,5 / 7,7 / 9,5 %','5,7 / 7,5 / 9,0 %'],
['Meilleure option au total','Calgary, 40 %','MLI 6 log., 5 %, remb.','MLI 6 log., 5 %, remb.','MLI 6 log., 5 %, remb.','MLI 6 log., 5 %, remb.'],
['TRI prudent / base / optimiste','0,4 / 3,4 / 6,4 %','6,1 / 13,3 / —','8,9 / 13,4 / —','9,3 / 12,5 / —','9,2 / 11,5 / —']]
table(s,Inches(.6),Inches(1.7),Inches(12.15),rows,[3.55,1.72,1.72,1.72,1.72,1.72],rowh=.5,size=11,hl_rows=(2,3),first_bold=True)
rect(s,Inches(.6),Inches(4.95),Inches(12.15),Inches(1.9),CH)
txt(s,Inches(.85),Inches(5.05),Inches(11.7),Inches(1.75),[('Il est résolu ce qui suit',{'bold':True,'color':GO,'size':13}),('1. Le fonds ne vend aucun bien avant la 10e année : avant, une seule option sur 28 reste gagnante en scénario prudent, et de justesse.',{}),('2. À partir de l’an 6, les loyers nets remboursent les hypothèques par anticipation (15 % du prêt initial par an au plus, réserve conservée). La dette des 4 maisons est éteinte vers l’an 20.',{}),('3. Option retenue : Calgary, 30 % de mise de fonds, remboursement anticipé ; phase 2 : 6 logements MLI Select.',{})],size=11.5,color=WH,spacing=3)
notes(s,"Méthode de la recherche. Six types de biens (bungalow avec suite à Calgary, Edmonton, Saskatoon et Regina, duplex à Winnipeg, immeuble de 6 logements MLI Select à Edmonton), deux ou trois mises de fonds chacun, avec ou sans remboursement anticipé : 28 options. Chacune est simulée sur 25 ans dans les trois scénarios, puis vendue après 5, 10, 15, 20 ou 25 ans. Une option n'est retenue à un horizon que si le TRI d'un membre y est positif dans les trois scénarios, y compris le scénario prudent (taux de 5,5 %, vacance de 7 %, prix en baisse de 3 % la première année).\n\nLe remboursement anticipé augmente le rendement parce que chaque dollar remboursé économise le taux hypothécaire (4,75 %) au lieu de rapporter le taux d'un compte d'épargne (2,5 %). Effet pour les 4 maisons de Calgary : part d'un membre à 25 ans de 406 300 $ au lieu de 383 400 $ ; TRI de 7,5 % au lieu de 7,2 % ; dette nulle dès l'an 20. Contrepartie : les surplus ne sont pas distribués pendant cette période.\n\nPour l'option MLI, la colonne optimiste n'est pas affichée au total pour rester lisible ; elle figure dans l'onglet Options_gagnantes.")


# 17c MLI SELECT
s=base('Option SCHL MLI Select : des immeubles de 6 logements avec 5 % de mise de fonds','Article IX bis — Du financement assuré par la SCHL',src='Guides MLI Select 2026 (courtiers) ; annonce 11446 92 St NW, Edmonton (mai 2026) ; modèle MLF I, onglets « SCHL_MLI_Select » et « Revente_5_a_25_ans »')
rows=[['Un immeuble de 6 logements à Edmonton','Montant'],['Prix (94 150 $ par logement)','565 000 $'],['Prêt assuré : 95 % + prime SCHL ≈ 4 %','558 200 $'],['Taux ≈ 4,10 %, amortissement 50 ans','2 177 $ / mois'],['Loyers (6 × 1 000 $)','6 000 $ / mois'],['Revenu net d’exploitation (NOI)','3 195 $ / mois'],['Cash-flow après hypothèque','+1 018 $ / mois'],['DSCR (minimum exigé : 1,10)','1,47'],['Capital requis du fonds (réserve incluse)','81 600 $']]
table(s,Inches(.6),Inches(1.7),Inches(5.6),rows,[3.8,1.8],rowh=.4,size=11.5,hl_rows=(6,8),first_bold=True)
rows2=[['8 immeubles (48 logements), vente après…','5 ans','10 ans','25 ans'],['Hypothèques','4,56 M$','4,38 M$','3,60 M$'],['Part d’un membre','71 000 $','197 100 $','841 800 $'],['TRI annuel — base','−5,9 %','12,9 %','11,0 %'],['TRI annuel — prudent','−22,3 %','5,3 %','8,2 %']]
table(s,Inches(6.5),Inches(1.7),Inches(6.25),rows2,[2.95,1.1,1.1,1.1],rowh=.4,size=11,hl_rows=(3,),first_bold=True)
rect(s,Inches(6.5),Inches(3.95),Inches(6.25),Inches(2.9),CH)
txt(s,Inches(6.7),Inches(4.03),Inches(5.9),Inches(2.8),[('Conditions et résolution',{'bold':True,'color':GO,'size':12.5}),('• Réservé aux immeubles de 5 logements et plus ; 95 % de financement seulement avec 70 points, obtenus surtout par un engagement de loyers abordables pendant 10 ans.',{}),('• Les prêteurs exigent une valeur nette des emprunteurs d’au moins 25 % du prêt (≈ 140 000 $ par immeuble, plus de 1,1 M$ pour 8) et une expérience de gestion.',{}),('• Rendement très supérieur à long terme, mais une revente avant 10 ans fait perdre de l’argent, et la dette atteint ≈ 4,6 M$.',{}),('Il est résolu d’en faire la phase 2 : après deux maisons et 24 mois d’historique, si la valeur nette des garants le permet.',{'bold':True,'color':SAND})],size=10.5,color=WH,spacing=3)
notes(s,"Attendu que les fondateurs ont demandé d'acheter à bas prix avec une mise de fonds très basse grâce à la SCHL : pour un immeuble locatif qui n'est pas habité par son propriétaire, la SCHL n'offre une mise de fonds très basse que dans le programme MLI Select, réservé aux immeubles de 5 logements et plus. Pour 1 à 4 logements (nos bungalows avec suite), le minimum reste 20 % (programme Income Property). Une mise de fonds de 5 % sur une maison de 2 à 4 logements n'est possible que si un acheteur l'habite lui-même, ce qui en ferait un achat personnel, pas un achat du fonds.\n\nMLI Select (guides de courtiers 2026, à confirmer sur la page officielle de la SCHL) : immeubles existants jusqu'à 85 % de RPV avec 50 points et 95 % avec 70 points ou plus ; amortissement de 40 à 50 ans ; DSCR minimum de 1,10 ; valeur nette du promoteur d'au moins 25 % du prêt (minimum 100 000 $) ; les points s'obtiennent par l'abordabilité (part des logements loués sous un seuil), l'efficacité énergétique et l'accessibilité.\n\nL'exemple repose sur une annonce réelle (6 logements, 564 900 $, cap rate affiché 6,49 %) ; loyers de 1 000 $ par logement, prime de 4 % et taux de 4,10 % sont des estimations. La remise en état est fixée à 15 000 $ (la moitié des 30 000 $ qu'exigerait normalement un immeuble ancien) : c'est un risque réel pour un bâtiment de cet âge.\n\nStratégie simulée : un immeuble tous les 6 mois à partir du mois 12, 8 au maximum (48 logements). Rendement à 25 ans nettement supérieur (TRI ≈ 11 % contre ≈ 7 % pour les maisons de Calgary), mais vente avant 10 ans déficitaire, dette ≈ 4,6 M$, gestion de 48 locataires.")


# 18 MEMBER
s=base('Ce que chaque membre verse, reçoit et possède, année après année','Article XII — Des droits économiques des membres',src='Modèle MLF I, onglet « Position_membre », scénario de base, option 550 000 $ à 30 %')
rows=[['Par membre','An 1','An 2','An 3','An 4','An 5'],
['Versement mensuel','1 500 $','1 500 $','1 500 $','1 500 $','1 500 $'],
['Allocation rotative reçue','9 000 $','—','—','—','—'],
['Capital net apporté au fonds (cumul)','9 000 $','27 000 $','45 000 $','63 000 $','81 000 $'],
['Valeur de sa part (1/12 de la valeur nette)','7 900 $','26 800 $','48 100 $','71 700 $','97 900 $'],
['Gain économique cumulé','−1 100 $','−200 $','3 100 $','8 700 $','16 900 $'],
['Gain moyen par mois depuis le début','−95 $','−7 $','86 $','180 $','282 $'],
['Cash-flow des maisons attribuable / mois','—','−31 $','+1 $','37 $','82 $']]
table(s,Inches(.6),Inches(1.75),Inches(12.15),rows,[3.95,1.64,1.64,1.64,1.64,1.64],rowh=.44,size=12,hl_rows=(4,6),first_bold=True)
rect(s,Inches(.6),Inches(5.4),Inches(12.15),Inches(1.45),CH)
txt(s,Inches(.85),Inches(5.5),Inches(11.7),Inches(1.3),[('Déclaration importante',{'bold':True,'color':GO,'size':12.5}),('Le gain économique est une hausse de valeur de la part, non un versement en argent. Aucune distribution n’est prévue pendant les cinq premières années ; le cash-flow des maisons est réinvesti. Les années 1 et 2 supportent les frais de démarrage et d’acquisition, ce qui est propre à tout placement immobilier. Aucun rendement n’est garanti.',{'size':11.5,'color':WH})],spacing=3)
notes(s,"Le récit d'un membre. Pendant 60 mois, il verse 1 500 $ par mois par prélèvement préautorisé, soit 90 000 $. La première année, il reçoit une fois 9 000 $ par le Ndjangui ; son apport net au fonds est donc de 81 000 $. À la fin de la cinquième année, sa part du fonds vaut environ 97 900 $ dans le scénario de base (1/12 de 1 174 717 $), soit un gain économique de 16 900 $, ou 282 $ par mois en moyenne sur cinq ans. Dans le scénario prudent, sa part vaut environ 88 900 $ (gain ≈ 7 900 $, ≈ 132 $/mois) ; dans le scénario optimiste, environ 109 300 $ (gain ≈ 28 300 $, ≈ 472 $/mois).\n\nLes deux premières années montrent une valeur de part inférieure au capital apporté (≈ 1 100 $ puis ≈ 200 $ de moins), en raison des frais de démarrage, de clôture et de remise en état. Nous l'exposons en clair : c'est une exigence de divulgation et une protection pour les administrateurs.\n\nRègles d'engagement (convention entre les membres) : contribution mensuelle obligatoire par prélèvement préautorisé ; obligation de continuer après l'allocation (billet à ordre pour le solde dû) ; grâce de 10 jours ; défaut à 60 jours (suspension du vote), rachat forcé à 90 jours selon la formule ; retrait avec préavis de 6 mois et rachat à la valeur comptable moins une décote ; décès ou incapacité : la succession continue ou se fait racheter ; aucune cession sans accord et droit de premier refus ; aucune distribution avant 2 maisons stabilisées et la réserve cible.")

# 19 WHY MLF
s=base('Pourquoi s’engager, et en connaissance de quoi','Article XVII — Déclarations et réserves',src='Synthèse de l’analyse MLF I')
for i,(t,items,col) in enumerate([('Ce que le modèle apporte',['Discipline d’épargne : 108 000 $ par an sans dépendre de la motivation de chacun','Accès collectif à un actif qu’un membre seul financerait difficilement','Allocation rotative : liquidité personnelle sans intérêt, une fois par cycle','Effet de levier et remboursement du capital (≈ 10 000 $/an par propriété)','Gouvernance écrite et transparente : un vrai historique pour les prêteurs'],FO),
 ('Ses limites',['Cash-flow modeste : ≈ +223 $ par maison et par mois, nul si le taux atteint 5,5 %','Une maison par an exige 18 000 $/mois au fonds : rotation suspendue après l’an 1, ou contribution de 2 250 $','Dette ≈ 1,5 M$ à l’an 5 portée par 3 ou 4 garants personnels','Risque de défaut des premiers bénéficiaires de la rotation','Illiquidité : capital immobilisé 10 ans et plus ; coût juridique et comptable réel'],RD)]):
    x=Inches(.6)+i*Inches(4.15)
    rect(s,x,Inches(1.75),Inches(3.95),Inches(.5),col); txt(s,x+Inches(.18),Inches(1.75),Inches(3.6),Inches(.5),t,size=13.5,bold=True,color=WH,anchor=MSO_ANCHOR.MIDDLE)
    rect(s,x,Inches(2.25),Inches(3.95),Inches(4.6),WH,line=LG)
    txt(s,x+Inches(.2),Inches(2.4),Inches(3.55),Inches(4.4),['• '+it for it in items],size=12,spacing=8)
rect(s,Inches(8.9),Inches(1.75),Inches(3.85),Inches(5.1),CH)
txt(s,Inches(9.1),Inches(1.9),Inches(3.5),Inches(4.9),[('À trancher avant le premier dollar',{'bold':True,'color':GO,'size':13.5}),('1. Engagement sur 60 mois · Plan A ou Plan B',{}),('2. Deux conventions et deux comptes',{}),('3. Ordre de rotation et garanties des premiers rangs',{}),('4. Qui accepte de se porter garant ?',{}),('5. Structure et dispense de prospectus (avocat)',{}),('6. Calgary puis Edmonton · 550 000 $ · 30 %',{}),('7. SCHL MLI Select en phase 2',{}),('8. Règles de défaut, de retrait et de sortie',{}),('Les 43 questions et leurs réponses : document joint.',{'italic':True,'size':10.5,'color':SAND})],size=12,color=WH,spacing=6)
notes(s,"Verdict de l'équipe : l'idée est solide sur le plan de la discipline et de la cohésion, mais la version initiale (12 mois, puis achat) ne fonctionne pas financièrement. Version recommandée :\n1) Objectif des fondateurs : une maison par année. Cela exige ≈ 210 000 $ de capital neuf par an ;\n2) Plan A (recommandé) : Ndjangui 50/50 pendant 12 mois, puis 100 % des 1 500 $ au fonds. Plan B : Ndjangui maintenu et contribution portée à 2 250 $ dès le mois 13 (coût de 126 000 $ par membre sur 5 ans au lieu de 90 000 $). Les deux donnent le même capital au fonds ;\n3) Maisons achetées vers les mois 18, 29, 41 et 52 : bungalows à 550 000 $ avec suite légale existante à Calgary, puis Edmonton en complément, mise de fonds de 30 % à 34 % ;\n4) Société albertaine, convention unanime, dispense de prospectus confirmée ; caisse rotative séparée ;\n5) Gestion externe, double signature, rapports mensuels ;\n6) Deuxième acquisition seulement si les déclencheurs sont atteints.")

# 20 FOUNDING 12
s=base(num=False); photo(s,'skyline_hahn.jpg',0,0,prs.slide_width,prs.slide_height,desc='Skyline de Calgary (pleine page)')
rect(s,0,0,prs.slide_width,prs.slide_height,CH,alpha=60)
txt(s,Inches(.9),Inches(1.5),Inches(11),Inches(.4),'LES 12 FONDATEURS',size=13,color=GO,bold=True)
txt(s,Inches(.9),Inches(2.0),Inches(11.5),Inches(2.2),['12 Investors. One Discipline.','A Growing Real Estate Portfolio.'],size=40,color=WH,font=SERIF)
ln=s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT,Inches(.9),Inches(4.2),Inches(2.4),Inches(4.2)); ln.line.color.rgb=GO; ln.line.width=Pt(2)
for i,(t,b) in enumerate([('30 jours','Choisir le Plan A ou B · confirmer les 12 engagements sur 60 mois · mandater l’avocat'),('60 jours','Constituer la société · signer les deux conventions · ouvrir les comptes'),('90 jours','Premier prélèvement · premier rapport mensuel · pré-qualification des garants')]):
    x=Inches(.9)+i*Inches(3.9)
    txt(s,x,Inches(4.5),Inches(3.6),Inches(1.4),[(t,{'size':20,'font':SERIF,'color':GO}),(b,{'size':12.5,'color':WH})],spacing=4)
txt(s,Inches(.9),Inches(6.45),Inches(11.5),Inches(.7),'Sources : CREB (oct. 2026) ; SCHL (2025, Income Property) ; Ville de Calgary (taux 2026, suites) ; Banque du Canada (oct. 2026) ; Ratehub, nesto (sept. 2026) ; liv.rent (oct. 2026) ; Alberta Securities Commission, Règlement 45-106. Détails et liens dans les notes et dans le modèle Excel. Photos : Pexels (licence Pexels).',size=9,color=LG,italic=True)
notes(s,"Conclusion : demander un engagement de principe aujourd'hui sur trois points : (1) horizon de 60 mois, (2) budget de démarrage de ≈ 9 500 $ pour l'avocat, la constitution et le comptable (≈ 800 $ par membre, ou prélevé sur les premières contributions), (3) mandat au comité provisoire pour revenir avec la convention dans 60 jours.\n\nSOURCES (consultées le 27 nov. 2026) :\n• BNN Bloomberg / CP, 2 nov. 2026 — Calgary home sales drop 15.3% in October : https://www.bnnbloomberg.ca/business/real-estate/2026/11/02/calgary-home-sales-drop-153-in-october-real-estate-board/\n• MPA Magazine — condo and row prices slide in Calgary : https://www.mpamag.com/ca/mortgage-industry/market-updates/calgary-home-sales-fall-as-condo-oversupply-presses-prices-lower/595985\n• Western Standard — Calgary home sales cooled in October : https://www.westernstandard.news/calgary/calgary-homes-sales-cooled-in-october/78503\n• CTV News (sept. 2026 benchmarks) : https://www.ctvnews.ca/calgary/article/calgarys-5-most-expensive-homes-for-sale-right-now-october-2026/\n• CREB, août 2026 stats package : https://www.creb.com/Housing_Statistics/documents/08_2026_Calgary_Monthly_Stats_Package.pdf\n• SCHL, Housing Information Highlights Calgary : https://www03.cmhc-schl.gc.ca/hmip-pimh/en/Dashboard/Print?geographyId=0140\n• SCHL Income Property : https://www.cmhc-schl.gc.ca/en/professionals/project-funding-and-mortgage-financing/mortgage-loan-insurance/mortgage-loan-insurance-homeownership-programs/cmhc-income-property\n• liv.rent, oct. 2026 : https://liv.rent/blog/rent-reports/october-2026-calgary-and-edmonton-rent-report/\n• Ville de Calgary, taux de taxe 2026 : https://www.calgary.ca/property-owners/taxes/current-rates.html\n• Ville de Calgary, rezonage et suites : https://www.calgary.ca/planning/projects/rezoning.html ; https://www.calgary.ca/development/home-building/secondary-suite-permits.html ; https://www.calgary.ca/backyardsuites\n• Ratehub, taux 5 ans fixes : https://www.ratehub.ca/best-mortgage-rates/5-year/fixed ; nesto : https://www.nesto.ca/mortgage-rates/fixed/5-year/\n• Alberta Securities Commission, émetteur fermé : https://asc.ca/small-business/ ; NI 45-106 consolidé : https://asc.ca/-/media/ASC-Documents-part-1/Regulatory-Instruments/2025/02/6206747--45-106-NI-Consolidation-Effective-September-14-2005.pdf\n\nPHOTOS : "+' | '.join(CREDITS[f] for f in USED if f in CREDITS))
prs.save('Marrakech_Living_Fund_I_Presentation.pptx')
print('slides',len(prs.slides)); print('USED',USED); print('MISSING',MISSING)
