from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
FO=RGBColor(0x2F,0x4F,0x3E); GO=RGBColor(0xB0,0x8D,0x57); GR=RGBColor(0x6B,0x6B,0x66); RD=RGBColor(0x9E,0x3B,0x2F)
def setup(d,margin=1.6):
    for s in d.sections: s.left_margin=s.right_margin=Cm(margin); s.top_margin=s.bottom_margin=Cm(1.3)
    st=d.styles['Normal']; st.font.name='Calibri'; st.font.size=Pt(9.5); st.paragraph_format.space_after=Pt(2)
def p(d,text='',size=None,bold=False,color=None,italic=False,after=2,font=None,align=None):
    para=d.add_paragraph(); para.paragraph_format.space_after=Pt(after); para.paragraph_format.space_before=Pt(0)
    if align: para.alignment=align
    if isinstance(text,str): text=[(text,{})]
    for t,kw in text:
        r=para.add_run(t); r.bold=kw.get('bold',bold); r.italic=kw.get('italic',italic)
        if kw.get('size',size): r.font.size=Pt(kw.get('size',size))
        c=kw.get('color',color)
        if c: r.font.color.rgb=c
        f=kw.get('font',font)
        if f: r.font.name=f
    return para
def h(d,t,size=11): return p(d,t.upper(),size=size,bold=True,color=GO,after=1)
def shade(cell,hexc):
    tcPr=cell._tc.get_or_add_tcPr(); sh=OxmlElement('w:shd'); sh.set(qn('w:val'),'clear'); sh.set(qn('w:color'),'auto'); sh.set(qn('w:fill'),hexc); tcPr.append(sh)
def tbl(d,rows,widths,size=8.5,head=True):
    t=d.add_table(rows=len(rows),cols=len(rows[0])); t.style='Table Grid'
    for i,row in enumerate(rows):
        for j,v in enumerate(row):
            c=t.cell(i,j); c.width=Cm(widths[j]); c.text=''; r=c.paragraphs[0].add_run(str(v)); r.font.size=Pt(size)
            c.paragraphs[0].paragraph_format.space_after=Pt(0)
            if head and i==0: shade(c,'2F4F3E'); r.font.color.rgb=RGBColor(255,255,255); r.bold=True
    return t
# ---------- EXEC SUMMARY
d=Document(); setup(d,1.5)
p(d,[('MARRAKECH LIVING FUND I',{'size':16,'bold':True,'color':FO,'font':'Georgia'}),('   Mémorandum de synthèse · 28 novembre 2026',{'size':9.5,'color':GR})],after=0)
p(d,'Document confidentiel de discussion à l’intention des douze membres fondateurs. Il ne constitue ni une offre de valeurs mobilières, ni un prospectus, ni un conseil juridique, fiscal ou financier. Aucun rendement n’est garanti.',size=7.5,italic=True,color=GR,after=3)
h(d,'Préambule',10)
p(d,'Attendu que douze personnes établies au Canada souhaitent mettre en commun une épargne disciplinée selon le principe du Ndjangui ; attendu qu’elles visent l’acquisition d’une maison locative par année à Calgary ; et attendu qu’elles ont demandé l’examen de quatre prix cibles, les parties prenantes conviennent de retenir les constats et la recommandation qui suivent.',size=9,after=2)
h(d,'Article 1 — Du mécanisme',10)
p(d,'Chaque membre verse 1 500 $ par mois, soit 18 000 $ pour le groupe. Pendant les douze premiers mois, 9 000 $ sont remis chaque mois à un membre désigné par tirage (allocation rotative, qui n’est pas un rendement) et 9 000 $ constituent le capital du fonds. À compter du mois 13, la totalité des 18 000 $ est affectée au fonds (Plan A) ; à défaut, la contribution est portée à 2 250 $ pour maintenir la rotation (Plan B).',size=9,after=2)
h(d,'Article 2 — Des options examinées (scénario de base, taux de 4,75 %)',10)
tbl(d,[['Prix cible','Type de bien','Cash-flow / mois à 20 %','Mise de fonds « positive »','Cash-flow / mois','Maisons en 5 ans','Gain / membre / mois*'],
 ['200 000 $','Condo ancien','−222 $','46 %','+73 $','5','62 $'],['350 000 $','Condo récent / rangée','−488 $','50 %','+108 $','4','97 $'],
 ['450 000 $','Jumelé','−423 $','43 %','+164 $','4','115 $'],['550 000 $','Bungalow avec suite légale','−90 $','30 %','+223 $','4','248 $']],[1.9,3.2,2.6,2.6,2.0,1.9,2.4],size=8)
p(d,'* Hausse de la valeur nette du fonds au-delà du capital apporté, par membre et par mois sur 60 mois ; valeur non versée en argent, avant impôt et frais de vente. Les montants négatifs sont présentés tels quels, conformément à l’obligation de ne pas induire en erreur.',size=7,italic=True,color=GR,after=2)
h(d,'Article 3 — De la stratégie retenue',10)
p(d,'Le fonds acquiert, au prix maximal de 550 000 $, des bungalows de quartiers établis comportant une suite secondaire déjà légale, avec une mise de fonds de 30 %. Chaque maison encaisse deux loyers (≈ 3 900 $/mois) et dégage environ +223 $ par mois après hypothèque (DSCR 1,10). Le capital requis par maison est d’environ 197 300 $, réserve de six mois comprise. Les acquisitions ont lieu vers les mois 18, 30, 41 et 53, sous réserve de la condition de réserve, d’une pré-approbation écrite et d’un vote des deux tiers.',size=9,after=2)
h(d,'Article 4 — Des projections à cinq ans',10)
tbl(d,[['Fin de l’an 5','Prudent (5,5 %)','Base (4,75 %)','Optimiste (4,25 %)'],['Maisons · logements','4 · 8','4 · 8','4 · 8'],['Valeur nette du fonds','1 041 000 $','1 150 000 $','1 282 000 $'],['Capital apporté','972 000 $','972 000 $','972 000 $'],['Valeur de la part d’un membre','86 700 $','95 900 $','106 800 $'],['Gain économique moyen / membre / mois','95 $','248 $','430 $'],['Cash-flow immobilier, an 5','−4 400 $','+11 400 $','+19 300 $']],[6.2,3.6,3.6,3.6],size=8)
p(d,'Chaque membre verse 90 000 $ sur cinq ans, reçoit 9 000 $ par la rotation, et détient une part d’environ 95 900 $ dans le scénario de base. Les années 1 et 2 portent les frais de démarrage et d’acquisition ; la valeur de la part y est légèrement inférieure au capital apporté. Aucune distribution n’est prévue avant la sixième année.',size=9,after=2)
h(d,'Article 5 — Déclarations et réserves',10)
p(d,'(a) La vente d’actions aux membres constitue un placement de valeurs mobilières en Alberta ; une dispense de prospectus (Règlement 45-106, art. 2.4 ou 2.5) doit être confirmée par un avocat avant tout encaissement. (b) Le financement exigera trois ou quatre garants personnels ; la dette atteint environ 1,5 M$ à l’an 5. (c) À un taux de 5,5 %, chaque maison revient à l’équilibre. (d) Les prix, loyers et taux sont des estimations de novembre 2026 (CREB, SCHL, Ville de Calgary, Banque du Canada) et non des engagements.',size=9,after=2)
h(d,'Article 6 — Des prochaines étapes',10)
p(d,'Dans les 30 jours : choisir le Plan A ou B et confirmer les douze engagements sur 60 mois. Dans les 60 jours : mandater l’avocat et le fiscaliste, constituer la société, signer la convention Ndjangui et la convention unanime des actionnaires. Dans les 90 jours : premier prélèvement, premier rapport mensuel, pré-qualification des garants.',size=9,after=0)
d.save('Marrakech_Living_Fund_I_Resume_executif.docx')

# ---------- QUESTIONS
d=Document(); setup(d,2.0)
p(d,[('MARRAKECH LIVING FUND I',{'size':17,'bold':True,'color':FO,'font':'Georgia'})],after=0)
p(d,'Questions à trancher par les 12 membres avant le lancement',size=12,color=GR,after=2)
p(d,'Les questions marquées ★ doivent être tranchées AVANT de collecter le premier dollar. Pour chacune, une recommandation de départ est proposée ; elle ne remplace pas l’avis de l’avocat ou du fiscaliste.',size=9,italic=True,after=6)
Q=[('A. Engagement et contributions',[
 ('★','Chaque membre peut-il s’engager à verser 1 500 $ par mois pendant 60 mois, et pas seulement 12 ?','Oui, condition d’entrée ; vérification confidentielle de la capacité de paiement.'),
 ('★','Pour acheter une maison par année : Plan A (rotation l’an 1 seulement, 1 500 $) ou Plan B (rotation maintenue, 2 250 $ dès le mois 13) ?','Plan A ; Plan B si au moins 10 membres peuvent payer 2 250 $.'),
 ('','Un membre peut-il réinvestir son allocation de 9 000 $ dans le fonds ?','Oui, volontairement, contre des actions supplémentaires.'),
 ('★','Quelle date mensuelle de prélèvement et quelle date de versement de l’allocation ?','Prélèvement le 1er, versement le 5.'),
 ('','Que se passe-t-il si un membre veut augmenter ou réduire sa contribution ?','Contribution identique pour tous ; aucune modification individuelle.')]),
 ('B. Ndjangui — rotation',[
 ('★','Comment l’ordre de rotation est-il fixé : tirage au sort, enchère ou besoin déclaré ?','Tirage au sort filmé, documenté au procès-verbal.'),
 ('★','Les premiers rangs doivent-ils fournir une garantie (billet à ordre, nantissement des actions) ?','Oui : billet à ordre pour le solde dû, compensable sur les actions.'),
 ('','Faut-il une compensation entre premiers et derniers rangs (ex. 1 à 2 %) ?','À voter ; recommandé si un membre la demande.'),
 ('','Un membre peut-il échanger son rang avec un autre ?','Oui, avec accord écrit des deux et avis au conseil.'),
 ('★','La caisse rotative est-elle séparée de la société (compte et convention distincts) ?','Oui, fortement recommandé.')]),
 ('C. Structure juridique et réglementaire',[
 ('★','Quelle structure : société albertaine seule, ou Holdco + PropCo dès le départ ?','Société albertaine seule ; PropCo à la 2e propriété.'),
 ('★','Quelle dispense de prospectus s’applique à chaque membre (émetteur fermé, art. 2.4 ; famille-amis-associés, art. 2.5) ?','À confirmer par l’avocat en valeurs mobilières, membre par membre.'),
 ('★','Quelle dénomination légale (sans le mot « Fund ») ?','Ex. « Marrakech Living Holdings Ltd. » ; « Fund I » comme nom de projet seulement.'),
 ('★','Actions seules, ou actions nominales + prêts d’actionnaires / actions privilégiées ?','Décision avec le fiscaliste.'),
 ('','Les membres non-résidents ou résidant hors de l’Alberta sont-ils admissibles ?','Vérifier les règles de chaque province et l’impact fiscal.'),
 ('★','Qui choisit et mandate l’avocat et le comptable, et avec quel budget ?','Comité provisoire de 3 membres ; budget ≈ 9 500 $.')]),
 ('D. Financement',[
 ('★','Quels membres acceptent de se porter garants personnels du prêt hypothécaire ?','Identifier 3 ou 4 garants avant le mois 18.'),
 ('','Les garants sont-ils compensés, et comment ?','Frais de garantie annuels de 0,5 à 1 % ou actions privilégiées.'),
 ('','Les autres membres indemnisent-ils les garants en cas d’appel de la garantie ?','Oui, au prorata, par convention d’indemnisation.'),
 ('★','Mise de fonds : le minimum de 20 % ou 30 % ?','30 % : chaque maison est positive dès sa location ; à 20 %, elle est déficitaire.'),
 ('','Terme fixe de 5 ans ou terme plus court ?','Fixe 5 ans pour la stabilité du cash-flow.')]),
 ('E. Stratégie d’investissement',[
 ('★','Quel prix cible retient-on parmi 200 000 $, 350 000 $, 450 000 $ et 550 000 $ ?','550 000 $ : bungalow avec suite légale existante (seule option positive avec 30 % de mise de fonds).'),
 ('','Quels quartiers cibles et quels quartiers exclus ?','Quartiers établis avec sous-sols convertibles ; liste préparée par le comité.'),
 ('★','Quels critères minimaux d’achat (prix, suite, DSCR, état) ?','Prix ≤ 550 000 $, suite déjà inscrite au registre de la Ville, DSCR ≥ 1,10, inspection sans défaut majeur.'),
 ('','Interdit-on l’achat de condos ?','Oui pour les deux premières acquisitions.'),
 ('','Quand déclenche-t-on chaque nouvel achat ?','Une fois par an au plus : réserve de 6 mois par maison, pré-approbation, vote des 2/3 ; sinon on saute l’année.')]),
 ('F. Gouvernance',[
 ('★','Composition du conseil (5 membres ?) et durée des mandats ?','5 membres, mandats de 2 ans, renouvellement par moitié.'),
 ('★','Seuils de dépenses et règle de double signature ?','Double signature au-delà de 2 500 $.'),
 ('★','Majorités requises pour acquérir, vendre, refinancer, admettre un membre, dissoudre ?','2/3 pour acquérir, vendre ou refinancer ; 75 % pour admettre ou changer de stratégie.'),
 ('','Les administrateurs sont-ils rémunérés ?','Non pendant la phase pilote ; assurance A&D souscrite.'),
 ('','Comment gère-t-on les conflits d’intérêts (un membre agent immobilier ou entrepreneur) ?','Déclaration écrite, abstention au vote, 2 soumissions indépendantes.')]),
 ('G. Défaut, retrait et sortie',[
 ('★','Quel délai de grâce, quels frais de retard et à partir de quand un membre est-il en défaut ?','Grâce de 10 jours ; défaut à 60 jours ; rachat forcé à 90 jours.'),
 ('★','Quelle formule de rachat en cas de retrait ou de défaut ?','Valeur comptable moins 10 % (retrait) ou 20 % (défaut), payable sur 12–24 mois.'),
 ('★','Que se passe-t-il au décès ou en cas d’incapacité d’un membre ?','Assurance vie recommandée ; la succession continue ou se fait racheter.'),
 ('','Peut-on céder ses actions à un tiers ?','Seulement avec l’accord du conseil, avec droit de premier refus des membres.'),
 ('','Quel horizon de détention et quand vote-t-on sur une sortie ?','Horizon de 10 ans ; vote à l’an 10.')]),
 ('H. Gestion, distributions et transparence',[
 ('','Gestion interne ou externe ?','Externe pour les premières acquisitions.'),
 ('','Quand les premières distributions aux membres sont-elles possibles ?','Pas avant 2 propriétés stabilisées et la réserve cible atteinte.'),
 ('★','Quel rapport mensuel les membres recevront-ils, et qui y a accès ?','Tableau de bord mensuel aux 12 ; accès en lecture au compte bancaire.'),
 ('','Comment les différends sont-ils réglés ?','Médiation, puis arbitrage en Alberta.')])]
n=0
for sec,items in Q:
    p(d,sec,size=11.5,bold=True,color=FO,after=2)
    rows=[['#','','Question','Recommandation de départ']]
    for star,q,rec in items:
        n+=1; rows.append([str(n),star,q,rec])
    tbl(d,rows,[0.8,0.6,9.0,6.8],size=9)
    p(d,'',after=4)
p(d,f'Total : {n} questions, dont {sum(1 for _,it in Q for s,_,_ in it if s)} à trancher avant le premier dollar.',bold=True,color=RD)
d.save('Marrakech_Living_Fund_I_Questions_a_trancher.docx')
print(n)
