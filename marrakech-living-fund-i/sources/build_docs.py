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
d=Document(); setup(d)
p(d,[('MARRAKECH LIVING FUND I',{'size':17,'bold':True,'color':FO,'font':'Georgia'}),('   Résumé exécutif · novembre 2026',{'size':10,'color':GR})],after=0)
p(d,'Document de discussion destiné aux 12 membres fondateurs. Ne constitue pas une offre de valeurs mobilières ni un conseil juridique, fiscal ou financier. Aucun rendement n’est garanti.',size=7.5,italic=True,color=GR,after=4)
h(d,'Le concept')
p(d,'Douze investisseurs basés au Canada mettent en commun 1 500 $ par mois selon le principe du Ndjangui (tontine rotative). Chaque mois, les 18 000 $ collectés sont divisés : 9 000 $ sont versés à un membre selon un calendrier tiré au sort (une fois par cycle de 12 mois) ; 9 000 $ constituent le capital d’une société qui achète et loue des logements à Calgary. L’allocation de 9 000 $ n’est pas un rendement : c’est l’argent des membres, avancé ou retenu par le groupe.')
h(d,'Chiffres clés (vérifiés)')
tbl(d,[['Contribution collective','Capital du fonds / mois','Capital après 12 mois','Capital requis par maison','Maisons achetées (base)','Valeur nette an 5 (base)'],['18 000 $ / mois','9 000 $ an 1 · 18 000 $ ensuite','108 000 $','≈ 207 300 $','4 : mois 19, 31, 44, 57','1,07 M$ · 1,10x les 972 000 $ apportés']],[2.9,3.0,2.5,2.8,3.3,3.6],size=8.5)
p(d,'Plan A, scénario de base. Scénarios prudent et optimiste à l’an 5 : 0,94x et 1,26x. Avant impôt et frais de vente.',size=7.5,italic=True,color=GR,after=3)
h(d,'Ce que l’analyse a révélé')
for t in ['Aux prix d’octobre 2026 (CREB) et à un taux d’environ 4,75 %, aucun type de propriété n’a de cash-flow positif avec 20 % de mise de fonds. Le condo est le pire choix (−590 $/mois, frais de condo élevés, prix −7,9 % sur un an).',
 'Une maison par année exige ≈ 210 000 $ de capital neuf chaque année ; le partage 50/50 n’en produit que 108 000 $. Il faut 18 000 $ par mois au fonds dès le mois 13.',
 'La rotation crée un prêt sans intérêt des derniers rangs vers les premiers (jusqu’à 8 250 $) : le risque de défaut repose sur les premiers bénéficiaires.',
 'Une société nouvelle ne se qualifie pas seule : il faudra 3 ou 4 membres garants. Une banque ne financera pas une tontine.',
 'Vendre des actions à 12 personnes est un placement de valeurs mobilières en Alberta (Règlement 45-106) : une dispense doit être confirmée par un avocat avant d’accepter le premier dollar. Le mot « Fund » est à éviter dans la dénomination légale.']:
    p(d,'• '+t,after=1)
h(d,'Recommandation')
for t in ['Plan A : Ndjangui 50/50 pendant 12 mois, puis 100 % des 1 500 $ au fonds pendant 48 mois. Plan B (alternative) : Ndjangui maintenu et contribution portée à 2 250 $ dès le mois 13. Même capital au fonds ; seul le coût pour les membres change.',
 'Deux conventions, deux comptes : caisse rotative privée entre membres ; société albertaine (convention unanime des actionnaires) qui ne reçoit que la part capital. Holdco + PropCo dès la 2e propriété.',
 'Stratégie D, une maison par année (mois 19, 31, 44, 57) : chaque fois un bungalow ≈ 585 000 $ dans un quartier établi, créer une suite légale (≈ 65 000 $), louer deux logements (≈ 4 100 $/mois). Cash-flow ≈ −122 $/mois (base), DSCR 0,95 : l’équilibre au mieux ; la richesse vient du remboursement du capital (≈ 10 000 $/an) et de la valeur créée.',
 'Gestion externe, double signature au-delà de 2 500 $, rapport mensuel, réserve de 6 mois par maison. Chaque achat n’a lieu que si le déclencheur de réserve est atteint ; sinon on saute l’année. Dette ≈ 1,9 M$ à l’an 5 : prévoir un prêteur de portefeuille dès la 3e maison.']:
    p(d,'• '+t,after=1)
h(d,'Risques principaux')
p(d,'Défaut d’un membre · refus de financement · hausse des taux · dépassement de travaux · vacance · conflits entre membres · illiquidité (horizon de 10 ans et plus). Chaque risque a une mesure d’atténuation dans la présentation (diapositive 15).')
h(d,'Prochaines étapes')
tbl(d,[['30 jours','60 jours','90 jours'],['Choisir le Plan A ou B ; confirmer les 12 engagements sur 60 mois ; mandater un avocat (sociétés et valeurs mobilières) et un fiscaliste ; budget de démarrage ≈ 9 500 $.','Constituer la société ; signer la convention Ndjangui et la convention unanime ; ouvrir deux comptes avec double signature.','Premier prélèvement ; premier rapport mensuel ; pré-qualification confidentielle des garants par un courtier.']],[6,6,6],size=8.5)
p(d,'Sources : CREB oct. 2026 (via BNN Bloomberg, MPA, Western Standard) ; SCHL, Calgary 2025 et Income Property ; Ville de Calgary, taux 2026 ; Banque du Canada (28 oct. 2026) ; Ratehub, nesto ; liv.rent ; ASC, Règlement 45-106. Modèle : Marrakech_Living_Fund_I_Modele_financier.xlsx.',size=7,italic=True,color=GR,after=0)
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
 ('','Mise de fonds visée : le minimum de 20 % ou plus ?','20 % minimum ; 25 % si le capital le permet sans réduire la réserve.'),
 ('','Terme fixe de 5 ans ou terme plus court ?','Fixe 5 ans pour la stabilité du cash-flow.')]),
 ('E. Stratégie d’investissement',[
 ('★','Adopte-t-on la stratégie D (bungalow à transformer avec suite légale) comme stratégie principale ?','Oui.'),
 ('','Quels quartiers cibles et quels quartiers exclus ?','Quartiers établis avec sous-sols convertibles ; liste préparée par le comité.'),
 ('★','Quels critères minimaux d’achat (prix, cash-flow projeté, DSCR, état) ?','Prix ≤ 585 000 $, cash-flow ≥ −150 $/mois au taux du marché, DSCR ≥ 0,95.'),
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
