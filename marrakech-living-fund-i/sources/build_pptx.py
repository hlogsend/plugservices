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
IMG='/tmp/claude-0/-home-user-plugservices/468b4af8-a372-5d5a-93ae-a0f1968f25b8/scratchpad/img/'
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
s=base('Bâtir ensemble ce qu’aucun de nous ne bâtirait seul','La vision',src='Calculs internes, modèle financier MLF I')
photo(s,'mature.jpg',Inches(.6),Inches(1.75),Inches(6.1),Inches(5.0),label='Quartier résidentiel établi de Calgary — photo illustrative',desc='Rue résidentielle de Calgary')
txt(s,Inches(7.2),Inches(1.8),Inches(5.5),Inches(1.4),'Une discipline d’épargne commune, transformée en logements locatifs détenus ensemble à Calgary.',size=18,color=CH,font=SERIF)
kpi(s,Inches(7.2),Inches(3.3),Inches(2.6),'12','membres fondateurs')
kpi(s,Inches(9.9),Inches(3.3),Inches(2.8),'1 500 $','par membre, par mois')
kpi(s,Inches(7.2),Inches(4.65),Inches(2.6),'108 000 $','capital du fonds après 12 mois')
kpi(s,Inches(9.9),Inches(4.65),Inches(2.8),'4 · 8','maisons · logements visés en 5 ans')
rect(s,Inches(7.2),Inches(6.05),Inches(5.5),Inches(.7),LG)
txt(s,Inches(7.4),Inches(6.12),Inches(5.2),Inches(.6),'Objectif : une maison par année dès l’an 2. Horizon réaliste : 10 ans et plus. Sur 5 ans, valeur nette ≈ 1,10 fois le capital apporté (base). Rien n’est garanti.',size=11,color=CH,anchor=MSO_ANCHOR.MIDDLE)
notes(s,"La force du modèle n'est pas un rendement rapide : c'est la discipline (épargne forcée), l'effet de levier hypothécaire et le temps.\n\nObjectif retenu par les fondateurs : une maison par année. Plan A : Ndjangui 50/50 la première année, puis 100 % des 1 500 $ au fonds à partir du mois 13. Résultat (scénario de base) : achats aux mois 19, 31, 44 et 57, soit 4 maisons avec suite légale (8 logements) ; valeur des actifs ≈ 2,81 M$, dette ≈ 1,87 M$, valeur nette du fonds ≈ 1,07 M$ pour 972 000 $ apportés (1,10x), avant impôt et frais de vente.\nScénario prudent : 0,94x. Scénario optimiste : 1,26x.\n\nPhoto : "+CREDITS['mature.jpg'])

# 3 NDJANGUI
s=base('Le Ndjangui : une tontine rotative au service d’un capital commun','Le modèle',src='Mécanisme proposé par les fondateurs ; recommandations de structuration MLF I')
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
s=base('Comment fonctionnent vos 1 500 $ par mois','Le mécanisme',src='Vérification arithmétique : onglet « Ndjangui » du modèle Excel')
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
s=base('12 mois pour constituer 108 000 $ — et pourquoi ce n’est pas assez','Formation du capital',src='Modèle MLF I, onglets « Accumulation » et « Proj_Base » ; frais de démarrage et d’administration estimés')
cd=CategoryChartData(); cd.categories=[f'M{m}' for m in range(1,13)]
cd.add_series('Capital du fonds (cumul)',[9000*m for m in range(1,13)]); cd.add_series('Allocations versées aux membres (cumul)',[9000*m for m in range(1,13)])
gf=s.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED,Inches(.5),Inches(1.7),Inches(7.6),Inches(5.1),cd); ch=gf.chart; style_chart(ch)
ch.plots[0].series[0].format.fill.solid(); ch.plots[0].series[0].format.fill.fore_color.rgb=FO
ch.plots[0].series[1].format.fill.solid(); ch.plots[0].series[1].format.fill.fore_color.rgb=SAND
ch.plots[0].gap_width=60; ch.value_axis.has_major_gridlines=True; ch.value_axis.major_gridlines.format.line.color.rgb=LG; ch.value_axis.tick_labels.number_format='#,##0" $"'; ch.value_axis.tick_labels.number_format_is_linked=False
rows=[['Point d’étape','Capital brut','Encaisse nette*'],['Mois 1','9 000 $','−900 $'],['Mois 3','27 000 $','16 200 $'],['Mois 6','54 000 $','42 100 $'],['Mois 9','81 000 $','68 100 $'],['Mois 12','108 000 $','94 300 $'],['Mois 18 (Plan A)','216 000 $','201 400 $'],['Mois 24 (après maison 1)','324 000 $','108 100 $']]
table(s,Inches(8.4),Inches(1.75),Inches(4.35),rows,[1.65,1.35,1.35],rowh=.36,size=11,hl_rows=(5,7))
txt(s,Inches(8.4),Inches(4.75),Inches(4.35),Inches(.5),'* après 9 500 $ de frais de démarrage, 5 200 $/an d’administration et intérêts à 2,5 %. Plan A : 18 000 $/mois au fonds dès le mois 13.',size=9,color=GR,italic=True)
rect(s,Inches(8.4),Inches(5.35),Inches(4.35),Inches(1.45),FO)
txt(s,Inches(8.6),Inches(5.45),Inches(4.0),Inches(1.3),[('Constat',{'bold':True,'color':GO,'size':12}),('Une maison par année exige ≈ 210 000 $ de capital neuf chaque année. Le 50/50 n’en produit que 108 000 $. Dès le mois 13, les 18 000 $ doivent aller au fonds (Plan A) — ou la contribution passer à 2 250 $ (Plan B).',{'size':12,'color':WH})],spacing=3)
notes(s,"Les deux séries sont égales par construction : la moitié des contributions sert la rotation, l'autre moitié le fonds.\n\nEncaisse nette (scénario de base) calculée dans l'onglet Proj_Base : mois 12 = 94 268 $ ; mois 24 = 200 638 $. Les valeurs intermédiaires de la table sont arrondies.\n\nOption 1 (arrêt à 12 mois) testée dans l'onglet « Option1_Condo » : achat d'un condo 2 ch. au mois 13 → il reste ≈ 23 900 $ ; le condo perd ≈ 590 $/mois et le fonds paie ≈ 433 $/mois de frais ; la réserve est épuisée en ≈ 23 mois. Conclusion : l'Option 1 n'est pas viable sans appels de fonds.")

# 6 WHAT WE CAN BUY
s=base('Ce que le capital permet d’acheter à Calgary','Types de propriétés',src='CREB, références oct. et sept. 2026 ; SCHL 2025 ; liv.rent oct. 2026 ; calculs MLF I (taux 4,75 %, 20 % de mise de fonds)')
cards=[('downtown.jpg','Condo 2 chambres','≈ 310 000 $','83 500 $','−590 $','Frais de condo élevés, offre excédentaire, cotisations spéciales.','Appartements au centre-ville'),
 ('monterey.jpg','Maison en rangée 3 ch.','≈ 410 000 $','108 100 $','−653 $','Achetable au mois 12, mais négatif et prix en baisse.','Quartier de banlieue'),
 ('mature.jpg','Bungalow + suite légale','585 000 – 720 000 $','186 000 – 205 000 $','−122 à −810 $','Deux loyers. Le meilleur ratio si acheté avec potentiel de travaux.','Maison individuelle'),
 ('skyline_nw.jpg','Duplex · triplex · fourplex','1,0 – 1,5 M$','≈ 362 000 $','−2 265 $','Hors de portée pour un projet pilote. Étape 2 ou 3.','Quartier résidentiel')]
for i,(fn,t,price,cap,cf,note,desc) in enumerate(cards):
    x=Inches(.6)+i*Inches(3.08); w=Inches(2.9)
    photo(s,fn,x,Inches(1.7),w,Inches(1.9),desc=desc)
    rect(s,x,Inches(3.6),w,Inches(3.15),WH,line=LG)
    txt(s,x+Inches(.18),Inches(3.72),w-Inches(.36),Inches(.4),t,size=15,font=SERIF,color=FO)
    for k,(lab,val,col) in enumerate([('Prix',price,CH),('Capital requis*',cap,CH),('Cash-flow / mois',cf,RD)]):
        yy=Inches(4.2)+k*Inches(.58)
        txt(s,x+Inches(.18),yy,w-Inches(.36),Inches(.22),lab,size=9,color=GR)
        txt(s,x+Inches(.18),yy+Inches(.2),w-Inches(.36),Inches(.35),val,size=15,bold=True,color=col)
    txt(s,x+Inches(.18),Inches(5.95),w-Inches(.36),Inches(.75),note,size=10.5,color=CH)
txt(s,Inches(.6),Inches(6.8),Inches(12),Inches(.2),'* mise de fonds + frais + rénovation + réserve de 6 mois. Photos illustratives : aucune n’est une propriété détenue par le fonds.',size=8,color=GR,italic=True)
notes(s,"Tous les types ont été calculés avec les mêmes règles (onglet « Comparatif_biens ») : vacance 5 %, gestion 8 %, entretien 3–5 %, réserve gros travaux 2–4 %, taxe 0,66499 %, taux 4,75 %, amortissement 25 ans.\n\nRésultat franc : à 20 % de mise de fonds, AUCUN type n'a un cash-flow positif aux prix d'octobre 2026. Le moins mauvais est le bungalow à transformer avec suite légale (DSCR 0,95). Le condo est le pire rapport risque/rendement : frais de condo de 500–650 $/mois, référence en baisse de 7,9 % sur un an, plus de 5 mois d'inventaire.\n\nJumelé (650 000 $) : −1 306 $/mois, non retenu. Fourplex : SCHL Income Property limitée aux prix < 1 M$ ; non finançable avec notre capital.")

# 7 CALGARY MARKET
s=base('Calgary, novembre 2026 : un marché d’acheteurs, des loyers sous pression','Le marché',src='CREB via BNN Bloomberg, CTV, Western Standard, MPA (oct.–nov. 2026) ; SCHL HIH Calgary 2025 ; Ville de Calgary, taux 2026')
cd=CategoryChartData(); cd.categories=['Détachée (sept.)','Jumelée','En rangée','Appartement']; cd.add_series('Prix de référence CREB',[739400,685200,407500,288800])
gf=s.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED,Inches(.5),Inches(1.75),Inches(6.4),Inches(3.4),cd); ch=gf.chart; style_chart(ch,legend=False)
pl=ch.plots[0]; pl.gap_width=45; pl.has_data_labels=True; pl.data_labels.number_format='#,##0" $"'; pl.data_labels.number_format_is_linked=False; pl.data_labels.font.size=Pt(11)
pl.series[0].format.fill.solid(); pl.series[0].format.fill.fore_color.rgb=FO; ch.category_axis.reverse_order=True
ch.value_axis.visible=False; ch.value_axis.has_major_gridlines=False
k=[('564 200 $','référence tous types, oct. 2026 (−0,4 %)'),('−15,3 %','ventes d’octobre sur un an'),('−7,9 %','prix des appartements sur un an'),('5,0 %','vacance locative 2025 (SCHL)'),('1 914 $','loyer moyen 2 ch., immeubles locatifs (SCHL 2025)'),('0,665 %','taux de taxe foncière résidentiel 2026')]
for i,(b,sm) in enumerate(k):
    x=Inches(.6)+(i%3)*Inches(2.15); y=Inches(5.3)+(i//3)*Inches(.85)
    txt(s,x,y,Inches(2.05),Inches(.4),b,size=20,font=SERIF,color=FO); txt(s,x,y+Inches(.42),Inches(2.05),Inches(.4),sm,size=9.5,color=GR)
photo(s,'skyline_river.jpg',Inches(7.2),Inches(1.75),Inches(5.55),Inches(2.6),label='Centre-ville de Calgary et rivière Bow',desc='Calgary — rivière Bow et centre-ville')
txt(s,Inches(7.2),Inches(4.55),Inches(5.55),Inches(2.4),[('Ce que cela signifie pour nous',{'bold':True,'color':FO,'size':13}),('• Pouvoir de négociation réel : ventes en baisse, inventaire de condos élevé.',{}),('• Loyers d’appartements stables ou en baisse : ne pas compter sur des hausses.',{}),('• Maisons du centre et de l’ouest plus résilientes que le nord-est.',{}),('• Suites secondaires désormais un usage permis dans les zones de faible densité (Ville, 2026) — à confirmer par terrain.',{})],size=12,spacing=4)
notes(s,"Données et dates :\n• CREB, octobre 2026 (publié le 2 nov. 2026) : référence totale 564 200 $, 1 592 ventes (−15,3 % a/a). Appartements 288 800 $ (−7,9 % a/a), plus de 5 mois d'offre. Rangée 407 500 $.\n• Détachée : 739 400 $ (sept. 2026, CTV). Jumelée : 685 200 $ (Western Standard pour oct. ; Daily Hive donne ce chiffre pour sept. — incertain).\n• SCHL, Calgary RMR 2025 : vacance 5,0 % ; 2 ch. 5,7 % ; loyer moyen 2 ch. 1 914 $ ; loyers de rotation 2 ch. en baisse.\n• liv.rent oct. 2026 : 1 ch. non meublé 1 453 $.\n• Ville de Calgary 2026 : taux résidentiel total 0,0066499.\n• Ville de Calgary : abrogation du rezonage général ; suites secondaires usage permis dans les districts de faible densité après le 4 août 2026 ; programme d'incitatifs aux suites de jardin fermé le 28 sept. 2026. Vérifier le zonage de chaque terrain.\n\nPhoto : "+CREDITS['skyline_river.jpg'])

# 8 STRATEGY
s=base('Quatre stratégies comparées — une seule passe le test','Stratégie d’investissement',src='Modèle MLF I, onglet « Comparatif_biens », scénario de base')
steps=['RECHERCHER','ACQUÉRIR','FINANCER','ASSURER','RÉNOVER','LOUER','GÉRER','CROÎTRE']
for i,t in enumerate(steps):
    x=Inches(.6)+i*Inches(1.53)
    sh=rect(s,x,Inches(1.75),Inches(1.6),Inches(.62),FO if i not in (4,7) else GO,shape=MSO_SHAPE.CHEVRON if i else MSO_SHAPE.PENTAGON)
    tf=sh.text_frame; tf.text=t; p=tf.paragraphs[0]; p.alignment=PP_ALIGN.CENTER; r=p.runs[0]; r.font.size=Pt(10.5); r.font.bold=True; r.font.color.rgb=WH; r.font.name=SANS
rows=[['Stratégie','Capital requis','Cash-flow / mois','DSCR','Risque principal','Verdict'],
['A — Condo locatif','83 500 $','−590 $','0,58','Frais de condo, cotisations spéciales, prix en baisse','Non'],
['B — Maison avec suite légale (prix marché)','185 800 $','−810 $','0,75','Prix d’achat trop élevé pour les loyers','Seulement sous le marché'],
['C — Duplex / triplex / fourplex','≈ 362 000 $','−2 265 $','0,67','Capital et financement hors de portée','Étape 2 ou 3'],
['D — Acheter, rénover, créer la suite, louer','207 300 $','−122 $','0,95','Dépassement de travaux, permis, délais','Recommandée']]
table(s,Inches(.6),Inches(2.7),Inches(12.15),rows,[3.4,1.45,1.5,0.8,3.6,1.4],rowh=.48,size=12,hl_rows=(4,),first_bold=True)
rect(s,Inches(.6),Inches(5.3),Inches(12.15),Inches(1.55),LG)
txt(s,Inches(.85),Inches(5.42),Inches(11.7),Inches(1.4),[('Recommandation : D, avec une sortie de type B',{'bold':True,'color':FO,'size':14}),('Acheter un bungalow dans un quartier établi, sous la valeur marchande, avec un sous-sol convertible. Créer une suite légale, louer deux logements, faire réévaluer. Refinancer seulement si l’évaluation et le prêteur le permettent — le refinancement n’est jamais garanti. Si la création de la suite échoue, l’actif reste une maison individuelle revendable : c’est notre plan de sortie.',{'size':12})],spacing=3)
notes(s,"Pourquoi D : c'est la seule stratégie où le fonds crée lui-même de la valeur (≈ 670 000 $ après travaux pour ≈ 650 000 $ de coût total, soit environ 20 000 $ de valeur créée au-delà du coût, plus deux loyers). Elle reste néanmoins à l'équilibre au mieux.\n\nCritères d'achat proposés (politique d'investissement) :\n• Prix ≤ 585 000 $ tout compris avant travaux ; terrain zoné pour suite ; entrée séparée possible ; hauteur de sous-sol conforme.\n• Cash-flow projeté ≥ −150 $/mois au taux du marché et ≥ 0 $ à un taux de 4,25 %.\n• Inspection complète + estimation des travaux par 2 ou 3 entrepreneurs avant la levée des conditions.\n• Demande locative vérifiée : au moins 10 annonces comparables à moins de 2 km.\n\nRefinancement (BRRR) : à 75 % d'une valeur de 670 000 $, le prêt possible serait de 502 500 $, contre un solde ≈ 460 000 $ : on ne récupérerait qu'environ 40 000 $ moins les frais. Ce n'est donc pas un moteur de croissance fiable dans le marché actuel.")

# 9 FIRST ACQUISITION
s=base('Première acquisition : exemple illustratif complet','Maison no 1 — vers le mois 19, puis une par année',src='Modèle MLF I, onglet « Acquisition_1 » ; aucune propriété identifiée à ce jour')
rows=[['Budget d’acquisition (scénario de base)','Montant'],['Prix d’achat','585 000 $'],['Hypothèque (80 %)','468 000 $'],['Mise de fonds (20 %)','117 000 $'],['Frais juridiques','1 800 $'],['Inspection (incl. électricité, plomberie)','900 $'],['Évaluation','600 $'],['Enregistrement du titre et de l’hypothèque','2 400 $'],['Assurance chantier','600 $'],['Rénovation + légalisation de la suite','65 000 $'],['Réserve (6 mois de paiements, taxes, assurance)','19 000 $'],['Capital total requis du fonds','207 300 $']]
table(s,Inches(.6),Inches(1.75),Inches(6.5),rows,[4.8,1.7],rowh=.4,size=12,hl_rows=(11,))
photo(s,'mature.jpg',Inches(7.4),Inches(1.75),Inches(5.35),Inches(2.55),label='Photo illustrative — n’est pas une propriété du fonds',desc='Bungalow avec sous-sol, quartier établi')
for i,(b,sm) in enumerate([('670 000 $','valeur estimée après travaux'),('202 000 $','équité estimée après travaux'),('4 100 $','loyers / mois (2 450 + 1 650)'),('≈ 10 000 $','capital remboursé la 1re année')]):
    x=Inches(7.4)+(i%2)*Inches(2.75); y=Inches(4.5)+(i//2)*Inches(1.15)
    kpi(s,x,y,Inches(2.6),b,sm,bigsize=24)
txt(s,Inches(7.4),Inches(6.75),Inches(5.4),Inches(.3),'Prudent : 221 500 $ requis (dépassement de 20 % sur les travaux).',size=10,color=RD,italic=True)
notes(s,"Exemple illustratif, pas une offre sur une propriété réelle.\n\nAlberta : aucune taxe de mutation (land transfer tax) ; les frais d'enregistrement au Land Titles Office dépendent de la valeur et du prêt — estimés ici à 2 400 $.\n\nCalendrier type de la maison 1 : pré-approbation (mois 14–16), recherche ciblée (mois 13–19), offre conditionnelle (financement, inspection, revue juridique, 10–15 jours), prise de possession (≈ 30–60 jours), travaux et permis (≈ 3 mois sans loyer), mise en location (mois ≈ 22–23). Les maisons 2, 3 et 4 suivent le même modèle (mois 31, 44 et 57 dans le scénario de base).\n\nÀ vérifier avant l'offre : zonage, permis de suite (permis de construction ; inscription au registre des suites de la Ville), conformité incendie et séparation, hauteur des plafonds, issues, ventilation et chauffage séparés ou partagés, compteurs.")

# 10 PROPERTY CASH FLOW
s=base('Cash-flow mensuel : à l’équilibre, pas plus','Exploitation de la propriété no 1',src='Modèle MLF I, onglets « Acquisition_1 » et « Sensibilité »')
cats=['+ Loyers bruts','− Vacance (5 %)','− Taxes foncières','− Assurance','− Services publics','− Gestion (8 %)','− Entretien (5 %)','− Réserve travaux (4 %)','= NOI','− Hypothèque (4,75 %)','= Cash-flow net (négatif)']
vals=[4100,205,324,190,150,328,205,164,2534,2656,122]
cd=CategoryChartData(); cd.categories=cats; cd.add_series('$ / mois',vals)
gf=s.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED,Inches(.5),Inches(1.7),Inches(7.3),Inches(5.2),cd); ch=gf.chart; style_chart(ch,legend=False,size=11)
pl=ch.plots[0]; pl.gap_width=35; pl.has_data_labels=True; pl.data_labels.number_format='#,##0" $"'; pl.data_labels.number_format_is_linked=False; pl.data_labels.font.size=Pt(10)
from pptx.enum.chart import XL_TICK_LABEL_POSITION
ch.category_axis.reverse_order=True; ch.category_axis.tick_label_position=XL_TICK_LABEL_POSITION.LOW; ch.value_axis.visible=False; ch.value_axis.has_major_gridlines=False
ser=pl.series[0]; ser.invert_if_negative=False
for idx,v in enumerate(vals):
    pt=ser.points[idx]; pt.format.fill.solid(); pt.format.fill.fore_color.rgb= FO if idx in (0,8) else (RD if idx==10 else SAND)
rows=[['Indicateur','Prudent','Base','Optim.'],['Taux','5,50 %','4,75 %','4,25 %'],['Cash-flow / mois','−405 $','−122 $','+90 $'],['DSCR','0,86','0,95','1,04'],['Cap rate (coût total)','4,0 %','4,7 %','4,8 %'],['Rendement brut','7,6 %','7,6 %','7,6 %'],['Cash-on-cash','−2,2 %','−0,7 %','+0,5 %']]
table(s,Inches(8.1),Inches(1.75),Inches(4.65),rows,[1.95,0.9,0.9,0.9],rowh=.37,size=11.5,hl_rows=(2,))
rect(s,Inches(8.1),Inches(4.6),Inches(4.65),Inches(2.25),FO)
txt(s,Inches(8.3),Inches(4.7),Inches(4.3),Inches(2.1),[('Pour devenir positif, il faut au moins une de ces conditions',{'bold':True,'color':GO,'size':12}),('• Loyers ≥ 4 256 $/mois',{}),('• Mise de fonds ≈ 36 % pour un DSCR de 1,20',{}),('• Taux ≤ 4,25 % ou prix ≈ 560 000 $',{}),('• Gestion par les membres (−328 $/mois), avec le risque que cela implique',{})],size=11.5,color=WH,spacing=2)
notes(s,"Nous affichons le cash-flow tel qu'il est : −122 $/mois en scénario de base, −405 $ en prudent. Le rendement de la première propriété viendra surtout (1) du remboursement du capital hypothécaire (≈ 10 000 $/an), (2) de la valeur créée par la suite légale, (3) de l'appréciation éventuelle — non garantie.\n\nSensibilité (onglet « Sensibilité ») : à 3,75 % et 4 100 $ de loyer, +135 $/mois ; à 6,25 %, −530 $/mois. Seuil de rentabilité au taux de base : 4 256 $ de loyer total.\n\nLes contributions des membres (750 $ × 12 = 9 000 $/mois) absorbent largement un déficit de 100–400 $/mois : c'est la raison pour laquelle elles doivent continuer.")

# 11 FINANCING
s=base('Les options de financement — et ce qu’elles coûtent vraiment','Financement hypothécaire',src='Banque du Canada (taux directeur 2,50 % au 28 oct. 2026, via Ratehub) ; Ratehub et nesto (sept. 2026) ; fiches SCHL Income Property. Fourchettes indicatives, non garanties.')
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
s=base('Ce que la banque exigera — et ce qu’elle refusera','Qualification au prêt',src='Pratiques de prêt canadiennes ; ligne directrice B-20 du BSIF (test de résistance) ; fiches SCHL')
cols=[('Profil des emprunteurs et garants',['Pointage de crédit : 680+ au minimum pour au moins un emprunteur (SCHL) ; 700+ préférable','Revenus stables : 2 ans de T4 / avis de cotisation ; 2–3 ans pour les travailleurs autonomes','Ratios d’endettement personnels sous les seuils du prêteur, après le test de résistance','Actifs, dettes existantes, autres propriétés et historique bancaire de 90 jours','Mise de fonds prouvée : relevés de 90 jours ; source vérifiable']),
 ('Documents de la société',['Statuts, règlements, registre des actionnaires et des administrateurs','Résolution du conseil autorisant l’emprunt et les garanties','Convention unanime des actionnaires','États financiers (ou avis au lecteur) et relevés bancaires de la société','Plan d’affaires et politique d’investissement']),
 ('Documents de la propriété',['Contrat d’achat accepté','Évaluation par un évaluateur agréé par le prêteur','Rapport d’inspection et estimations des travaux','Loyers projetés ou baux signés ; permis de la suite','Assurance propriétaire-bailleur confirmée'])]
for i,(t,items) in enumerate(cols):
    x=Inches(.6)+i*Inches(4.1)
    rect(s,x,Inches(1.75),Inches(3.9),Inches(.5),FO); txt(s,x+Inches(.18),Inches(1.75),Inches(3.6),Inches(.5),t,size=13,bold=True,color=WH,anchor=MSO_ANCHOR.MIDDLE)
    rect(s,x,Inches(2.25),Inches(3.9),Inches(2.95),WH,line=LG)
    txt(s,x+Inches(.2),Inches(2.38),Inches(3.5),Inches(2.8),['• '+it for it in items],size=11,spacing=5)
rect(s,Inches(.6),Inches(5.4),Inches(12.15),Inches(1.45),CH)
txt(s,Inches(.85),Inches(5.5),Inches(11.7),Inches(1.3),[('La réalité',{'bold':True,'color':GO,'size':13}),('Une société nouvelle ne se qualifie pas seule : 3 ou 4 membres garants à revenus solides seront exigés. Aucune banque ne financera la tontine. Avec une maison par année, la dette atteint ≈ 1,9 M$ à l’an 5 : la capacité d’emprunt des garants devient la vraie limite. Prévoir un prêteur de portefeuille dès la 3e maison.',{'size':12,'color':WH})],spacing=3)
notes(s,"Garanties personnelles : presque toujours exigées pour une société sans historique. Risques pour les garants : responsabilité pour la totalité du prêt (garantie solidaire, habituellement), impact sur leur capacité d'emprunt personnelle (la dette garantie peut être prise en compte par leur propre banque).\n\nMesures proposées :\n• Identifier dès maintenant les membres prêts à garantir et faire une pré-qualification confidentielle par un courtier.\n• Compensation des garants (ex. frais de garantie annuels de 0,5 % à 1 % du prêt garanti, ou actions privilégiées) — à décider par les membres.\n• Convention d'indemnisation : les autres membres s'engagent à indemniser proportionnellement les garants.\n• Garantie limitée à un montant plutôt qu'illimitée, si le prêteur l'accepte.")

# 13 CORPORATE STRUCTURE
s=base('Structure recommandée : simple au départ, évolutive ensuite','Structure juridique',src='Analyse préliminaire — à valider par un avocat en droit des sociétés et en valeurs mobilières (Alberta) et par un fiscaliste')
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
s=base('Gouvernance : chacun a une voix, personne n’a seul la signature','Gouvernance et gestion',src='Proposition MLF I — à intégrer dans la convention unanime des actionnaires')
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
s=base('Matrice des risques et mesures d’atténuation','Gestion des risques',src='Évaluation MLF I ; probabilité et impact qualitatifs')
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
notes(s,"Mesures transversales :\n• Fonds de réserve : 6 mois de paiements, taxes et assurance par propriété + réserve de 4 % des loyers pour les gros travaux.\n• Assurance : propriétaire-bailleur (incendie, responsabilité civile ≥ 2 M$, perte de loyers), assurance chantier pendant les travaux, assurance responsabilité des administrateurs (A&D).\n• Limites d'endettement : RPV maximal de 80 % à l'achat ; aucun prêt privé pour la mise de fonds ; DSCR projeté ≥ 0,95 au taux du marché.\n• Politique de distribution : aucune distribution aux membres avant que la réserve cible soit atteinte et que 2 propriétés soient stabilisées ; ensuite au plus 50 % du cash-flow libre.\n• Plan de sortie : horizon de 10 ans ; à l'an 10, vote sur la vente, le refinancement ou la poursuite ; droit de premier refus entre membres pour les actions.\n• Pénalités : des frais de retard raisonnables (ex. 50 $ + intérêt au taux préférentiel + 2 %) ; une pénalité disproportionnée pourrait être inopposable en droit canadien — à faire valider par l'avocat.")

# 16 ROADMAP
s=base('Feuille de route sur 5 ans','Roadmap opérationnelle',src='Calendrier indicatif, scénario de base ; acquisitions conditionnelles aux déclencheurs')
tx0,tw=Inches(3.3),Inches(9.4); months=63
def mx(m): return tx0+int(tw*(m+3)/months)
for yr in range(0,6):
    x=mx(yr*12); c=s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT,x,Inches(1.8),x,Inches(6.2)); c.line.color.rgb=LG
    txt(s,x+Inches(.05),Inches(1.7),Inches(1),Inches(.25),'Départ' if yr==0 else f'An {yr}',size=10,color=GR,bold=True)
phases=[('1 · Organisation','avocat, société, comptes, convention',[(-3,0)],GO),('2 · Ndjangui (cycle 1)','50/50, rotation, rapports mensuels',[(0,12)],FO),('3 · Capital 100 % au fonds','18 000 $/mois dès le mois 13',[(12,60)],FO),('4 · Recherche et financement','quartiers, loyers, pré-approbation',[(13,19),(25,31),(38,44),(51,57)],SAND),('5 · Acquisition et travaux','offre, clôture, suite légale',[(19,22),(31,34),(44,47),(57,60)],GO),('6 · Exploitation','location, gestion, suivi',[(22,60)],FO)]
for i,(t,sub,segs,col) in enumerate(phases):
    y=Inches(2.1)+i*Inches(.68)
    txt(s,Inches(.6),y,Inches(2.6),Inches(.6),[(t,{'bold':True,'size':12,'color':CH}),(sub,{'size':9.5,'color':GR})])
    for a,b in segs: rect(s,mx(a),y+Inches(.08),max(mx(b)-mx(a),Inches(.15)),Inches(.36),col,shape=MSO_SHAPE.ROUNDED_RECTANGLE)
for j,(m,t) in enumerate([(0,'1er dollar'),(12,'Fin du Ndjangui'),(19,'Maison 1'),(31,'Maison 2'),(44,'Maison 3'),(57,'Maison 4')]):
    x=mx(m); d=rect(s,x-Inches(.09),Inches(6.25),Inches(.18),Inches(.18),GO,shape=MSO_SHAPE.DIAMOND)
    txt(s,x-Inches(.6),Inches(6.48),Inches(1.2),Inches(.45),t,size=9.5,color=CH,bold=True,align=PP_ALIGN.CENTER)
notes(s,"Phase 1 — Organisation (3 mois avant le 1er dollar) : confirmer les 12 membres ; valider la capacité de contribution de chacun ; adopter les règles ; consulter un avocat (sociétés + valeurs mobilières) et un fiscaliste ; choisir la structure ; constituer la société ; ouvrir deux comptes (rotatif et fonds) avec double signature ; mettre en place la comptabilité (logiciel + CPA) ; signer la convention Ndjangui et la convention unanime des actionnaires.\nPhase 2 — Accumulation : collecter par prélèvements préautorisés ; documenter chaque paiement ; verser l'allocation le 5 de chaque mois ; placer le capital dans un compte d'épargne/CPG encaissable ; rapport mensuel ; constituer la réserve.\nPhase 3 — Recherche (mois 13–19 pour la maison 1, puis chaque année) : quartiers cibles (communautés établies avec sous-sols convertibles et bon accès au transport) ; comparer 20+ propriétés ; loyers comparables ; analyses de cash-flow ; pré-approbation écrite.\nPhase 4 — Acquisition (≈ mois 19, 31, 44, 57) : offre conditionnelle ; diligence (inspection, zonage, titre, permis) ; financement final ; clôture.\nPhase 5 — Exploitation : assurance, travaux, permis, location, gestion, suivi mensuel.\nPhase 6 — Expansion : déclencheurs de la 2e acquisition : encaisse après achat ≥ réserve de 6 mois pour chaque propriété ; propriété 1 louée depuis 6 mois au moins avec DSCR ≥ 0,95 ; pré-approbation ; vote des 2/3. Rythme visé : une maison par année. Dans le modèle, les conditions sont remplies aux mois 19, 31, 44 et 57 (base) ; 19, 32, 46 et 60 (prudent) ; 19, 32, 45 et 57 (optimiste). Si une condition manque, on saute l'année : la réserve n'est jamais sacrifiée au calendrier.")

# 17 FINANCIAL OUTLOOK
s=base('Perspectives financières à 5 ans : trois scénarios','Projections',src='Modèle MLF I, onglets « Proj_* » et « Synthèse_5ans » ; avant impôt et frais de vente')
nav={'Prudent':[94074,297866,516065,664190,912760],'Base':[94268,322204,576369,857439,1072370],'Optimiste':[94463,332501,614516,840560,1221890]}
cd=CategoryChartData(); cd.categories=['An 1','An 2','An 3','An 4','An 5']
cd.add_series('Capital apporté',[108000,324000,540000,756000,972000])
for k,v in nav.items(): cd.add_series('Valeur nette — '+k,v)
gf=s.shapes.add_chart(XL_CHART_TYPE.LINE_MARKERS,Inches(.5),Inches(1.7),Inches(6.6),Inches(5.15),cd); ch=gf.chart; style_chart(ch,size=10.5)
for ser,col,dash in zip(ch.plots[0].series,[GR,RD,FO,GO],[True,False,False,False]):
    ser.format.line.color.rgb=col; ser.format.line.width=Pt(2.5 if not dash else 1.5); ser.smooth=False
    if dash: ser.format.line.dash_style=4
    ser.marker.format.fill.solid(); ser.marker.format.fill.fore_color.rgb=col; ser.marker.format.line.color.rgb=col
ch.value_axis.tick_labels.number_format='#,##0" $"'; ch.value_axis.tick_labels.number_format_is_linked=False; ch.value_axis.major_gridlines.format.line.color.rgb=LG
rows=[['Fin de l’an 5','Prudent','Base','Optimiste'],['Taux · appréciation','5,5 % · ≈ 0 %','4,75 % · 2 %','4,25 % · 4 %'],['Maisons · logements','4 · 8','4 · 8','4 · 8'],['Valeur des actifs','2 593 000 $','2 806 000 $','3 090 000 $'],['Hypothèques','1 777 000 $','1 874 000 $','1 995 000 $'],['Équité immobilière','816 000 $','932 000 $','1 094 000 $'],['Encaisse et réserves','96 000 $','141 000 $','128 000 $'],['Cash-flow immobilier an 5','−15 200 $','−7 700 $','−100 $'],['Valeur nette du fonds','913 000 $','1 072 000 $','1 222 000 $'],['Par membre','76 100 $','89 400 $','101 800 $'],['Multiple / capital apporté','0,94x','1,10x','1,26x']]
table(s,Inches(7.35),Inches(1.7),Inches(5.4),rows,[2.0,1.13,1.13,1.14],rowh=.38,size=10.5,hl_rows=(8,10),first_bold=True)
txt(s,Inches(7.35),Inches(6.0),Inches(5.4),Inches(.9),'Plan A : 972 000 $ apportés au fonds (81 000 $ par membre ; chacun a aussi reçu 9 000 $ de rotation l’an 1). Quatre maisons achetées, la 4e encore en travaux à l’an 5. La création de richesse se joue sur 10 ans et plus.',size=10.5,color=CH)
notes(s,"Hypothèses par scénario (onglet « Hypothèses ») :\n• Prudent : taux 5,5 % ; appréciation −3 % an 1, 0 % an 2, +1 % ensuite ; loyers stables ; vacance 7 % ; dépassement de travaux de 20 % ; intérêts sur l'encaisse 2 %.\n• Base : 4,75 % ; 0 % an 1 puis +2 %/an ; loyers +2 %/an ; vacance 5 % ; intérêts 2,5 %.\n• Optimiste : 4,25 % ; +2 % an 1 puis +4 %/an ; loyers +3 %/an ; vacance 3 % ; intérêts 3 %.\n\nNon modélisé : impôt de la société (probablement faible au départ en raison des intérêts et de l'amortissement fiscal), frais de vente (≈ 4–5 %), refinancement, inflation des frais d'administration. La valeur des actifs repose sur une valeur après travaux de 670 000 $ (dollars 2026) indexée — à confirmer par évaluation.\n\nLecture franche : acheter vite multiplie l'effet de levier, pas le rendement immédiat. Dans le scénario prudent, la valeur nette après 5 ans reste inférieure au capital apporté (0,94x) parce que chaque achat récent supporte des frais et des travaux. Le projet ne convient qu'à des membres capables de laisser leur capital investi au moins 10 ans.")

# 18 RULES
s=base('Règles d’engagement des membres','Engagements',src='Clés de la convention Ndjangui et de la convention unanime des actionnaires — à rédiger par l’avocat')
rules=[('Contribuer chaque mois','1 500 $ par prélèvement préautorisé le 1er du mois, pendant 60 mois. Dès le mois 13, 100 % au fonds (Plan A).'),('Payer après l’allocation','Recevoir ses 9 000 $ ne met fin à aucune obligation. Billet à ordre pour le solde dû.'),('Retard','Grâce de 10 jours ; frais de retard raisonnables ; avis écrit au conseil.'),('Défaut','À 60 jours : suspension du vote et des distributions. À 90 jours : rachat forcé selon la formule.'),('Retrait volontaire','Préavis de 6 mois ; rachat à la valeur comptable moins une décote, payable sur 12–24 mois.'),('Décès ou incapacité','Assurance vie recommandée ; la succession peut continuer, céder ou se faire racheter.'),('Cession et nouveaux membres','Aucune cession sans accord ; droit de premier refus ; entrée d’un nouveau membre à 75 %.'),('Distributions','Aucune avant la réserve cible et 2 propriétés stabilisées ; réinvestissement par défaut.')]
for i,(t,b) in enumerate(rules):
    x=Inches(.6)+(i%4)*Inches(3.07); y=Inches(1.75)+(i//4)*Inches(2.55)
    rect(s,x,y,Inches(2.9),Inches(2.35),WH,line=LG); rect(s,x,y,Inches(2.9),Inches(.08),GO if i<4 else FO)
    txt(s,x+Inches(.2),y+Inches(.25),Inches(2.5),Inches(.35),f'{i+1:02d}',size=22,font=SERIF,color=GO)
    txt(s,x+Inches(.2),y+Inches(.8),Inches(2.5),Inches(1.5),[(t,{'bold':True,'size':13.5,'color':FO}),(b,{'size':11.5})],spacing=4)
notes(s,"Clauses essentielles à adopter avant le lancement (convention entre les 12) : contributions obligatoires et durée d'engagement ; calendrier du Ndjangui et méthode de tirage ; allocation rotative de 9 000 $ ; obligation de continuer après l'allocation ; retard et défaut ; pénalités raisonnables et légales ; retrait ; décès ; incapacité ; cession des droits ; admission de nouveaux investisseurs ; vente d'une propriété ; distribution des bénéfices ; réinvestissement ; règles de vote ; résolution des conflits (médiation puis arbitrage en Alberta) ; dissolution (vente ordonnée, remboursement des prêts d'actionnaires, partage au prorata).\n\nFormule de rachat suggérée (à valider) : valeur comptable des actions + prêts d'actionnaires, moins une décote de 10 % (retrait volontaire) ou 20 % (défaut), moins toute somme due à la caisse rotative, payable sur 12 à 24 mois pour protéger la liquidité du fonds.")

# 19 WHY MLF
s=base('Pourquoi Marrakech Living Fund I — et ses limites','Bilan honnête',src='Synthèse de l’analyse MLF I')
for i,(t,items,col) in enumerate([('Ce que le modèle apporte',['Discipline d’épargne : 108 000 $ par an sans dépendre de la motivation de chacun','Accès collectif à un actif qu’un membre seul financerait difficilement','Allocation rotative : liquidité personnelle sans intérêt, une fois par cycle','Effet de levier et remboursement du capital (≈ 10 000 $/an par propriété)','Gouvernance écrite et transparente : un vrai historique pour les prêteurs'],FO),
 ('Ses limites',['Cash-flow négatif ou nul aux prix et aux taux actuels','Une maison par an exige 18 000 $/mois au fonds : rotation suspendue après l’an 1, ou contribution de 2 250 $','Dette ≈ 1,9 M$ à l’an 5 portée par 3 ou 4 garants personnels','Risque de défaut des premiers bénéficiaires de la rotation','Illiquidité : capital immobilisé 10 ans et plus ; coût juridique et comptable réel'],RD)]):
    x=Inches(.6)+i*Inches(4.15)
    rect(s,x,Inches(1.75),Inches(3.95),Inches(.5),col); txt(s,x+Inches(.18),Inches(1.75),Inches(3.6),Inches(.5),t,size=13.5,bold=True,color=WH,anchor=MSO_ANCHOR.MIDDLE)
    rect(s,x,Inches(2.25),Inches(3.95),Inches(4.6),WH,line=LG)
    txt(s,x+Inches(.2),Inches(2.4),Inches(3.55),Inches(4.4),['• '+it for it in items],size=12,spacing=8)
rect(s,Inches(8.9),Inches(1.75),Inches(3.85),Inches(5.1),CH)
txt(s,Inches(9.1),Inches(1.9),Inches(3.5),Inches(4.9),[('À trancher avant le premier dollar',{'bold':True,'color':GO,'size':13.5}),('1. Engagement sur 60 mois · Plan A ou Plan B',{}),('2. Deux conventions et deux comptes',{}),('3. Ordre de rotation et garanties des premiers rangs',{}),('4. Qui accepte de se porter garant ?',{}),('5. Structure et dispense de prospectus (avocat)',{}),('6. Stratégie D et critères d’achat',{}),('7. Gestion externe et budget annuel',{}),('8. Règles de défaut, de retrait et de sortie',{}),('Liste complète : 40 questions dans le document joint.',{'italic':True,'size':10.5,'color':SAND})],size=12,color=WH,spacing=6)
notes(s,"Verdict de l'équipe : l'idée est solide sur le plan de la discipline et de la cohésion, mais la version initiale (12 mois, puis achat) ne fonctionne pas financièrement. Version recommandée :\n1) Objectif des fondateurs : une maison par année. Cela exige ≈ 210 000 $ de capital neuf par an ;\n2) Plan A (recommandé) : Ndjangui 50/50 pendant 12 mois, puis 100 % des 1 500 $ au fonds. Plan B : Ndjangui maintenu et contribution portée à 2 250 $ dès le mois 13 (coût de 126 000 $ par membre sur 5 ans au lieu de 90 000 $). Les deux donnent le même capital au fonds ;\n3) Maisons achetées vers les mois 19, 31, 44 et 57 : bungalows avec suite légale à créer ;\n4) Société albertaine, convention unanime, dispense de prospectus confirmée ; caisse rotative séparée ;\n5) Gestion externe, double signature, rapports mensuels ;\n6) Deuxième acquisition seulement si les déclencheurs sont atteints.")

# 20 FOUNDING 12
s=base(num=False); photo(s,'skyline_hahn.jpg',0,0,prs.slide_width,prs.slide_height,desc='Skyline de Calgary (pleine page)')
rect(s,0,0,prs.slide_width,prs.slide_height,CH,alpha=60)
txt(s,Inches(.9),Inches(1.5),Inches(11),Inches(.4),'LES 12 FONDATEURS',size=13,color=GO,bold=True)
txt(s,Inches(.9),Inches(2.0),Inches(11.5),Inches(2.2),['12 Investors. One Discipline.','A Growing Real Estate Portfolio.'],size=40,color=WH,font=SERIF)
ln=s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT,Inches(.9),Inches(4.2),Inches(2.4),Inches(4.2)); ln.line.color.rgb=GO; ln.line.width=Pt(2)
for i,(t,b) in enumerate([('30 jours','Choisir le Plan A ou B · confirmer les 12 engagements sur 60 mois · mandater l’avocat'),('60 jours','Constituer la société · signer les deux conventions · ouvrir les comptes'),('90 jours','Premier prélèvement · premier rapport mensuel · pré-qualification des garants')]):
    x=Inches(.9)+i*Inches(3.9)
    txt(s,x,Inches(4.5),Inches(3.6),Inches(1.4),[(t,{'size':20,'font':SERIF,'color':GO}),(b,{'size':12.5,'color':WH})],spacing=4)
txt(s,Inches(.9),Inches(6.45),Inches(11.5),Inches(.7),'Sources : CREB (oct. 2026) ; SCHL (2025, Income Property) ; Ville de Calgary (taux 2026, suites) ; Banque du Canada (oct. 2026) ; Ratehub, nesto (sept. 2026) ; liv.rent (oct. 2026) ; Alberta Securities Commission, Règlement 45-106. Détails et liens dans les notes et dans le modèle Excel. Photos : Wikimedia Commons, licences CC.',size=9,color=LG,italic=True)
notes(s,"Conclusion : demander un engagement de principe aujourd'hui sur trois points : (1) horizon de 60 mois, (2) budget de démarrage de ≈ 9 500 $ pour l'avocat, la constitution et le comptable (≈ 800 $ par membre, ou prélevé sur les premières contributions), (3) mandat au comité provisoire pour revenir avec la convention dans 60 jours.\n\nSOURCES (consultées le 27 nov. 2026) :\n• BNN Bloomberg / CP, 2 nov. 2026 — Calgary home sales drop 15.3% in October : https://www.bnnbloomberg.ca/business/real-estate/2026/11/02/calgary-home-sales-drop-153-in-october-real-estate-board/\n• MPA Magazine — condo and row prices slide in Calgary : https://www.mpamag.com/ca/mortgage-industry/market-updates/calgary-home-sales-fall-as-condo-oversupply-presses-prices-lower/595985\n• Western Standard — Calgary home sales cooled in October : https://www.westernstandard.news/calgary/calgary-homes-sales-cooled-in-october/78503\n• CTV News (sept. 2026 benchmarks) : https://www.ctvnews.ca/calgary/article/calgarys-5-most-expensive-homes-for-sale-right-now-october-2026/\n• CREB, août 2026 stats package : https://www.creb.com/Housing_Statistics/documents/08_2026_Calgary_Monthly_Stats_Package.pdf\n• SCHL, Housing Information Highlights Calgary : https://www03.cmhc-schl.gc.ca/hmip-pimh/en/Dashboard/Print?geographyId=0140\n• SCHL Income Property : https://www.cmhc-schl.gc.ca/en/professionals/project-funding-and-mortgage-financing/mortgage-loan-insurance/mortgage-loan-insurance-homeownership-programs/cmhc-income-property\n• liv.rent, oct. 2026 : https://liv.rent/blog/rent-reports/october-2026-calgary-and-edmonton-rent-report/\n• Ville de Calgary, taux de taxe 2026 : https://www.calgary.ca/property-owners/taxes/current-rates.html\n• Ville de Calgary, rezonage et suites : https://www.calgary.ca/planning/projects/rezoning.html ; https://www.calgary.ca/development/home-building/secondary-suite-permits.html ; https://www.calgary.ca/backyardsuites\n• Ratehub, taux 5 ans fixes : https://www.ratehub.ca/best-mortgage-rates/5-year/fixed ; nesto : https://www.nesto.ca/mortgage-rates/fixed/5-year/\n• Alberta Securities Commission, émetteur fermé : https://asc.ca/small-business/ ; NI 45-106 consolidé : https://asc.ca/-/media/ASC-Documents-part-1/Regulatory-Instruments/2025/02/6206747--45-106-NI-Consolidation-Effective-September-14-2005.pdf\n\nPHOTOS : "+' | '.join(CREDITS[f] for f in USED if f in CREDITS))
prs.save('Marrakech_Living_Fund_I_Presentation.pptx')
print('slides',len(prs.slides)); print('USED',USED); print('MISSING',MISSING)
