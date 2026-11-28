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
def hh(d,t,size=10): return p(d,t.upper(),size=9,bold=True,color=GO,after=0)
# ---------- EXEC SUMMARY
d=Document(); setup(d,1.6)
for _s in d.sections: _s.top_margin=_s.bottom_margin=Cm(1.1)
p(d,[('MARRAKECH LIVING FUND I',{'size':16,'bold':True,'color':FO,'font':'Georgia'})],after=0)
p(d,'Lettre aux 12 membres fondateurs · Pourquoi ce projet a du sens pour vous',size=10.5,color=GR,after=6)
def hh(t): return p(d,t,size=11,bold=True,color=FO,after=1)
def para(t,after=4): return p(d,t,size=10,after=after)
hh('L’idée')
para('Chacun de nous verse 1 500 $ par mois pendant cinq ans. Ensemble, nous achetons six petits immeubles de 6 logements à Grande Prairie, en Alberta : 36 logements. Les locataires paient les hypothèques. Dès la sixième année, les loyers nets vous sont versés chaque trimestre, et votre part continue de prendre de la valeur.')
hh('Pourquoi Grande Prairie')
para('Les logements à louer y sont rares : 2,3 % de logements libres selon la SCHL, moins de 2 % selon la Ville. Grande Prairie sert plus de 300 000 personnes du nord-ouest de l’Alberta. Sa population doit croître de 1,6 % par an. Et un logement y coûte environ 120 000 $, deux fois moins qu’à Calgary, pour un loyer proche. C’est là que nos loyers paient le plus de dette.')
hh('Pourquoi l’Alberta')
para('En Alberta, les loyers suivent le marché, sans plafond annuel. Il n’y a pas de taxe à l’achat, seulement un petit frais d’enregistrement. Les travaux ne paient que la TPS de 5 %. Au Québec, en Ontario ou en Colombie-Britannique, les hausses de loyer sont encadrées et l’achat est taxé.')
hh('Comment cela fonctionne')
para('Année 1 : la tontine. Chaque mois, un membre reçoit 9 000 $ ; le fonds garde 9 000 $. Années 2 à 5 : les 18 000 $ par mois vont au fonds, qui achète un immeuble tous les 8 à 10 mois avec 15 % de mise de fonds. La SCHL assure le prêt sur 45 ans, ce qui garde les paiements bas. Ensuite, vous ne versez plus rien : les loyers paient les prêts et le surplus vous revient.')
hh('Un immeuble, chaque mois')
tbl(d,[['Loyers','Dépenses','Hypothèque','Surplus','Les loyers peuvent baisser de'],['7 500 $','3 350 $','2 570 $','+1 580 $','27 % avant une perte']],[3.2,3.2,3.2,3.2,4.6],size=9.5)
p(d,'',after=2)
hh('Ce que vous mettez, ce que vous possédez')
tbl(d,[['Après…','5 ans (si vente)','10 ans','15 ans','25 ans'],['Votre apport net','81 000 $','81 000 $','81 000 $','81 000 $'],['Votre part à l’an 5, sans vente — base / prudent','88 700 $ / 69 500 $','—','—','—'],['Revenus reçus (cumul) — base','—','77 200 $','160 600 $','380 300 $'],['Revenus + valeur de votre part — base','71 200 $','180 400 $','306 200 $','629 700 $'],['Revenus + valeur de votre part — prudent','53 500 $','117 800 $','194 000 $','390 100 $'],['Rendement annuel — base / prudent','−5,7 % / −18,3 %','14,1 % / 6,1 %','16,0 % / 9,7 %','16,4 % / 11,3 %']],[5.2,3.1,3.1,3.1,3.1],size=9.5)
p(d,'Votre apport net : 90 000 $ versés moins les 9 000 $ de la tontine. Montants après frais de vente et impôt de la société, avant votre impôt personnel. Aucun rendement n’est garanti.',size=8,italic=True,color=GR,after=4)
hh('Ce que vous devez savoir')
para('Dès l’an 6, vous recevez environ 3 700 à 6 400 $ par trimestre (2 300 à 3 900 $ en scénario prudent). Il faut garder les immeubles au moins 10 ans : une vente à l’an 5, non prévue, ferait perdre de l’argent à cause des frais d’achat et de vente. Si un immeuble devient moins rentable au renouvellement de son prêt, le fonds rembourse d’abord ce prêt avant de verser des revenus. La SCHL demande que les emprunteurs aient ensemble une valeur nette d’environ 159 000 $ par immeuble. L’économie de la région dépend en partie de l’énergie.')
hh('Ce que nous vous demandons')
para('Dans les 30 jours, confirmez votre engagement de 60 mois. Nous créerons ensuite la société, avec un avocat et un comptable, et nous ferons le premier prélèvement dans les 90 jours.',after=0)
d.save('Marrakech_Living_Fund_I_Resume_executif.docx')

# ---------- QUESTIONS
d=Document(); setup(d,2.0)
p(d,[('MARRAKECH LIVING FUND I',{'size':17,'bold':True,'color':FO,'font':'Georgia'})],after=0)
p(d,'Questions à trancher, et les réponses proposées',size=12,color=GR,after=2)
p(d,'Chaque question reçoit une réponse ferme, proposée aux membres pour ratification lors de l’assemblée de constitution. Les questions marquées ★ doivent être ratifiées avant de collecter le premier dollar. Les réponses juridiques et fiscales doivent être confirmées par écrit par l’avocat et le fiscaliste du fonds.',size=9,italic=True,after=6)
Q=[('A. Engagement et contributions',[
 ('★','Chaque membre peut-il s’engager à verser 1 500 $ par mois pendant 60 mois, et pas seulement 12 ?','Oui. C’est une condition d’admission : chaque membre signe un engagement de 60 mois et une autorisation de prélèvement ; sa capacité de paiement est vérifiée en toute confidentialité.'),
 ('★','Pour acheter un immeuble tous les 8 à 10 mois : Plan A (rotation l’an 1 seulement, 1 500 $) ou Plan B (rotation maintenue, 2 250 $ dès le mois 13) ?','Plan A : Ndjangui pendant 12 mois, puis 100 % des 1 500 $ au fonds. C’est le seul plan qui ne demande pas d’effort supplémentaire aux membres.'),
 ('','Un membre peut-il réinvestir son allocation de 9 000 $ dans le fonds ?','Oui, à son choix, contre des actions supplémentaires.'),
 ('★','Quelle date mensuelle de prélèvement et quelle date de versement de l’allocation ?','Prélèvement le 1er de chaque mois ; allocation versée le 5 au bénéficiaire du mois.'),
 ('','Que se passe-t-il si un membre veut augmenter ou réduire sa contribution ?','Aucune modification individuelle : la contribution est identique pour tous afin de préserver l’égalité des parts.')]),
 ('B. Ndjangui — rotation',[
 ('★','Comment l’ordre de rotation est-il fixé : tirage au sort, enchère ou besoin déclaré ?','Tirage au sort lors de l’assemblée de constitution, filmé et consigné au procès-verbal.'),
 ('★','Les premiers rangs doivent-ils fournir une garantie (billet à ordre, nantissement des actions) ?','Oui : chaque bénéficiaire signe un billet à ordre pour le solde dû à la caisse, compensable sur ses actions.'),
 ('','Faut-il une compensation entre premiers et derniers rangs (ex. 1 à 2 %) ?','Non. Le billet à ordre suffit à protéger les derniers rangs ; aucune compensation n’est prévue.'),
 ('','Un membre peut-il échanger son rang avec un autre ?','Oui, avec accord écrit des deux et avis au conseil.'),
 ('★','La caisse rotative est-elle séparée de la société (compte et convention distincts) ?','Oui : compte bancaire distinct et convention Ndjangui distincte ; la société ne reçoit que la part destinée au capital.')]),
 ('C. Structure juridique et réglementaire',[
 ('★','Quelle structure : société albertaine seule, ou Holdco + PropCo dès le départ ?','Une société albertaine (Holdco) dès le départ, et une société propriétaire (PropCo) par immeuble.'),
 ('★','Quelle dispense de prospectus s’applique à chaque membre (émetteur fermé, art. 2.4 ; famille-amis-associés, art. 2.5) ?','Dispense d’émetteur fermé (art. 2.4) pour les membres qui sont parents, amis proches ou associés proches d’un administrateur ; à défaut, dispense famille-amis-associés (art. 2.5). L’avocat confirme par écrit, membre par membre, avant tout encaissement.'),
 ('★','Quelle dénomination légale (sans le mot « Fund ») ?','« Marrakech Living Holdings Ltd. » ; « Marrakech Living Fund I » reste le nom du projet, jamais la dénomination légale.'),
 ('★','Actions seules, ou actions nominales + prêts d’actionnaires / actions privilégiées ?','Une action ordinaire votante par membre, et les apports mensuels inscrits comme prêts d’actionnaires (remboursables sans impôt) ; à confirmer par le fiscaliste avant la constitution.'),
 ('','Les membres non-résidents ou résidant hors de l’Alberta sont-ils admissibles ?','Oui pour les résidents de toutes les provinces canadiennes, sous réserve de la dispense de prospectus de leur province ; non pour les non-résidents du Canada pendant la phase pilote (retenue d’impôt et impossibilité d’être garant).'),
 ('★','Qui choisit et mandate l’avocat et le comptable, et avec quel budget ?','Un comité provisoire de 3 membres choisit l’avocat et le comptable sur 2 soumissions chacun ; budget de 9 500 $ prélevé sur les premières contributions.')]),
 ('D. Financement',[
 ('★','Quels membres acceptent de se porter garants personnels du prêt hypothécaire ?','Les 3 ou 4 membres aux revenus les plus solides, identifiés et pré-qualifiés par un courtier avant le mois 12.'),
 ('','Les garants sont-ils compensés, et comment ?','Oui : 0,5 % par an du solde garanti, payé par la société.'),
 ('','Les autres membres indemnisent-ils les garants en cas d’appel de la garantie ?','Oui : convention d’indemnisation au prorata entre les 12 membres.'),
 ('★','Mise de fonds : le minimum de 20 % ou 30 % ?','15 %, avec l’assurance SCHL MLI Select réservée aux immeubles de 5 logements et plus. Pour 1 à 4 logements, la SCHL exige au moins 20 %.'),
 ('','Terme fixe de 5 ans ou terme plus court ?','Terme fixe de 5 ans, pour figer le paiement et protéger le cash-flow.')]),
 ('E. Stratégie d’investissement',[
 ('★','Quel prix cible retient-on parmi 200 000 $, 350 000 $, 450 000 $ et 550 000 $ ?','Aucun des quatre prix de maison : le fonds achète des immeubles de 6 logements à environ 120 000 $ par logement (≈ 720 000 $), qui rapportent nettement plus.'),
 ('','Quels quartiers cibles et quels quartiers exclus ?','Grande Prairie : secteurs proches de l’hôpital, du collège et des commerces ; exclus : immeubles en copropriété et immeubles exigeant des travaux majeurs.'),
 ('★','Quels critères minimaux d’achat (prix, suite, DSCR, état) ?','Au moins 6 logements, ≤ 130 000 $ par logement, revenu net d’au moins 1,40 fois l’hypothèque, inspection complète sans défaut majeur, remise en état ≤ 15 000 $.'),
 ('★','Dans quelles villes le fonds achète-t-il ?','Grande Prairie pour les 6 premiers immeubles (logements rares, prix bas) ; Lethbridge ou Red Deer ensuite, pour ne pas dépendre d’une seule ville.'),
 ('★','Recourt-on au programme MLI Select de la SCHL (5 % de mise de fonds) ?','Oui, dès le premier immeuble, avec 15 % de mise de fonds et un amortissement de 45 ans. Condition : une valeur nette des emprunteurs d’au moins 25 % du prêt (≈ 159 000 $ par immeuble) et une firme de gestion expérimentée.'),
 ('','Interdit-on l’achat de condos ?','Oui, pendant toute la phase pilote : les frais de condo rendent ces biens déficitaires.'),
 ('','Quand déclenche-t-on chaque nouvel achat ?','Au plus un achat tous les 6 mois : réserve de 6 mois par immeuble, pré-approbation de la SCHL et du prêteur, vote des 2/3 ; sinon on attend.')]),
 ('F. Gouvernance',[
 ('★','Composition du conseil (5 membres ?) et durée des mandats ?','5 administrateurs élus pour 2 ans, renouvelés par moitié chaque année.'),
 ('★','Seuils de dépenses et règle de double signature ?','Le trésorier seul jusqu’à 2 500 $ ; double signature au-delà ; conseil au-delà de 15 000 $.'),
 ('★','Majorités requises pour acquérir, vendre, refinancer, admettre un membre, dissoudre ?','2/3 des membres pour acquérir, vendre ou refinancer ; 75 % pour admettre un membre ou changer de stratégie ; unanimité pour dissoudre.'),
 ('','Les administrateurs sont-ils rémunérés ?','Non pendant la phase pilote ; la société souscrit une assurance responsabilité des administrateurs.'),
 ('','Comment gère-t-on les conflits d’intérêts (un membre agent immobilier ou entrepreneur) ?','Déclaration écrite, abstention au vote et 2 soumissions indépendantes pour tout contrat avec un membre.')]),
 ('G. Défaut, retrait et sortie',[
 ('★','Quel délai de grâce, quels frais de retard et à partir de quand un membre est-il en défaut ?','Grâce de 10 jours ; frais de 50 $ plus intérêt au taux préférentiel + 2 % ; défaut à 60 jours (vote suspendu) ; rachat forcé à 90 jours.'),
 ('★','Quelle formule de rachat en cas de retrait ou de défaut ?','Valeur comptable des actions et prêts, moins 10 % (retrait) ou 20 % (défaut) et moins toute somme due à la caisse, payable sur 12 à 24 mois.'),
 ('★','Que se passe-t-il au décès ou en cas d’incapacité d’un membre ?','Chaque membre souscrit une assurance vie d’au moins 50 000 $ ; la succession choisit de continuer ou d’être rachetée sans décote.'),
 ('','Peut-on céder ses actions à un tiers ?','Non, sauf accord du conseil, après un droit de premier refus de 30 jours offert aux autres membres.'),
 ('','Quel horizon de détention et quand vote-t-on sur une sortie ?','Au moins 10 ans : une vente avant 5 ans fait perdre de l’argent ; après 10 ans, le rendement annuel est d’environ 12 % (base) et 6 % (prudent). À l’an 10, les membres votent sur la suite.')]),
 ('H. Gestion, distributions et transparence',[
 ('','Gestion interne ou externe ?','Externe : une firme de gestion locale à Grande Prairie, choisie sur 3 soumissions.'),
 ('','Quand les premières distributions aux membres sont-elles possibles ?','Dès l’an 6, chaque trimestre : tout le surplus au-delà de la réserve et d’un coussin de 25 000 $ est versé aux membres (≈ 3 700 à 6 400 $ par membre par trimestre, scénario de base).'),
 ('★','Quel rapport mensuel les membres recevront-ils, et qui y a accès ?','Rapport mensuel aux 12 membres et accès en lecture au compte bancaire ; examen annuel par un CPA.'),
 ('★','Que fait-on des loyers nets accumulés ?','Ils sont versés aux membres chaque trimestre dès l’an 6 (meilleur rendement : 16,4 % par an sur 25 ans en base). Règle de sécurité : si la couverture d’un immeuble passe sous 1,30 au renouvellement, le fonds rembourse ce prêt en priorité.'),
 ('','Comment les différends sont-ils réglés ?','Médiation, puis arbitrage exécutoire à Calgary, en vertu de l’Arbitration Act de l’Alberta.')])]
n=0
for sec,items in Q:
    p(d,sec,size=11.5,bold=True,color=FO,after=2)
    rows=[['#','','Question','Réponse retenue']]
    for star,q,rec in items:
        n+=1; rows.append([str(n),star,q,rec])
    tbl(d,rows,[0.8,0.6,9.0,6.8],size=9)
    p(d,'',after=4)
p(d,f'Total : {n} questions, dont {sum(1 for _,it in Q for s,_,_ in it if s)} à trancher avant le premier dollar.',bold=True,color=RD)
d.save('Marrakech_Living_Fund_I_Questions_a_trancher.docx')
print(n)
