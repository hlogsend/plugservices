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
d=Document(); setup(d,1.1)
for _s in d.sections: _s.top_margin=_s.bottom_margin=Cm(0.9)
p(d,[('MARRAKECH LIVING FUND I',{'size':16,'bold':True,'color':FO,'font':'Georgia'}),('   Mémorandum de synthèse · 28 novembre 2026',{'size':9.5,'color':GR})],after=0)
p(d,'Document confidentiel de discussion à l’intention des douze membres fondateurs. Il ne constitue ni une offre de valeurs mobilières, ni un prospectus, ni un conseil juridique, fiscal ou financier. Aucun rendement n’est garanti.',size=7.5,italic=True,color=GR,after=3)
hh(d,'Préambule',10)
p(d,'Attendu que douze personnes établies au Canada souhaitent mettre en commun une épargne disciplinée selon le principe du Ndjangui ; attendu qu’elles visent l’acquisition d’une maison locative par année à Calgary ; et attendu qu’elles ont demandé l’examen de quatre prix cibles, les parties prenantes conviennent de retenir les constats et la recommandation qui suivent.',size=8.3,after=1)
hh(d,'Article 1 — Du mécanisme',10)
p(d,'Chaque membre verse 1 500 $ par mois, soit 18 000 $ pour le groupe. Pendant les douze premiers mois, 9 000 $ sont remis chaque mois à un membre désigné par tirage (allocation rotative, qui n’est pas un rendement) et 9 000 $ constituent le capital du fonds. À compter du mois 13, la totalité des 18 000 $ est affectée au fonds (Plan A) ; à défaut, la contribution est portée à 2 250 $ pour maintenir la rotation (Plan B).',size=8.3,after=1)
hh(d,'Article 2 — Des options examinées (scénario de base, taux de 4,75 %)',10)
tbl(d,[['Prix cible','Type de bien','Cash-flow / mois à 20 %','Mise de fonds « positive »','Cash-flow / mois','Maisons en 5 ans','Gain / membre / mois*'],
 ['200 000 $','Condo ancien','−222 $','46 %','+73 $','5','77 $'],['350 000 $','Condo récent / rangée','−488 $','50 %','+108 $','4','116 $'],
 ['450 000 $','Jumelé','−423 $','43 %','+164 $','4','168 $'],['550 000 $','Bungalow avec suite légale','−90 $','30 %','+223 $','4','282 $']],[1.9,3.2,2.6,2.6,2.0,1.9,2.4],size=8)
p(d,'* Hausse de la valeur nette du fonds au-delà du capital apporté, par membre et par mois sur 60 mois ; valeur non versée en argent, avant impôt et frais de vente. Les montants négatifs sont présentés tels quels, conformément à l’obligation de ne pas induire en erreur.',size=7,italic=True,color=GR,after=2)
hh(d,'Article 3 — De la stratégie retenue',10)
p(d,'Le fonds acquiert, au prix maximal de 550 000 $, des bungalows de quartiers établis comportant une suite secondaire déjà légale, avec une mise de fonds de 30 %. Chaque maison encaisse deux loyers (≈ 3 900 $/mois) et dégage environ +223 $ par mois après hypothèque (DSCR 1,10). La remise en état est limitée à 5 000 $. Le capital requis par maison est d’environ 192 300 $, réserve de six mois comprise. Les acquisitions ont lieu vers les mois 18, 29, 41 et 52, à Calgary puis à Edmonton (même province, même droit locatif ; bungalow ≈ 450 000 $, loyers ≈ 3 300 $, mise de fonds 34 %, +182 $/mois). Cinq villes ont été comparées (Calgary, Edmonton, Saskatoon, Regina, Winnipeg) : le rendement net est voisin de 5 % partout, les taxes plus lourdes des Prairies compensant leurs prix bas, sous réserve de la condition de réserve, d’une pré-approbation écrite et d’un vote des deux tiers.',size=8.3,after=1)
hh(d,'Article 4 — Des projections à cinq ans',10)
tbl(d,[['Fin de l’an 5','Prudent (5,5 %)','Base (4,75 %)','Optimiste (4,25 %)'],['Maisons · logements','4 · 8','4 · 8','4 · 8'],['Valeur nette du fonds','1 067 000 $','1 175 000 $','1 312 000 $'],['Capital apporté','972 000 $','972 000 $','972 000 $'],['Valeur de la part d’un membre','88 900 $','97 900 $','109 300 $'],['Gain économique moyen / membre / mois','132 $','282 $','472 $'],['Cash-flow immobilier, an 5','−4 300 $','+11 900 $','+20 000 $']],[6.2,3.6,3.6,3.6],size=8)
p(d,'Chaque membre verse 90 000 $ sur cinq ans, reçoit 9 000 $ par la rotation, et détient une part d’environ 97 900 $ dans le scénario de base. Les années 1 et 2 portent les frais de démarrage et d’acquisition. Aucune distribution n’est prévue avant la sixième année.',size=8.5,after=2)
hh(d,'Article 4 bis — De la vente du portefeuille et de l’option SCHL',10)
tbl(d,[['Vente de tout le portefeuille après','5 ans','10 ans','15 ans','20 ans','25 ans'],['4 maisons Calgary — part d’un membre (base)','88 100 $','136 700 $','203 800 $','294 100 $','406 300 $'],['TRI annuel du membre (base)','3,8 %','7,4 %','7,8 %','7,7 %','7,5 %'],['8 immeubles MLI Select (48 logements) — TRI (base)','−5,9 %','13,3 %','13,4 %','12,5 %','11,5 %']],[6.4,2.0,2.0,2.0,2.0,2.0],size=7.5)
p(d,'Après frais de vente de 4,5 % et impôt de la société sur le gain, avant impôt personnel ; à partir de l’an 6, les loyers nets remboursent les hypothèques par anticipation (dette éteinte vers l’an 20). Sur 28 options testées, seules 2 restent gagnantes en cas de vente après 5 ans ; toutes le sont à 10 ans et plus : aucune vente n’est prévue avant la 10e année. Le programme MLI Select (immeubles de 5 logements et plus, 5 % de mise de fonds, amortissement de 50 ans) rapporte davantage à long terme mais fait perdre de l’argent en cas de vente avant 10 ans et porte la dette à ≈ 4,6 M$ ; il est retenu comme phase 2.',size=7.5,italic=True,color=GR,after=2)
hh(d,'Article 5 — Déclarations et réserves',10)
p(d,'(a) La vente d’actions aux membres constitue un placement de valeurs mobilières en Alberta ; une dispense de prospectus (Règlement 45-106, art. 2.4 ou 2.5) doit être confirmée par un avocat avant tout encaissement. (b) Le financement exigera trois ou quatre garants personnels ; la dette atteint environ 1,5 M$ à l’an 5. (c) À un taux de 5,5 %, chaque maison revient à l’équilibre. (d) Les prix, loyers et taux sont des estimations de novembre 2026 (CREB, SCHL, Ville de Calgary, Banque du Canada) et non des engagements.',size=8.3,after=1)
hh(d,'Article 6 — Des prochaines étapes',10)
p(d,'Dans les 30 jours : ratifier les réponses aux 43 questions (Plan A, Calgary puis Edmonton, 30 % de mise de fonds) et confirmer les douze engagements sur 60 mois. Dans les 60 jours : mandater l’avocat et le fiscaliste, constituer la société, signer la convention Ndjangui et la convention unanime des actionnaires. Dans les 90 jours : premier prélèvement, premier rapport mensuel, pré-qualification des garants.',size=8.3,after=0)
d.save('Marrakech_Living_Fund_I_Resume_executif.docx')

# ---------- QUESTIONS
d=Document(); setup(d,2.0)
p(d,[('MARRAKECH LIVING FUND I',{'size':17,'bold':True,'color':FO,'font':'Georgia'})],after=0)
p(d,'Questions à trancher, et les réponses proposées',size=12,color=GR,after=2)
p(d,'Chaque question reçoit une réponse ferme, proposée aux membres pour ratification lors de l’assemblée de constitution. Les questions marquées ★ doivent être ratifiées avant de collecter le premier dollar. Les réponses juridiques et fiscales doivent être confirmées par écrit par l’avocat et le fiscaliste du fonds.',size=9,italic=True,after=6)
Q=[('A. Engagement et contributions',[
 ('★','Chaque membre peut-il s’engager à verser 1 500 $ par mois pendant 60 mois, et pas seulement 12 ?','Oui. C’est une condition d’admission : chaque membre signe un engagement de 60 mois et une autorisation de prélèvement ; sa capacité de paiement est vérifiée en toute confidentialité.'),
 ('★','Pour acheter une maison par année : Plan A (rotation l’an 1 seulement, 1 500 $) ou Plan B (rotation maintenue, 2 250 $ dès le mois 13) ?','Plan A : Ndjangui pendant 12 mois, puis 100 % des 1 500 $ au fonds. C’est le seul plan qui ne demande pas d’effort supplémentaire aux membres.'),
 ('','Un membre peut-il réinvestir son allocation de 9 000 $ dans le fonds ?','Oui, à son choix, contre des actions supplémentaires émises à la valeur comptable du mois.'),
 ('★','Quelle date mensuelle de prélèvement et quelle date de versement de l’allocation ?','Prélèvement le 1er de chaque mois ; allocation versée le 5 au bénéficiaire du mois.'),
 ('','Que se passe-t-il si un membre veut augmenter ou réduire sa contribution ?','Aucune modification individuelle : la contribution est identique pour tous afin de préserver l’égalité des parts.')]),
 ('B. Ndjangui — rotation',[
 ('★','Comment l’ordre de rotation est-il fixé : tirage au sort, enchère ou besoin déclaré ?','Tirage au sort lors de l’assemblée de constitution, filmé et consigné au procès-verbal.'),
 ('★','Les premiers rangs doivent-ils fournir une garantie (billet à ordre, nantissement des actions) ?','Oui : chaque bénéficiaire signe un billet à ordre pour le solde dû à la caisse, compensable sur ses actions.'),
 ('','Faut-il une compensation entre premiers et derniers rangs (ex. 1 à 2 %) ?','Non. Le billet à ordre suffit à protéger les derniers rangs ; aucune compensation n’est prévue.'),
 ('','Un membre peut-il échanger son rang avec un autre ?','Oui, avec accord écrit des deux et avis au conseil.'),
 ('★','La caisse rotative est-elle séparée de la société (compte et convention distincts) ?','Oui : compte bancaire distinct et convention Ndjangui distincte ; la société ne reçoit que la part destinée au capital.')]),
 ('C. Structure juridique et réglementaire',[
 ('★','Quelle structure : société albertaine seule, ou Holdco + PropCo dès le départ ?','Une société albertaine (Holdco) dès le départ ; une société propriétaire (PropCo) par maison à partir de la 2e, et obligatoirement pour toute maison hors Alberta.'),
 ('★','Quelle dispense de prospectus s’applique à chaque membre (émetteur fermé, art. 2.4 ; famille-amis-associés, art. 2.5) ?','Dispense d’émetteur fermé (art. 2.4) pour les membres qui sont parents, amis proches ou associés proches d’un administrateur ; à défaut, dispense famille-amis-associés (art. 2.5). L’avocat confirme par écrit, membre par membre, avant tout encaissement.'),
 ('★','Quelle dénomination légale (sans le mot « Fund ») ?','« Marrakech Living Holdings Ltd. » ; « Marrakech Living Fund I » reste le nom du projet, jamais la dénomination légale.'),
 ('★','Actions seules, ou actions nominales + prêts d’actionnaires / actions privilégiées ?','Une action ordinaire votante par membre, et les apports mensuels inscrits comme prêts d’actionnaires (remboursables sans impôt) ; à confirmer par le fiscaliste avant la constitution.'),
 ('','Les membres non-résidents ou résidant hors de l’Alberta sont-ils admissibles ?','Oui pour les résidents de toutes les provinces canadiennes, sous réserve de la dispense de prospectus de leur province ; non pour les non-résidents du Canada pendant la phase pilote (retenue d’impôt et impossibilité d’être garant).'),
 ('★','Qui choisit et mandate l’avocat et le comptable, et avec quel budget ?','Un comité provisoire de 3 membres choisit l’avocat et le comptable sur 2 soumissions chacun ; budget de 9 500 $ prélevé sur les premières contributions.')]),
 ('D. Financement',[
 ('★','Quels membres acceptent de se porter garants personnels du prêt hypothécaire ?','Les 3 ou 4 membres aux revenus les plus solides, identifiés et pré-qualifiés par un courtier avant le mois 12.'),
 ('','Les garants sont-ils compensés, et comment ?','Oui : 0,5 % par an du solde garanti, payé par la société.'),
 ('','Les autres membres indemnisent-ils les garants en cas d’appel de la garantie ?','Oui : convention d’indemnisation au prorata entre les 12 membres.'),
 ('★','Mise de fonds : le minimum de 20 % ou 30 % ?','30 % à Calgary (34 % à Edmonton) : chaque maison est positive dès sa location ; à 20 %, elle serait déficitaire.'),
 ('','Terme fixe de 5 ans ou terme plus court ?','Terme fixe de 5 ans, pour figer le paiement et protéger le cash-flow.')]),
 ('E. Stratégie d’investissement',[
 ('★','Quel prix cible retient-on parmi 200 000 $, 350 000 $, 450 000 $ et 550 000 $ ?','550 000 $ : bungalow avec suite légale existante ; c’est l’option qui crée le plus de valeur (282 $ par membre et par mois en moyenne, scénario de base).'),
 ('','Quels quartiers cibles et quels quartiers exclus ?','Calgary et Edmonton : quartiers établis avec bungalows à suite légale, près des transports et des services ; exclus : secteurs à risque d’inondation et immeubles en copropriété.'),
 ('★','Quels critères minimaux d’achat (prix, suite, DSCR, état) ?','Prix ≤ 550 000 $ (≤ 450 000 $ à Edmonton), suite déjà inscrite au registre de la ville, DSCR ≥ 1,10, inspection sans défaut majeur, remise en état ≤ 5 000 $.'),
 ('★','Dans quelles villes le fonds achète-t-il ?','Calgary pour les maisons 1 et 3, Edmonton pour les maisons 2 et 4 ; Regina en réserve si les prix albertains dépassent les critères.'),
 ('★','Recourt-on au programme MLI Select de la SCHL (5 % de mise de fonds) ?','Oui, en phase 2 : immeubles de 6 logements à Edmonton, après deux maisons et 24 mois d’historique, si la valeur nette des garants atteint 25 % du prêt. Pour 1 à 4 logements, la mise de fonds reste d’au moins 20 % (30 % retenu).'),
 ('','Interdit-on l’achat de condos ?','Oui, pendant toute la phase pilote : les frais de condo rendent ces biens déficitaires.'),
 ('','Quand déclenche-t-on chaque nouvel achat ?','Une fois par an au plus : réserve de 6 mois par maison, pré-approbation, vote des 2/3 ; sinon on saute l’année.')]),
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
 ('','Quel horizon de détention et quand vote-t-on sur une sortie ?','Horizon de 10 ans au minimum : une vente après 5 ans ne rend que le capital (TRI ≈ 3,8 %), contre ≈ 7,2 % après 10 ans. À l’an 10, les membres votent sur la vente, le refinancement ou la poursuite.')]),
 ('H. Gestion, distributions et transparence',[
 ('','Gestion interne ou externe ?','Externe : une firme de gestion par ville (8 % des loyers), choisie sur 3 soumissions.'),
 ('','Quand les premières distributions aux membres sont-elles possibles ?','Aucune tant que les hypothèques ne sont pas remboursées (≈ an 20) : le surplus sert d’abord au remboursement anticipé, ce qui maximise le rendement ; ensuite, au plus 50 % du cash-flow libre.'),
 ('★','Quel rapport mensuel les membres recevront-ils, et qui y a accès ?','Rapport mensuel aux 12 membres et accès en lecture au compte bancaire ; examen annuel par un CPA.'),
 ('★','Que fait-on des loyers nets accumulés ?','À partir de l’an 6, ils remboursent les hypothèques par anticipation (15 % du prêt initial par an au plus), après la réserve de 6 mois et un coussin de 25 000 $ ; cela ajoute ≈ 0,3 point de TRI par an et éteint la dette vers l’an 20.'),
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
