import type { CaseFile, Domain, Flashcard, Question, Source, Topic } from '../types';

/* Bleeding domain: approach to the bleeding patient, hemophilia A and B, von Willebrand disease.
   Every value is traced in /mnt/project-files/coagulation-work/verified-bleed.md. */

const sources: Source[] = [
  { id: 'bl-rodeghiero2010', label: 'Rodeghiero et al. ISTH/SSC bleeding assessment tool: a standardized questionnaire and a proposal for a new bleeding score for inherited bleeding disorders. J Thromb Haemost 2010;8:2063-5', year: 2010, url: 'https://doi.org/10.1111/j.1538-7836.2010.03975.x', note: 'full text not open; scoring key read from a secondary reproduction (bl-batkey)' },
  { id: 'bl-batkey', label: 'Practical-Haemostasis.com: ISTH-BAT bleeding score, item-by-item scoring key', year: 2024, url: 'https://practical-haemostasis.com/Clinical%20Prediction%20Scores/Formulae%20code%20and%20formulae/Formulae/Bleeding-Risk-Assessment-Score/ISTH_BAT_score.html', note: 'secondary reproduction of the Rodeghiero 2010 key' },
  { id: 'bl-elbatarny2014', label: 'Elbatarny et al. Normal range of bleeding scores for the ISTH-BAT: adult and pediatric data from the merging project. Haemophilia 2014;20:831-5', year: 2014, url: 'https://doi.org/10.1111/hae.12503' },
  { id: 'bl-baker2024', label: 'Baker et al. Defining bleeding disorder of unknown cause: a communication from the ISTH SSC. J Thromb Haemost 2024', year: 2024, url: 'https://doi.org/10.1016/j.jtha.2024.03.005', note: 'abstract only' },
  { id: 'bl-aap2022', label: 'Anderst et al. Evaluation for bleeding disorders in suspected child abuse (AAP technical report). Pediatrics 2022', year: 2022, url: 'https://doi.org/10.1542/peds.2022-059277', note: 'full text refused; abstract and AJMC summary read' },
  { id: 'bl-pierce2021', label: 'Pierce et al. Validation of a clinical decision rule to predict abuse in young children based on bruising characteristics (TEN-4-FACESp). JAMA Netw Open 2021;4:e215832', year: 2021, url: 'https://doi.org/10.1001/jamanetworkopen.2021.5832' },
  { id: 'bl-mannucci2004', label: 'Mannucci, Duga, Peyvandi. Recessively inherited coagulation disorders. Blood 2004;104:1243-52', year: 2004, url: 'https://doi.org/10.1182/blood-2004-02-0595', note: 'abstract only' },
  { id: 'bl-peyvandi2012', label: 'Peyvandi et al. Coagulation factor activity and clinical bleeding severity in rare bleeding disorders: results from the European Network of Rare Bleeding Disorders. J Thromb Haemost 2012;10:615-21', year: 2012, url: 'https://doi.org/10.1111/j.1538-7836.2012.04653.x', note: 'abstract only' },
  { id: 'bl-peyvandi2016', label: 'Peyvandi, Menegatti. Treatment of rare factor deficiencies in 2016. Hematology Am Soc Hematol Educ Program 2016:663-9', year: 2016, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6142507/' },
  { id: 'bl-wfh2020', label: 'Srivastava et al. WFH guidelines for the management of hemophilia, 3rd edition. Haemophilia 2020;26 Suppl 6:1-158', year: 2020, url: 'https://doi.org/10.1111/hae.14046', note: 'Wiley refused; chapters 2, 5, 6, 7 and 8 read as PDFs from wfh.org' },
  { id: 'bl-vangalen2021', label: 'van Galen et al. A new hemophilia carrier nomenclature to define hemophilia in women and girls: communication from the SSC of the ISTH. J Thromb Haemost 2021;19:1883-7', year: 2021, url: 'https://doi.org/10.1111/jth.15397' },
  { id: 'bl-iorio2019', label: 'Iorio et al. Establishing the prevalence and prevalence at birth of hemophilia in males: a meta-analytic approach using national registries. Ann Intern Med 2019;171:540-6', year: 2019, url: 'https://doi.org/10.7326/M19-1208', note: 'abstract only' },
  { id: 'bl-tiede2020', label: 'Tiede et al. International recommendations on the diagnosis and treatment of acquired hemophilia A. Haematologica 2020;105:1791-801', year: 2020, url: 'https://doi.org/10.3324/haematol.2019.230771' },
  { id: 'bl-hemlibra', label: 'HEMLIBRA (emicizumab-kxwh) prescribing information, DailyMed', year: 2025, url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=2483adba-fab6-4d1b-96c5-c195577ed071' },
  { id: 'bl-hympavzi', label: 'HYMPAVZI (marstacimab-hncq) prescribing information, revised 11/2026 (FDA)', year: 2026, url: 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/761369s009lbl.pdf' },
  { id: 'bl-hympavzi-pr', label: 'Pfizer press release: US FDA approves Hympavzi for two additional populations (8 June 2026)', year: 2026, url: 'https://www.pfizer.com/news/press-release/press-release-detail/us-fda-approves-pfizers-hympavzi-treatment-two-additional', note: 'company release' },
  { id: 'bl-alhemo', label: 'ALHEMO (concizumab-mtci) prescribing information, revised 7/2025, DailyMed', year: 2025, url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=156f6404-1f6f-417f-bcf8-f07a27a82cc1' },
  { id: 'bl-qfitlia', label: 'QFITLIA (fitusiran) prescribing information (FDA, initial approval 2025)', year: 2025, url: 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/219019s000lbl.pdf' },
  { id: 'bl-hemgenix', label: 'HEMGENIX (etranacogene dezaparvovec-drlb) prescribing information (FDA)', year: 2022, url: 'https://www.fda.gov/media/163467/download' },
  { id: 'bl-roctavian', label: 'BioMarin press release: voluntary removal of ROCTAVIAN (valoctocogene roxaparvovec) from the market (23 February 2026)', year: 2026, url: 'https://www.biomarin.com/?p=10145', note: 'company release' },
  { id: 'bl-beqvez', label: 'National Bleeding Disorders Foundation news: Pfizer discontinues Beqvez hemophilia B gene therapy (2025)', year: 2025, url: 'https://www.bleeding.org/news/pfizer-discontinues-beqvez-hemophilia-b-gene-therapy', note: 'secondary news report' },
  { id: 'bl-ddavp', label: 'DDAVP (desmopressin acetate) injection prescribing information, DailyMed', year: 2024, url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=673cd9ab-b714-49ee-9ce7-c99be605c30e' },
  { id: 'bl-james2021', label: 'James et al. ASH ISTH NHF WFH 2021 guidelines on the diagnosis of von Willebrand disease. Blood Adv 2021;5:280-300', year: 2021, url: 'https://doi.org/10.1182/bloodadvances.2020003265' },
  { id: 'bl-connell2021', label: 'Connell et al. ASH ISTH NHF WFH 2021 guidelines on the management of von Willebrand disease. Blood Adv 2021;5:301-25', year: 2021, url: 'https://doi.org/10.1182/bloodadvances.2020003264' },
  { id: 'bl-james2025', label: 'James, Flood, Connell. 2025 ASH ISTH NBDF WFH monitoring report on the 2021 clinical guidelines on the diagnosis and management of von Willebrand disease. Blood Adv 2025;9:3553-5', year: 2025, url: 'https://doi.org/10.1182/bloodadvances.2025016512' },
  { id: 'bl-gill1987', label: 'Gill et al. The effect of ABO blood group on the diagnosis of von Willebrand disease. Blood 1987;69:1691-5', year: 1987, url: 'https://pubmed.ncbi.nlm.nih.gov/3495304/', note: 'abstract only' },
  { id: 'bl-vincentelli2003', label: 'Vincentelli et al. Acquired von Willebrand syndrome in aortic stenosis. N Engl J Med 2003;349:343-9', year: 2003, url: 'https://doi.org/10.1056/NEJMoa022831', note: 'abstract only' },
  { id: 'bl-franchini2020', label: 'Franchini, Mannucci. Acquired von Willebrand syndrome: focused for hematologists. Haematologica 2020;105:2032-7', year: 2020, url: 'https://doi.org/10.3324/haematol.2020.255117' },
];

/* ═══════════════════════════ Topic 1: approach to the bleeding patient */

const approach: Topic = {
  id: 'bleeding-approach',
  name: 'Approach to the bleeding patient',
  short: 'Approach',
  pillar: 'bleeding',
  hue: 345,
  icon: 'Stethoscope',
  oneLiner: 'Score the history, read the pattern, run a minimum lab set, and know which disorders a normal screen hides.',
  bigIdeas: [
    'The pattern points to the system: mucocutaneous bleeding means platelets or VWF; deep, delayed bleeding into joints and muscles means a coagulation factor.',
    'A structured bleeding score (ISTH-BAT) turns a vague history into a number with age- and sex-specific cut-offs: abnormal from 4 in men, 6 in women, 3 in children.',
    'PT and aPTT are normal in VWD, platelet function disorders, FXIII deficiency and many mild FIX or FXI deficiencies: a normal screen does not end the workup.',
    'Rare factor deficiencies are autosomal recessive; only fibrinogen, FX and FXIII levels track bleeding closely.',
    'When the ISTH minimum set is normal and the score is high, the name is bleeding disorder of unknown cause (BDUC), and it is treated.',
    'In a bruised young child, a bleeding workup runs in parallel with the abuse evaluation; a bleeding disorder found does not exclude abuse.',
  ],
  tools: ['isth-bat', 'bleed-workup', 'rare-factors'],
  facts: [
    { title: 'Mucocutaneous vs deep bleeding: definitions', body: '- Mucocutaneous (primary hemostasis): easy bruising, epistaxis, gum and dental bleeding, heavy menstrual bleeding, bleeding at once after a cut. Points to VWD, platelet disorders, thrombocytopenia.\n- Deep (secondary hemostasis): hemarthrosis, muscle hematoma, delayed oozing hours after surgery or circumcision, umbilical stump bleeding. Points to factor deficiency (hemophilia, rare factor deficiencies).', src: ['bl-wfh2020', 'bl-baker2024'] },
    { title: 'Primary and secondary hemostasis', body: 'Primary hemostasis is the platelet plug: VWF tethers platelets to exposed collagen via GPIb, then platelets aggregate. Secondary hemostasis is thrombin generation by the coagulation factors, which converts fibrinogen to fibrin to stabilize the plug; FXIII cross-links the fibrin.', src: ['bl-james2021', 'bl-peyvandi2016'] },
    { title: 'ISTH-BAT: definition and scoring', body: 'The ISTH bleeding assessment tool is a structured interview of 14 domains (epistaxis, skin, minor wounds, oral cavity, GI, hematuria, tooth extraction, surgery, menorrhagia, postpartum hemorrhage, muscle hematoma, hemarthrosis, CNS bleeding, other). Each is scored 0-4 by the worst episode ever (CNS: 0, 3 or 4 only); maximum 56. "Consultation only" scores 2 in most domains; needing transfusion, factor replacement or desmopressin scores 4.', src: ['bl-rodeghiero2010', 'bl-batkey'] },
    { title: 'ISTH-BAT normal range by age and sex', body: 'Normal: adult men 0-3, adult women 0-5, children 0-2. Abnormal: >=4 in men, >=6 in women, >=3 in children (<18 y). Women score higher because menses and childbirth add hemostatic challenges.', src: ['bl-elbatarny2014'] },
    { title: 'When to rely on a BAT (2021 guideline)', body: 'Use a validated BAT as the first screen when pretest probability is low (primary care). Do not let a BAT decide whether to order VWF tests when probability is intermediate (specialist referral) or high (affected first-degree relative): test anyway.', src: ['bl-james2021'] },
    { title: 'Heavy menstrual bleeding (HMB) in the bleeding history', body: 'ISTH-BAT menorrhagia scores 1 for a consultation, pad changes more often than every 2 h, clots or flooding, or a PBAC (pictorial blood loss assessment chart) score >100. It reaches 3 when antifibrinolytic plus hormonal therapy is needed or HMB is present since menarche for >12 months. In women with VWD and HMB the 2021 guideline suggests hormonal therapy or tranexamic acid over desmopressin.', src: ['bl-batkey', 'bl-connell2021'] },
    { title: 'First-line laboratory tests', body: '- CBC with platelet count and smear.\n- PT and aPTT; fibrinogen (Clauss) when PT or aPTT is long.\n- VWF antigen, platelet-dependent VWF activity (GPIbM or GPIbR preferred over RCo) and FVIII: test VWF up front when bleeding is mucocutaneous, because PT and aPTT are often normal in VWD.', src: ['bl-james2021', 'bl-aap2022'] },
    { title: 'ISTH minimum workup before calling BDUC', body: 'Normal CBC, PT, aPTT, thrombin time, VWF:Ag, VWF function, FVIII, FIX, FXI and platelet light transmission aggregometry (LTA). FIX and FXI are assayed because mild deficiencies can leave the aPTT normal with some reagents.', src: ['bl-baker2024'] },
    { title: 'Bleeding disorder of unknown cause (BDUC): definition', body: 'A significant bleeding phenotype (raised ISTH-BAT) with a normal minimum laboratory workup. It replaces terms such as "possible mild bleeding disorder". Treat bleeding and procedures with tranexamic acid, desmopressin (after a trial) or platelet transfusion; HMB is a frequent presentation.', src: ['bl-baker2024'], updated: 'ISTH SSC 2024' },
    { title: 'Rare bleeding disorders (RBDs): definition and inheritance', body: 'Inherited deficiencies of fibrinogen, FII, FV, FVII, FX, FXI, FXIII and combined FV + FVIII, about 5% of all bleeding disorders. They are autosomal recessive; homozygous forms occur in 1 in 500,000 (FVII) to 1 in 2-3 million (FXIII), more often where consanguineous marriage is common. Combined FV + FVIII comes from LMAN1 or MCFD2, genes for an ER-Golgi transport pathway, not from F5 and F8.', src: ['bl-mannucci2004', 'bl-peyvandi2016'] },
    { title: 'Screening-test pattern of each rare deficiency', body: '- PT long only: FVII.\n- aPTT long only: FXI (also FVIII, FIX, FXII).\n- PT and aPTT long: FII, FV, FX, combined FV + FVIII.\n- PT, aPTT and TT long: afibrinogenemia or hypofibrinogenemia.\n- All normal: FXIII deficiency; order a FXIII activity assay.', src: ['bl-mannucci2004', 'bl-peyvandi2016'] },
    { title: 'Factor level vs bleeding in RBDs (EN-RBD)', body: 'Strong association only for fibrinogen, FX, FXIII and combined FV + FVIII; weak for FV and FVII; none for FXI. Levels compatible with no symptoms: fibrinogen >100 mg/dL (>1 g/L), FV 12, FV + FVIII 43, FVII 25, FX 56, FXI 26, FXIII 31 U/dL. Severe (grade III) bleeding: undetectable fibrinogen, FV or FXIII; FVII <8, FX <10, FXI <25 U/dL.', src: ['bl-peyvandi2012'] },
    { title: 'Treatment of rare deficiencies (on demand)', body: '- Fibrinogen: concentrate 50-100 mg/kg; prophylaxis 20-30 mg/kg weekly to a trough of 1 g/L (100 mg/dL).\n- FII: PCC 20-40 U/kg; target >10%.\n- FV: virus-inactivated FFP 15-25 mL/kg (no concentrate); target 10%.\n- FVII: rFVIIa 15-30 µg/kg every 4-6 h; target >20%.\n- FX: plasma-derived FX 25 IU/kg or PCC 20-30 U/kg; target >40%.\n- FXI: antifibrinolytic first; FFP 15-20 mL/kg or FXI concentrate 15-20 U/kg.\n- FXIII: rFXIII-A 35 U/kg or plasma FXIII 20-40 U/kg every 4 weeks as prophylaxis.', src: ['bl-peyvandi2016'] },
    { title: 'Acquired bleeding in an adult with no prior history', body: 'New large bruises or muscle bleeds with an isolated long aPTT and low FVIII suggest acquired hemophilia A (peaks postpartum and >60 y). New mucosal bleeding with aortic stenosis or an LVAD suggests acquired von Willebrand syndrome. Both PT and aPTT long with low platelets in a sick patient suggests DIC, liver disease or vitamin K deficiency.', src: ['bl-tiede2020', 'bl-vincentelli2003'] },
    { title: 'Bruising in a young child: TEN-4-FACESp', body: 'In a child <4 y, abuse is a concern with bruising on the Torso, Ear, Neck, Frenulum, Angle of jaw, Cheek (fleshy), Eyelid or Subconjunctiva; any bruise in an infant 4.99 months or younger; or a patterned bruise. Sensitivity 95.6%, specificity 87.1% for abuse (2161 children).', src: ['bl-pierce2021'] },
    { title: 'Bleeding tests in suspected child abuse (AAP 2022)', body: '- Initial screen when testing is indicated: CBC with platelets, PT, aPTT, VWF:Ag, VWF activity, FVIII, FIX.\n- Do not use TEG or ROTEM.\n- Patterned bruises (hand, loop) or bruises on ears, neck or genitals usually need no bleeding workup.\n- After a transfusion, delay testing until donor factors clear.\n- Finding a bleeding disorder does not exclude abuse.', src: ['bl-aap2022'] },
    { title: 'Preoperative bleeding history', body: 'Take a structured personal and family history (ISTH-BAT domains: tooth extraction, surgery, menses, delivery, wounds) before elective surgery. A normal PT and aPTT cannot clear a patient with an abnormal history, because VWD, platelet disorders and FXIII deficiency leave them normal.', src: ['bl-james2021', 'bl-baker2024'] },
  ],
  traps: [
    'Stopping the workup at a normal PT and aPTT: VWD, platelet function disorders, FXIII deficiency and mild FIX or FXI deficiency all pass the screen.',
    'Using one ISTH-BAT cut-off for everyone: it is >=4 for men, >=6 for women and >=3 for children.',
    'Reading a low score in a toddler as reassuring: young children have had few hemostatic challenges.',
    'Letting a normal BAT stop VWF testing in a patient with an affected first-degree relative: the 2021 guideline advises testing anyway.',
    'Treating FXI level as a bleeding predictor: in EN-RBD it showed no association; history decides.',
    'Ordering TEG or ROTEM to screen a bruised child for a bleeding disorder: AAP 2022 advises against it.',
    'Stopping the abuse evaluation once a mild bleeding disorder is found: the two can coexist.',
  ],
};

const qApproach: Question[] = [
  { id: 'bleeding-approach-1', topic: 'bleeding-approach', stem: 'A 34-year-old woman is referred for heavy menses. ISTH-BAT: epistaxis 1, cutaneous 1, menorrhagia 3, tooth extraction 0, postpartum hemorrhage 0. How should the score be read?', choices: ['Abnormal, because any score above 3 is abnormal', 'Abnormal, because menorrhagia scores double', 'Normal, because the female cut-off is >=6', 'Normal, because epistaxis 1 is not counted'], answer: 2, why: 'Her total is 5; in adult women the normal range is 0-5 and abnormal starts at 6 (Elbatarny 2014). A cut-off of 4 applies to men, and no domain is weighted double. A normal BAT does not end the workup if pretest probability is intermediate or high, but the number itself is normal.', src: ['bl-elbatarny2014', 'bl-james2021'] },
  { id: 'bleeding-approach-2', topic: 'bleeding-approach', stem: 'A 16-year-old girl has had heavy menses since menarche at 12 and needed iron. Her mother has type 1 VWD. Her ISTH-BAT is 2. What is the best next step?', choices: ['Measure VWF:Ag, VWF activity and FVIII', 'Reassure: her score is below the pediatric cut-off', 'Repeat the BAT in 1 year', 'Order PT and aPTT only'], answer: 0, why: 'With an affected first-degree relative her pretest probability is high, and the 2021 guideline advises against letting a BAT decide whether to test. PT and aPTT are often normal in type 1 VWD, so ordering them alone can falsely reassure. Waiting a year leaves HMB and iron deficiency untreated.', src: ['bl-james2021'] },
  { id: 'bleeding-approach-3', topic: 'bleeding-approach', stem: 'A 9-day-old boy bleeds from the umbilical stump. PT, aPTT, thrombin time, fibrinogen and platelet count are normal. Which test is most likely to give the diagnosis?', choices: ['Factor VIII assay', 'VWF multimers', 'Platelet aggregation', 'FXIII activity'], answer: 3, why: 'Umbilical stump bleeding with an entirely normal screen points to FXIII deficiency, which no clotting-time test detects; a specific FXIII activity assay is needed. Hemophilia A would prolong the aPTT. VWF and platelet disorders cause mucocutaneous bleeding and rarely present this way in a newborn.', src: ['bl-peyvandi2016', 'bl-mannucci2004'] },
  { id: 'bleeding-approach-4', topic: 'bleeding-approach', stem: 'A 41-year-old man has epistaxis and bleeding after tooth extraction that needed packing. ISTH-BAT 7. CBC, PT, aPTT, TT, VWF:Ag, VWF activity, FVIII, FIX, FXI and platelet LTA are all normal on two occasions. What is the correct label?', choices: ['Type 1 VWD with normalized levels', 'Bleeding disorder of unknown cause', 'Mild inherited platelet function disorder', 'No bleeding disorder'], answer: 1, why: 'A significant bleeding phenotype with a normal ISTH minimum workup defines BDUC (ISTH SSC 2024); it is managed, not dismissed. A platelet function disorder needs an abnormal LTA, and VWD needs low VWF levels. Calling it "no disorder" ignores a score of 7.', src: ['bl-baker2024'] },
  { id: 'bleeding-approach-5', topic: 'bleeding-approach', stem: 'A 3-month-old girl is brought in with a 1-cm bruise on the cheek. The parents report no trauma. What is the most appropriate approach?', choices: ['Reassure the parents; facial bruises are common in infancy', 'Order TEG or ROTEM to screen hemostasis first', 'Check the platelet count and smear only', 'Evaluate for abuse and screen for bleeding disorders'], answer: 3, why: 'Any bruise in an infant 4.99 months or younger is a TEN-4-FACESp trigger; a non-patterned bruise warrants an abuse evaluation in parallel with a bleeding screen (CBC with platelets, PT, aPTT, VWF:Ag, VWF activity, FVIII, FIX). TEG/ROTEM are not recommended, and a platelet count alone misses VWD and hemophilia.', src: ['bl-pierce2021', 'bl-aap2022'] },
  { id: 'bleeding-approach-6', topic: 'bleeding-approach', stem: 'A 28-year-old woman of Ashkenazi Jewish descent bled heavily after tonsillectomy. aPTT is mildly prolonged; PT normal; FXI 22 U/dL. Her brother has FXI 18 U/dL and never bled. What best explains the difference?', choices: ['FXI level correlates poorly with bleeding', 'Her FXI level is the main bleeding determinant', 'Her brother has an inhibitor', 'FXI deficiency is X-linked'], answer: 0, why: 'In EN-RBD there was no association between FXI level and bleeding severity, so relatives with similar levels can bleed differently, mainly after injury to tissues rich in fibrinolysis such as the tonsils. FXI deficiency is autosomal recessive, not X-linked. An inhibitor in a non-bleeding brother explains nothing.', src: ['bl-peyvandi2012', 'bl-peyvandi2016'] },
  { id: 'bleeding-approach-7', topic: 'bleeding-approach', stem: 'A 5-year-old girl of consanguineous parents has easy bruising and gum bleeding. PT and aPTT are both prolonged; fibrinogen and thrombin time are normal. FV is 9 U/dL and FVIII 11 U/dL. Which gene is most likely affected?', choices: ['F5', 'F8', 'LMAN1', 'VWF (von Willebrand factor)'], answer: 2, why: 'A combined, parallel reduction of FV and FVIII to 5-20% is combined FV + FVIII deficiency, caused by LMAN1 or MCFD2 variants that disturb ER-Golgi transport of both factors. Separate F5 and F8 variants would be a coincidence of two rare disorders. VWD lowers FVIII, not FV.', src: ['bl-mannucci2004', 'bl-peyvandi2016'] },
  { id: 'bleeding-approach-8', topic: 'bleeding-approach', stem: 'A 72-year-old man with no bleeding history develops a large forearm hematoma and a thigh muscle bleed. aPTT 64 s, PT normal, FVIII 3 IU/dL, VWF normal. What is the most likely diagnosis?', choices: ['Mild hemophilia A, newly found', 'Acquired hemophilia A', 'Type 2N VWD', 'Lupus anticoagulant'], answer: 1, why: 'New severe soft-tissue bleeding in an older adult with an isolated long aPTT and low FVIII is acquired hemophilia A; confirm with a Bethesda assay. Congenital mild hemophilia would usually have declared itself with surgery or trauma earlier. Lupus anticoagulant does not usually cause bleeding and does not lower FVIII on specific assays.', src: ['bl-tiede2020'] },
  { id: 'bleeding-approach-9', topic: 'bleeding-approach', stem: 'An infant girl with afibrinogenemia is to start prophylaxis. What trough fibrinogen level does current guidance target?', choices: ['1 g/L (100 mg/dL)', '0.5 g/L (50 mg/dL)', '2 g/L (200 mg/dL)', '3 g/L (300 mg/dL)'], answer: 0, why: 'Peyvandi 2016 gives a target trough of 1 g/L, raised from the older 0.5-1 g/L, achieved with fibrinogen concentrate about 20-30 mg/kg weekly. EN-RBD found that a fibrinogen above 100 mg/dL was compatible with no symptoms. Targets of 2-3 g/L are not used for congenital prophylaxis.', src: ['bl-peyvandi2016', 'bl-peyvandi2012'] },
  { id: 'bleeding-approach-10', topic: 'bleeding-approach', stem: 'A 2-year-old boy has isolated PT prolongation (aPTT normal) and bled after a frenulum tear. Vitamin K has been given without change. What is the most likely diagnosis?', choices: ['FXI deficiency', 'FXIII deficiency', 'Hemophilia B', 'FVII deficiency'], answer: 3, why: 'FVII is the only factor tested by the PT alone, and a PT that does not correct with vitamin K points to congenital FVII deficiency, the most common RBD. FXI deficiency and hemophilia B prolong the aPTT, and FXIII deficiency leaves both tests normal.', src: ['bl-peyvandi2016', 'bl-mannucci2004'] },
];

const fcApproach: Flashcard[] = [
  { id: 'fc-bleeding-approach-1', topic: 'bleeding-approach', front: 'Mucocutaneous bleeding points to...', back: 'Primary hemostasis: VWD, platelet function disorders, thrombocytopenia.' },
  { id: 'fc-bleeding-approach-2', topic: 'bleeding-approach', front: 'Deep, delayed bleeding (joints, muscles, post-op oozing) points to...', back: 'A coagulation factor deficiency (hemophilia, rare factor deficiencies).' },
  { id: 'fc-bleeding-approach-3', topic: 'bleeding-approach', front: 'ISTH-BAT: domains, score range, maximum', back: '14 domains, each 0-4 by the worst episode (CNS 0, 3 or 4); maximum 56.' },
  { id: 'fc-bleeding-approach-4', topic: 'bleeding-approach', front: 'ISTH-BAT abnormal cut-offs', back: 'Men >=4, women >=6, children (<18 y) >=3.' },
  { id: 'fc-bleeding-approach-5', topic: 'bleeding-approach', front: 'BDUC: definition', back: 'Significant bleeding phenotype (raised ISTH-BAT) with a normal ISTH minimum workup.' },
  { id: 'fc-bleeding-approach-6', topic: 'bleeding-approach', front: 'ISTH minimum workup before BDUC', back: 'CBC, PT, aPTT, TT, VWF:Ag, VWF function, FVIII, FIX, FXI, platelet LTA.' },
  { id: 'fc-bleeding-approach-7', topic: 'bleeding-approach', front: 'Bleeding disorder with entirely normal PT, aPTT, TT and platelets', back: 'FXIII deficiency (also VWD and platelet function disorders). Order FXIII activity.' },
  { id: 'fc-bleeding-approach-8', topic: 'bleeding-approach', front: 'Inheritance of rare factor deficiencies (I, II, V, VII, X, XI, XIII)', back: 'Autosomal recessive; homozygous 1 in 500,000 to 1 in 2-3 million.' },
  { id: 'fc-bleeding-approach-9', topic: 'bleeding-approach', front: 'Rare deficiencies whose level tracks bleeding strongly (EN-RBD)', back: 'Fibrinogen, FX, FXIII (and combined FV + FVIII). FXI: no association.' },
  { id: 'fc-bleeding-approach-10', topic: 'bleeding-approach', front: 'Combined FV + FVIII deficiency: genes', back: 'LMAN1 or MCFD2 (ER-Golgi transport), not F5 or F8.' },
  { id: 'fc-bleeding-approach-11', topic: 'bleeding-approach', front: 'TEN-4-FACESp', back: 'Child <4 y: bruise on Torso, Ear, Neck, Frenulum, Angle of jaw, Cheek, Eyelid, Subconjunctiva; any bruise at <=4.99 months; patterned bruise.' },
  { id: 'fc-bleeding-approach-12', topic: 'bleeding-approach', front: 'AAP 2022 screen for bleeding disorders in suspected abuse', back: 'CBC with platelets, PT, aPTT, VWF:Ag, VWF activity, FVIII, FIX. No TEG/ROTEM.' },
  { id: 'fc-bleeding-approach-13', topic: 'bleeding-approach', front: 'PBAC', back: 'Pictorial blood loss assessment chart; a score >100 indicates heavy menstrual bleeding (ISTH-BAT menorrhagia 1).' },
  { id: 'fc-bleeding-approach-14', topic: 'bleeding-approach', front: 'Fibrinogen prophylaxis target in congenital afibrinogenemia', back: 'Trough 1 g/L (100 mg/dL); concentrate about 20-30 mg/kg weekly.' },
];

const caseApproach: CaseFile[] = [
  {
    id: 'case-bleeding-approach-1',
    topic: 'bleeding-approach',
    title: 'A bruised 7-month-old',
    setting: 'Pediatric emergency department',
    steps: [
      {
        prompt: 'A 7-month-old boy (synthetic patient) has three bruises: two on the left ear and one on the upper back. He is not yet crawling. The parents say he "bruises easily". What is your first step?',
        data: [{ label: 'Age', value: '7 months, not mobile' }, { label: 'Bruise sites', value: 'Ear (2), torso (1)' }],
        choices: [
          { text: 'Start an abuse evaluation and plan a bleeding screen', correct: true, feedback: 'Right. Ear and torso bruises are TEN-4-FACESp sites; both evaluations run in parallel.' },
          { text: 'Reassure the family and review him in clinic next week', feedback: 'Bruises on the ear and torso of a non-mobile infant are high-risk features; waiting can cost the child.' },
          { text: 'Order TEG to look for a coagulopathy before anything else', feedback: 'AAP 2022 advises against TEG/ROTEM for this purpose.' },
        ],
      },
      {
        prompt: 'Which laboratory screen do you send?',
        choices: [
          { text: 'Platelet count and PT only', feedback: 'Misses VWD and hemophilia B and A in many cases.' },
          { text: 'CBC, PT, aPTT, VWF:Ag, VWF activity, FVIII, FIX', correct: true, feedback: 'This is the AAP 2022 initial screen.' },
          { text: 'Platelet aggregation studies and a bleeding time on the infant', feedback: 'Not first line in an infant; bleeding time is not recommended.' },
        ],
      },
      {
        prompt: 'Results return. How do you read them?',
        data: [
          { label: 'Platelets', value: '310 x 10^9/L' },
          { label: 'PT', value: '12.1 s' },
          { label: 'aPTT', value: '33 s' },
          { label: 'VWF:Ag', value: '0.62 IU/mL' },
          { label: 'VWF:GPIbM', value: '0.58 IU/mL' },
          { label: 'FVIII', value: '0.85 IU/mL' },
          { label: 'FIX', value: '0.68 IU/mL' },
        ],
        choices: [
          { text: 'Mild hemophilia B explains the bruises on the ear and back', feedback: 'FIX 0.68 IU/mL is above the hemophilia range (<0.40 IU/mL), and no factor level explains bruises confined to the ear and back.' },
          { text: 'No bleeding disorder explains this pattern', correct: true, feedback: 'Right. The screen does not support a bleeding disorder, and the bruise sites remain the concern.' },
          { text: 'VWD type 1 is likely', feedback: 'VWF levels are above 0.50 IU/mL.' },
        ],
      },
      {
        prompt: 'A relative asks whether a normal screen "proves" abuse. What do you say?',
        choices: [
          { text: 'Yes: normal tests confirm abuse', feedback: 'Laboratory tests cannot prove abuse; the history, examination and imaging do that work.' },
          { text: 'Tests show no disorder that explains the bruises', correct: true, feedback: 'Right. The screen removes one alternative explanation; child-protection assessment continues.' },
          { text: 'Keep repeating the tests until something abnormal is found', feedback: 'Serial fishing increases false positives; a mild abnormality would not exclude abuse either.' },
        ],
      },
    ],
    takeaway: 'In a child <4 y, TEN-4-FACESp bruises trigger an abuse evaluation; the AAP bleeding screen (CBC, PT, aPTT, VWF:Ag, VWF activity, FVIII, FIX) runs alongside it, not instead of it.',
    src: ['bl-pierce2021', 'bl-aap2022'],
  },
  {
    id: 'case-bleeding-approach-2',
    topic: 'bleeding-approach',
    title: 'A high score with normal tests',
    setting: 'Hematology clinic',
    steps: [
      {
        prompt: 'A 30-year-old woman (synthetic patient) had postpartum hemorrhage needing transfusion, HMB treated with TXA plus an oral contraceptive, and bleeding after wisdom-tooth extraction that needed packing. What is her ISTH-BAT from these three domains?',
        data: [{ label: 'PPH', value: 'Transfusion' }, { label: 'Menorrhagia', value: 'TXA + hormonal therapy' }, { label: 'Tooth extraction', value: 'Packing' }],
        choices: [
          { text: '6, borderline for an adult woman', feedback: 'Each domain scores 3; the total is 9.' },
          { text: '9, abnormal for a woman', correct: true, feedback: 'PPH with transfusion 3, menorrhagia needing antifibrinolytic plus hormones 3, extraction needing packing 3: 9, above the female cut-off of 6.' },
          { text: '12, abnormal', feedback: 'Transfusion for PPH scores 3, not 4 (4 is hysterectomy, artery ligation or embolization).' },
        ],
      },
      {
        prompt: 'CBC, PT and aPTT are normal. What next?',
        choices: [
          { text: 'Stop: the screen is normal', feedback: 'VWD, platelet function and FXIII disorders all pass the screen.' },
          { text: 'VWF:Ag, VWF activity, FVIII, FIX, FXI, TT and LTA', correct: true, feedback: 'This completes the ISTH minimum workup.' },
          { text: 'Whole-exome sequencing before any further phenotypic testing', feedback: 'Phenotypic tests come first; genetics follows a target.' },
        ],
      },
      {
        prompt: 'All tests are normal on two occasions, off drugs that affect platelets.',
        data: [{ label: 'VWF:Ag', value: '0.78 IU/mL' }, { label: 'VWF:GPIbM', value: '0.74 IU/mL' }, { label: 'FVIII', value: '0.95 IU/mL' }, { label: 'LTA', value: 'Normal' }, { label: 'FIX / FXI', value: 'Normal' }],
        choices: [
          { text: 'Bleeding disorder of unknown cause', correct: true, feedback: 'Right: significant phenotype, normal minimum workup.' },
          { text: 'No disorder: discharge', feedback: 'A score of 9 with a transfusion history is a real phenotype that needs a plan.' },
          { text: 'Type 1 VWD', feedback: 'VWF levels are normal.' },
        ],
      },
      {
        prompt: 'She plans a second pregnancy. What belongs in her delivery plan?',
        choices: [
          { text: 'No special plan, since tests are normal', feedback: 'She bled to transfusion before; the plan matters more than the label.' },
          { text: 'Prophylactic FVIII concentrate before labor and for 2 weeks', feedback: 'She has normal FVIII; factor concentrate has no rationale here.' },
          { text: 'Tranexamic acid, platelets available, team aware', correct: true, feedback: 'BDUC is treated with TXA, desmopressin after a trial, or platelet transfusion.' },
        ],
      },
    ],
    takeaway: 'A high ISTH-BAT with a normal ISTH minimum workup is BDUC: name it, and plan TXA, desmopressin (after a trial) or platelets for hemostatic challenges.',
    src: ['bl-baker2024', 'bl-batkey', 'bl-elbatarny2014'],
  },
];

/* ═══════════════════════════ Topic 2: hemophilia A and B */

const hemophilia: Topic = {
  id: 'hemophilia',
  name: 'Hemophilia A and B',
  short: 'Hemophilia',
  pillar: 'bleeding',
  hue: 355,
  icon: 'Dna',
  oneLiner: 'Baseline factor level sets severity; dosing is arithmetic; the therapy list changed more in 2024-2026 than in the decade before.',
  bigIdeas: [
    'Hemophilia A (FVIII) and B (FIX) are X-linked; about 30% arise from new variants, so a negative family history does not exclude them.',
    'Severity is the baseline level: severe <1 IU/dL, moderate 1-5, mild >5 to <40. Women and girls below 0.40 IU/mL have hemophilia, not just carrier status.',
    'Dose = weight x desired rise / recovery: 1 IU/kg raises FVIII about 2 IU/dL and standard FIX about 1 IU/dL.',
    'Inhibitors (about 30% of previously untreated severe hemophilia A) turn factor into water: bypass, tolerize, or use non-factor prophylaxis.',
    'Non-factor agents (emicizumab, marstacimab, concizumab, fitusiran) prevent bleeds but carry thrombotic warnings and distort laboratory tests.',
    'Acquired hemophilia A is an autoimmune disease of older adults and postpartum women: a new isolated long aPTT with bleeding is an emergency.',
  ],
  tools: ['hemophilia-severity', 'factor-dose', 'therapy-landscape'],
  facts: [
    { title: 'Hemophilia A and B: definitions and genetics', body: 'Hemophilia A is inherited deficiency of FVIII (F8 gene), hemophilia B of FIX (F9 gene); both are X-linked. About 30% of cases arise from spontaneous variants, and over 50% of people newly diagnosed with severe hemophilia have no family history. Hemophilia A is 80-85% of cases, B 15-20%.', src: ['bl-wfh2020'] },
    { title: 'Prevalence', body: 'Per 100,000 males: hemophilia A 17.1 (severe 6.0), hemophilia B 3.8 (severe 1.1). Prevalence at birth per 100,000 males: A 24.6, B 5.0, which shows the life-expectancy gap that remains.', src: ['bl-iorio2019'] },
    { title: 'Severity by baseline factor level (WFH 2020)', body: '- Severe: <1 IU/dL (<0.01 IU/mL): spontaneous joint and muscle bleeds.\n- Moderate: 1-5 IU/dL (0.01-0.05 IU/mL): occasional spontaneous bleeds; prolonged bleeding with minor trauma or surgery.\n- Mild: >5 to <40 IU/dL (0.05-0.40 IU/mL): bleeding with major trauma or surgery; spontaneous bleeds rare.', src: ['bl-wfh2020'] },
    { title: 'Carriers, women and girls (ISTH 2021 nomenclature)', body: '- Women/girls with severe (<0.01), moderate (0.01-0.05) or mild (>0.05 to <0.40 IU/mL) hemophilia.\n- Symptomatic carrier: FVIII/FIX >=0.40 IU/mL with a bleeding phenotype; asymptomatic carrier: >=0.40 IU/mL without.\n- Carriers have a median level of 0.60 IU/mL; 28% are <0.40 IU/mL. Measure the level in every known or possible carrier.', src: ['bl-vangalen2021'] },
    { title: 'Diagnosis', body: 'Typical pattern: isolated long aPTT, normal PT and platelets, low FVIII or FIX by a specific assay. Mild deficiency can leave the aPTT normal with some reagents. Check VWF in every new low FVIII: type 2N and type 3 VWD also lower FVIII. In low FIX, exclude vitamin K deficiency and liver disease (FII, FVII, FX also low).', src: ['bl-wfh2020', 'bl-james2021'] },
    { title: 'Target joint and hemarthrosis care', body: 'A target joint is a single joint with >=3 spontaneous bleeds within a consecutive 6-month period. Treat a joint bleed at once with factor plus RICE (rest, ice 15-20 min without direct skin contact, compression, elevation).', src: ['bl-wfh2020'] },
    { title: 'Replacement dose arithmetic', body: 'IU = weight (kg) x desired rise (IU/dL) / expected rise per IU/kg. Standard half-life (SHL) FVIII: 1 IU/kg raises FVIII about 2 IU/dL; half-life about 12 h in adults (shorter in children). SHL FIX: 1 IU/kg raises FIX about 1 IU/dL; half-life 18-24 h. Example: 50 kg, 0 to 100 IU/dL FVIII = 50 x 100 / 2 = 2500 IU.', src: ['bl-wfh2020'] },
    { title: 'Target peak levels (WFH 2020, higher-dose pattern)', body: '- Joint: 40-60 IU/dL for 1-2 days (lower-dose pattern 10-20).\n- Iliopsoas or deep muscle: initial 80-100 (A) / 60-80 (B).\n- Intracranial: 80-100 (A) / 60-80 (B) days 1-7, then 50 / 30 to day 21.\n- Major surgery pre-op: 80-100 (A) / 60-80 (B), tapering over 14 days.\n- Minor surgery pre-op: 50-80.', src: ['bl-wfh2020'] },
    { title: 'Prophylaxis: definitions and targets', body: '- Primary: started before the second clinically evident joint bleed and age 3 y, with no joint disease.\n- Secondary: after >=2 joint bleeds, before joint disease. Tertiary: after joint disease is established.\n- Traditional trough >1 IU/dL; many now target >3-5%. High-dose SHL FVIII: 25-40 IU/kg every 2 days. Severe phenotype should be on prophylaxis.', src: ['bl-wfh2020'] },
    { title: 'Inhibitors: definition and epidemiology', body: 'An inhibitor is an alloantibody that neutralizes infused factor, measured by the Nijmegen-Bethesda assay: positive >0.6 BU (FVIII) or >=0.3 BU (FIX). Low-responding <5.0 BU; high-responding >=5.0 BU. Cumulative incidence about 30% in previously untreated patients with severe hemophilia A, up to 5% in hemophilia B.', src: ['bl-wfh2020'] },
    { title: 'Managing inhibitors', body: '- Bleeds: bypassing agents, rFVIIa 90 µg/kg every 2-3 h or aPCC 50-100 U/kg every 8-12 h (max 200 U/kg/day).\n- Eradication: immune tolerance induction (ITI) succeeds in 70-80% of severe hemophilia A.\n- Hemophilia B with inhibitors: anaphylaxis to FIX in about 50%, and nephrotic syndrome during ITI.', src: ['bl-wfh2020', 'bl-tiede2020'] },
    { title: 'Emicizumab (Hemlibra)', body: 'Bispecific antibody bridging FIXa and FX, replacing FVIIIa cofactor function. Hemophilia A with or without inhibitors, newborn and older. Load 3 mg/kg weekly x4, then 1.5 mg/kg weekly, 3 mg/kg every 2 weeks or 6 mg/kg every 4 weeks SC. Boxed warning: thrombotic microangiopathy and thrombosis when cumulative aPCC >100 U/kg/24 h; if aPCC is unavoidable, WFH advises <=50 U/kg and <=100 U/kg/day. aPTT-based assays read falsely normal: use chromogenic FVIII with bovine reagents.', src: ['bl-hemlibra', 'bl-wfh2020'] },
    { title: 'Anti-TFPI antibodies: marstacimab and concizumab', body: '- Marstacimab (Hympavzi): hemophilia A or B with or without inhibitors, >=6 y (expanded June 2026). >=12 y: 300 mg load then 150 mg weekly SC; 6-<12 y: 150 mg then 75 mg weekly. Boxed warning for thromboembolism added 11/2026. No extra doses for bleeds.\n- Concizumab (Alhemo, 2024): >=12 y, A or B with or without inhibitors; 1 mg/kg day 1 then 0.2 mg/kg daily, adjusted by a week-4 plasma level (<200 ng/mL: 0.25 mg/kg; >4000 ng/mL: 0.15 mg/kg).', src: ['bl-hympavzi', 'bl-hympavzi-pr', 'bl-alhemo'], updated: 'Updated 2026' },
    { title: 'Fitusiran (Qfitlia)', body: 'siRNA that lowers hepatic antithrombin. FDA 2025: hemophilia A or B, with or without inhibitors, >=12 y. Start 50 mg SC every 2 months; measure antithrombin at weeks 4, 12, 20, 24 and keep it 15-35% (step down to 20 then 10 mg if <15%). Boxed warning: thrombotic events and gallbladder disease. Breakthrough bleeds: reduced factor or bypassing doses (FVIII 10 IU/kg, aPCC 30 U/kg, rFVIIa <=45 µg/kg) with doubled interval.', src: ['bl-qfitlia'], updated: 'Approved 2025' },
    { title: 'Gene therapy status, December 2026', body: '- Hemgenix (etranacogene, AAV5 carrying FIX-Padua): adult hemophilia B on prophylaxis or with serious bleeding; one dose 2 x 10^13 gc/kg; not with current or past FIX inhibitor; ALT weekly for 3 months.\n- Roctavian (valoctocogene, hemophilia A): withdrawn from the market, announced February 2026 (commercial, not safety).\n- Beqvez (fidanacogene, hemophilia B): discontinued worldwide, February 2025.', src: ['bl-hemgenix', 'bl-roctavian', 'bl-beqvez'], updated: 'Updated 2026' },
    { title: 'Desmopressin (DDAVP) in mild hemophilia A', body: '0.3 µg/kg IV (max 20 µg) over 15-30 min raises FVIII 3- to 6-fold. Label: hemophilia A with FVIII >5% and no antibodies. Do a trial first. Repeat at 8-12 h, then daily; tachyphylaxis with more frequent use. Restrict fluids; risk of hyponatremia. Generally avoided under 2 y. No effect in hemophilia B.', src: ['bl-ddavp', 'bl-wfh2020', 'bl-connell2021'] },
    { title: 'Antifibrinolytics', body: 'Tranexamic acid: oral 25 mg/kg/dose 3-4 times daily; IV 10 mg/kg/dose 2-3 times daily. Most useful for mouth, nose and menstrual bleeding and dental procedures, as an adjunct to factor or non-factor therapy.', src: ['bl-wfh2020'] },
    { title: 'Acquired hemophilia A (AHA)', body: 'Autoantibody to FVIII; peaks postpartum and >60 y; about half have autoimmune disease or cancer. Isolated long aPTT with low FVIII; inhibitor often shows non-linear (type 2) kinetics; a mixing test cannot confirm or exclude it. Bleeds: rFVIIa 90 µg/kg every 2-3 h, aPCC 50-100 U/kg every 8-12 h (max 200 U/kg/day) or recombinant porcine FVIII 200 U/kg. Immunosuppression: prednisone 1 mg/kg/day; combine with cyclophosphamide or rituximab if FVIII <1% or inhibitor >20 BU. Remission: normal FVIII and undetectable inhibitor.', src: ['bl-tiede2020'] },
  ],
  traps: [
    'Assuming no family history means no hemophilia: about 30% are new variants.',
    'Calling a woman with FVIII 0.25 IU/mL "just a carrier": by ISTH 2021 she has mild hemophilia.',
    'Dosing FIX with the FVIII formula: standard FIX raises the level about 1 IU/dL per IU/kg, half as much as FVIII.',
    'Giving aPCC at full dose to a patient on emicizumab: TMA and thrombosis above 100 U/kg/24 h.',
    'Reading a normal aPTT on emicizumab as "fully corrected": aPTT-based assays are unreliable; use chromogenic FVIII with bovine reagents.',
    'Giving DDAVP for hemophilia B, or in hemophilia A without a trial: it does not raise FIX, and responses vary.',
    'Waiting for a mixing study to decide on acquired hemophilia A: the specific FVIII level and Bethesda titer decide.',
    'Offering Roctavian or Beqvez as current options: both left the market (2026 and 2025).',
  ],
};

const qHemophilia: Question[] = [
  { id: 'hemophilia-1', topic: 'hemophilia', stem: 'A 24-kg boy with severe hemophilia A (no inhibitor) has an acute knee hemarthrosis. Using the WFH higher-dose pattern, you aim for a peak of 50 IU/dL. How much standard half-life FVIII should you give?', choices: ['300 IU', '1200 IU', '2400 IU', '4800 IU', '600 IU'], answer: 4, why: 'IU = 24 kg x 50 IU/dL / 2 = 600 IU, because 1 IU/kg of SHL FVIII raises the level about 2 IU/dL. 1200 IU uses the FIX recovery of 1 IU/dL per IU/kg. 300 IU halves the correct dose, and 2400 IU would target 200 IU/dL.', src: ['bl-wfh2020'] },
  { id: 'hemophilia-2', topic: 'hemophilia', stem: 'A 40-kg girl with severe hemophilia B needs a pre-operative FIX peak of 80 IU/dL before major surgery. Baseline is <1 IU/dL. What dose of standard half-life FIX is closest?', choices: ['1600 IU', '800 IU', '2400 IU', '3200 IU'], answer: 3, why: 'IU = 40 x 80 / 1 = 3200 IU, because 1 IU/kg of SHL FIX raises the level about 1 IU/dL. 1600 IU applies the FVIII recovery of 2, which would leave her near 40 IU/dL at surgery. Note that a girl with FIX <0.01 IU/mL has severe hemophilia under ISTH 2021 nomenclature.', src: ['bl-wfh2020', 'bl-vangalen2021'] },
  { id: 'hemophilia-3', topic: 'hemophilia', stem: 'A 31-year-old woman whose father has hemophilia A has FVIII 0.32 IU/mL and VWF levels of 0.9 IU/mL. She has no bleeding history. How is she classified?', choices: ['Woman with mild hemophilia A', 'Asymptomatic carrier', 'Symptomatic carrier', 'Type 2N von Willebrand disease'], answer: 0, why: 'Under ISTH 2021 nomenclature, a woman with FVIII >0.05 to <0.40 IU/mL has mild hemophilia regardless of bleeding history. Carrier terms (symptomatic or asymptomatic) apply only at >=0.40 IU/mL. She is an obligate carrier as the daughter of an affected man, which points to F8, not 2N.', src: ['bl-vangalen2021'] },
  { id: 'hemophilia-4', topic: 'hemophilia', stem: 'A 9-year-old with severe hemophilia A on emicizumab falls and has a large thigh hematoma. The team plans a bypassing agent. Which choice is safest?', choices: ['aPCC 100 U/kg every 8 h', 'aPCC 200 U/kg as one dose', 'rFVIIa', 'Emicizumab double dose'], answer: 2, why: 'The emicizumab label carries a boxed warning for TMA and thrombosis when cumulative aPCC exceeds 100 U/kg/24 h, and aPCC 100 U/kg every 8 h gives 300 U/kg/day. rFVIIa has not shown this interaction and is preferred for breakthrough bleeds. Extra emicizumab does not treat an acute bleed.', src: ['bl-hemlibra', 'bl-wfh2020'] },
  { id: 'hemophilia-5', topic: 'hemophilia', stem: 'A 14-year-old with severe hemophilia A has a Nijmegen-Bethesda titer of 12 BU after 18 exposure days to FVIII. How is the inhibitor classified?', choices: ['High-responding', 'Low-responding', 'Transient, below positivity', 'Not interpretable before 50 exposure days'], answer: 0, why: 'WFH 2020 classifies inhibitors as low-responding <5.0 BU and high-responding >=5.0 BU; 12 BU is high-responding. The positivity threshold for FVIII inhibitors is >0.6 BU. Most inhibitors arise within the first 50 exposure days, so this timing is typical rather than uninterpretable.', src: ['bl-wfh2020'] },
  { id: 'hemophilia-6', topic: 'hemophilia', stem: 'A 22-year-old man with mild hemophilia A (FVIII 12 IU/dL) needs a dental extraction. A desmopressin trial raised FVIII to 55 IU/dL at 1 h. Which plan fits?', choices: ['FVIII concentrate alone', 'Desmopressin every 6 h for 5 days', 'Fresh frozen plasma', 'Desmopressin plus tranexamic acid'], answer: 3, why: 'A proven DDAVP responder can use desmopressin (0.3 µg/kg, max 20 µg) with tranexamic acid for a dental procedure. Dosing every 6 h for days causes tachyphylaxis and hyponatremia; the label repeats at 8-12 h then daily. Concentrate is not wrong but exposes him to factor without need, and FFP is obsolete for hemophilia.', src: ['bl-ddavp', 'bl-wfh2020'] },
  { id: 'hemophilia-7', topic: 'hemophilia', stem: 'A 68-year-old woman develops extensive bruising and a forearm compartment bleed. aPTT 72 s, PT normal, FVIII 0.5 IU/dL, Bethesda 34 BU. Bleeding is controlled with rFVIIa. Which first-line immunosuppression fits the IAHG 2020 recommendations?', choices: ['Prednisone alone', 'Prednisone plus cyclophosphamide or rituximab', 'IVIG alone', 'No immunosuppression until bleeding recurs again'], answer: 1, why: 'IAHG 2020 suggests combination therapy first line when FVIII is <1% or the inhibitor is >20 BU, both present here. Prednisone alone suits patients with less adverse markers. IVIG is not recommended for inhibitor eradication, and delaying immunosuppression leaves her at risk of fatal bleeding.', src: ['bl-tiede2020'] },
  { id: 'hemophilia-8', topic: 'hemophilia', stem: 'A 15-year-old with severe hemophilia B and a high-titer inhibitor wants subcutaneous prophylaxis. Which agent is approved for him?', choices: ['Fitusiran', 'Emicizumab', 'Etranacogene gene therapy', 'Desmopressin'], answer: 0, why: 'Fitusiran (FDA 2025) is approved for hemophilia A or B, with or without inhibitors, from age 12 (marstacimab and concizumab also fit). Emicizumab replaces FVIIIa and works only in hemophilia A. Etranacogene is for adults and is not given with a current or past FIX inhibitor. Desmopressin does not raise FIX.', src: ['bl-qfitlia', 'bl-hemgenix', 'bl-hemlibra'] },
  { id: 'hemophilia-9', topic: 'hemophilia', stem: 'A 16-year-old started fitusiran 50 mg every 2 months. At week 12 antithrombin activity is 11%. What is the next step?', choices: ['Continue the current dose', 'Increase to 50 mg every month instead', 'Reduce to 20 mg every 2 months', 'Add antithrombin concentrate'], answer: 2, why: 'The label keeps antithrombin activity at 15-35%; below 15% the dose steps down (50 mg to 20 mg every 2 months, then 10 mg, then stop), because thrombotic risk rises at low antithrombin. Monthly dosing is the step for AT >35% after 6 months. Antithrombin concentrate is not part of routine dose management.', src: ['bl-qfitlia'] },
  { id: 'hemophilia-10', topic: 'hemophilia', stem: 'A 7-year-old with severe hemophilia A has had three spontaneous right-knee bleeds in the past 5 months and is treated on demand. What term describes the knee, and what should change?', choices: ['Hemophilic arthropathy; start ITI', 'Chronic synovitis; give DDAVP', 'Target joint; give a single larger dose', 'Target joint; start regular prophylaxis'], answer: 3, why: 'Three or more spontaneous bleeds into one joint within 6 consecutive months define a target joint (WFH 2020). A severe phenotype should be on prophylaxis; on-demand treatment lets joint damage progress. ITI is for inhibitors, and DDAVP has no role in severe hemophilia A.', src: ['bl-wfh2020'] },
];

const fcHemophilia: Flashcard[] = [
  { id: 'fc-hemophilia-1', topic: 'hemophilia', front: 'Hemophilia severity bands', back: 'Severe <1 IU/dL; moderate 1-5; mild >5 to <40 IU/dL.' },
  { id: 'fc-hemophilia-2', topic: 'hemophilia', front: 'Inheritance of hemophilia A and B; share of new variants', back: 'X-linked; about 30% from spontaneous variants.' },
  { id: 'fc-hemophilia-3', topic: 'hemophilia', front: 'Woman with FVIII 0.20 IU/mL (ISTH 2021)', back: 'Woman with mild hemophilia A (>0.05 to <0.40 IU/mL).' },
  { id: 'fc-hemophilia-4', topic: 'hemophilia', front: 'Symptomatic vs asymptomatic carrier', back: 'FVIII/FIX >=0.40 IU/mL with vs without a bleeding phenotype.' },
  { id: 'fc-hemophilia-5', topic: 'hemophilia', front: 'Target joint', back: '>=3 spontaneous bleeds into one joint within a consecutive 6-month period.' },
  { id: 'fc-hemophilia-6', topic: 'hemophilia', front: 'FVIII dose formula', back: 'IU = kg x desired rise (IU/dL) / 2 (SHL FVIII).' },
  { id: 'fc-hemophilia-7', topic: 'hemophilia', front: 'FIX dose formula', back: 'IU = kg x desired rise (IU/dL) / 1 (SHL FIX).' },
  { id: 'fc-hemophilia-8', topic: 'hemophilia', front: 'Inhibitor positivity and high-responder cut-off', back: '>0.6 BU (FVIII), >=0.3 BU (FIX); high-responding >=5.0 BU.' },
  { id: 'fc-hemophilia-9', topic: 'hemophilia', front: 'Primary prophylaxis', back: 'Started before the second joint bleed and age 3 y, with no joint disease.' },
  { id: 'fc-hemophilia-10', topic: 'hemophilia', front: 'Emicizumab: mechanism and key lab caveat', back: 'Bridges FIXa and FX; aPTT-based assays falsely normal, use bovine chromogenic FVIII.' },
  { id: 'fc-hemophilia-11', topic: 'hemophilia', front: 'Emicizumab + aPCC limit', back: 'Boxed TMA/thrombosis risk with cumulative aPCC >100 U/kg/24 h; WFH: <=50 U/kg per dose.' },
  { id: 'fc-hemophilia-12', topic: 'hemophilia', front: 'Fitusiran target antithrombin activity', back: '15-35%.' },
  { id: 'fc-hemophilia-13', topic: 'hemophilia', front: 'Desmopressin dose and expected FVIII rise', back: '0.3 µg/kg IV, max 20 µg; 3- to 6-fold rise.' },
  { id: 'fc-hemophilia-14', topic: 'hemophilia', front: 'Gene therapies on the US market, December 2026', back: 'Hemgenix (hemophilia B). Roctavian withdrawn 2026; Beqvez discontinued 2025.' },
  { id: 'fc-hemophilia-15', topic: 'hemophilia', front: 'AHA: when to combine immunosuppressants first line', back: 'FVIII <1% or inhibitor >20 BU (IAHG 2020).' },
];

const caseHemophilia: CaseFile[] = [
  {
    id: 'case-hemophilia-1',
    topic: 'hemophilia',
    title: 'Oozing after circumcision',
    setting: 'Newborn nursery, day 8',
    steps: [
      {
        prompt: 'An 8-day-old boy (synthetic patient, 3.6 kg) oozes from a circumcision done 10 hours ago. No family history of bleeding. What do you send first?',
        data: [{ label: 'Hemoglobin', value: '13.9 g/dL' }, { label: 'Platelets', value: '285 x 10^9/L' }],
        choices: [
          { text: 'PT, aPTT, fibrinogen and FVIII/FIX assays', correct: true, feedback: 'Delayed oozing after a procedure points to a factor deficiency; specific assays follow a long aPTT.' },
          { text: 'Platelet aggregation studies', feedback: 'Delayed oozing hours after a cut is the factor pattern, and platelet count is normal.' },
          { text: 'Nothing: normal family history excludes hemophilia', feedback: 'Over half of newly diagnosed severe hemophilia has no family history.' },
        ],
      },
      {
        prompt: 'Results are back.',
        data: [{ label: 'PT', value: 'Normal' }, { label: 'aPTT', value: '96 s', flag: 'high' }, { label: 'FVIII', value: '<1 IU/dL', flag: 'low' }, { label: 'FIX', value: 'Normal for age' }, { label: 'VWF:Ag', value: '1.4 IU/mL' }],
        choices: [
          { text: 'Type 3 VWD', feedback: 'VWF is normal; type 3 would show virtually absent VWF.' },
          { text: 'Moderate hemophilia A', feedback: 'Moderate is 1-5 IU/dL.' },
          { text: 'Severe hemophilia A', correct: true, feedback: 'FVIII <1 IU/dL with normal VWF.' },
        ],
      },
      {
        prompt: 'You aim for about 80 IU/dL to stop the bleed. Which dose of standard half-life FVIII?',
        choices: [
          { text: 'About 144 IU (one 250-IU vial)', correct: true, feedback: '3.6 x 80 / 2 = 144 IU; infants clear FVIII faster, so check response and redose sooner.' },
          { text: 'About 290 IU (two 250-IU vials, rounded up)', feedback: 'That uses a recovery of 1 IU/dL per IU/kg, which applies to FIX.' },
          { text: 'Fresh frozen plasma 15 mL/kg', feedback: 'With a confirmed diagnosis, use virus-inactivated factor concentrate.' },
          { text: 'Desmopressin 0.3 µg/kg', feedback: 'No stored FVIII to release in severe hemophilia; DDAVP is avoided in infants.' },
        ],
      },
      {
        prompt: 'The family asks about long-term care. What is the best plan?',
        choices: [
          { text: 'On-demand factor until the first joint bleed', feedback: 'Primary prophylaxis should start before the second joint bleed and age 3; waiting allows joint damage.' },
          { text: 'Prophylaxis early: emicizumab or factor', correct: true, feedback: 'Emicizumab is approved from birth; factor prophylaxis is the alternative.' },
          { text: 'Gene therapy in infancy', feedback: 'The only marketed hemophilia gene therapy (Hemgenix) is for adults with hemophilia B.' },
        ],
      },
      {
        prompt: 'What do you offer the mother?',
        choices: [
          { text: 'No testing: carriers do not bleed', feedback: '28% of carriers have levels <0.40 IU/mL, that is mild hemophilia.' },
          { text: 'FVIII level and F8 genetic testing', correct: true, feedback: 'Measure her level (median carrier 0.60 IU/mL) and offer genetics; about 30% of cases are de novo.' },
          { text: 'Desmopressin before any future dental work', feedback: 'Treatment decisions follow her measured level and a trial, not a reflex.' },
        ],
      },
    ],
    takeaway: 'Delayed oozing after circumcision with a long aPTT is hemophilia until proven otherwise; dose FVIII as kg x rise / 2, start prophylaxis early, and measure the mother.',
    src: ['bl-wfh2020', 'bl-vangalen2021', 'bl-hemlibra', 'bl-hemgenix'],
  },
  {
    id: 'case-hemophilia-2',
    topic: 'hemophilia',
    title: 'Bruising three months after delivery',
    setting: 'Emergency department',
    steps: [
      {
        prompt: 'A 32-year-old woman (synthetic patient), 3 months postpartum, has large bruises on both arms and a painful swollen calf. No prior bleeding.',
        data: [{ label: 'aPTT', value: '61 s', flag: 'high' }, { label: 'PT', value: '11.8 s' }, { label: 'Platelets', value: '260 x 10^9/L' }, { label: 'Hemoglobin', value: '8.4 g/dL', flag: 'low' }],
        choices: [
          { text: 'Lupus anticoagulant; no treatment', feedback: 'LA rarely causes this bleeding; new soft-tissue bleeding with a long aPTT needs FVIII measured now.' },
          { text: 'FVIII, FIX, FXI and Bethesda assay', correct: true, feedback: 'Postpartum AHA is the leading concern.' },
          { text: 'Wait for a 2-hour incubated mixing study', feedback: 'IAHG 2020: a mixing test can neither confirm nor exclude AHA; do not delay.' },
        ],
      },
      {
        prompt: 'FVIII is 2 IU/dL and the inhibitor 24 BU. She is still bleeding into the calf. Hemostatic treatment?',
        data: [{ label: 'FVIII', value: '2 IU/dL', flag: 'low' }, { label: 'Inhibitor', value: '24 BU', flag: 'high' }],
        choices: [
          { text: 'Standard human FVIII concentrate 50 IU/kg', feedback: 'The autoantibody neutralizes human FVIII.' },
          { text: 'Desmopressin 0.3 µg/kg', feedback: 'Released FVIII is neutralized; not effective at this titer.' },
          { text: 'rFVIIa 90 µg/kg every 2-3 h', correct: true, feedback: 'A bypassing agent (or rpFVIII, or aPCC 50-100 U/kg every 8-12 h) is first-line.' },
        ],
      },
      {
        prompt: 'Which immunosuppression do you start?',
        choices: [
          { text: 'Prednisone 1 mg/kg/day with rituximab', correct: true, feedback: 'Inhibitor >20 BU: IAHG 2020 suggests combination therapy first line.' },
          { text: 'None; postpartum AHA always resolves', feedback: 'Spontaneous remission occurs, but bleeding risk persists until FVIII recovers.' },
          { text: 'Emicizumab alone, no immunosuppression', feedback: 'In 2020 the IAHG advised against emicizumab outside trials, and it does not eradicate the inhibitor.' },
        ],
      },
      {
        prompt: 'How do you define and follow remission?',
        choices: [
          { text: 'aPTT normal once', feedback: 'Remission is defined by FVIII and the inhibitor, not the aPTT.' },
          { text: 'FVIII normal and inhibitor undetectable; FVIII monthly', correct: true, feedback: 'Check FVIII monthly for the first 6 months after remission.' },
          { text: 'Inhibitor below 5 BU on two samples, whatever the FVIII level', feedback: 'A falling titer is progress, not remission.' },
        ],
      },
    ],
    takeaway: 'A new isolated long aPTT with bleeding in a postpartum or older patient is AHA until FVIII and Bethesda say otherwise; bypass, immunosuppress, and follow FVIII.',
    src: ['bl-tiede2020'],
  },
];

/* ═══════════════════════════ Topic 3: von Willebrand disease */

const vwd: Topic = {
  id: 'vwd',
  name: 'von Willebrand disease',
  short: 'VWD',
  pillar: 'bleeding',
  hue: 5,
  icon: 'Droplets',
  oneLiner: 'The commonest inherited bleeding disorder: diagnose by level (<0.30, or <0.50 with bleeding) and by ratio (<0.7), then subtype with multimers, binding assays or genetics.',
  bigIdeas: [
    'VWF does two jobs: it tethers platelets to collagen through GPIb (largest multimers work best) and it carries FVIII, protecting it from clearance.',
    'ASH ISTH NHF WFH 2021: type 1 when VWF <0.30 IU/mL regardless of bleeding, or <0.50 IU/mL with abnormal bleeding; type 2 when platelet-dependent activity/antigen <0.7.',
    'Type 2 subtypes are defined by what fails: 2A loses large multimers, 2B binds platelets too avidly, 2M binds poorly with normal multimers, 2N cannot carry FVIII.',
    'VWF is an acute-phase reactant that rises with stress, pregnancy, inflammation and age, and runs lowest in blood group O: one normal result does not exclude VWD.',
    'Treatment: desmopressin after a trial (not in 2B), tranexamic acid, VWF concentrate; target VWF activity and FVIII >=0.50 IU/mL for surgery.',
    'New mucosal bleeding with aortic stenosis, an LVAD or an MPN is acquired von Willebrand syndrome; fix the cause.',
  ],
  tools: ['vwd-pathway', 'vwd-typer', 'multimer-gel'],
  facts: [
    { title: 'VWF: definition and functions', body: 'Von Willebrand factor is a multimeric plasma glycoprotein made by endothelial cells and megakaryocytes. It binds collagen and platelet GPIb to start the platelet plug, and it carries FVIII in plasma, protecting it from early clearance. The largest (high-molecular-weight, HMW) multimers are the most hemostatically active.', src: ['bl-james2021'] },
    { title: 'Prevalence', body: 'VWD prevalence estimates range from about 1 in 100 (laboratory screening) to 1 in 10,000; about 1 in 1000 people are seen for symptomatic VWD in primary care. It is the most common inherited bleeding disorder.', src: ['bl-james2021'] },
    { title: 'Types: definitions', body: '- Type 1: partial quantitative deficiency of functionally normal VWF. Type 1C: increased clearance.\n- 2A: reduced platelet-dependent function with loss of HMW multimers.\n- 2B: gain of function, increased affinity for platelet GPIb; loss of HMW multimers, often thrombocytopenia.\n- 2M: reduced binding to GPIb or collagen with normal multimers.\n- 2N: reduced binding of FVIII; low FVIII, normal VWF.\n- Type 3: virtual absence of VWF, very low FVIII.', src: ['bl-james2021'] },
    { title: 'Type 1 diagnostic cut-offs (2021)', body: 'Type 1 VWD: VWF level <0.30 IU/mL regardless of bleeding, or <0.50 IU/mL with abnormal bleeding. If the local lower limit of normal is <0.50 IU/mL, use it. Levels 0.30-0.50 IU/mL without abnormal bleeding are called low VWF and do not meet the definition of VWD.', src: ['bl-james2021'], updated: 'ASH ISTH NHF WFH 2021' },
    { title: 'Type 2: the ratio and the assay', body: 'A platelet-dependent activity/VWF:Ag ratio <0.7 (not <0.5) confirms type 2 (2A, 2B or 2M). Newer platelet-binding assays (VWF:GPIbM, VWF:GPIbR) are suggested over VWF:RCo, which is less precise and is falsely low with a common VWF polymorphism.', src: ['bl-james2021'] },
    { title: 'Subtyping tests (2021)', body: '- 2A vs 2M: multimer analysis or VWF:CB/VWF:Ag (collagen binding).\n- 2B: targeted VWF genetic testing over low-dose RIPA (ristocetin-induced platelet aggregation).\n- 2N: VWF:FVIIIB (FVIII binding) or targeted genetics.\n- 1C: desmopressin trial with 1-h and 4-h levels over the VWFpp/VWF:Ag ratio.', src: ['bl-james2021'] },
    { title: 'Blood group O and other modifiers', body: 'Mean VWF:Ag by blood group: O 74.8, A 105.9, B 116.9, AB 123.3 U/dL; 77% of type 1 patients in Gill 1987 were group O. The 2021 guideline does not require ABO-specific ranges. VWF rises with age, stress, bleeding, trauma, pregnancy, estrogen and inflammation: test at baseline and repeat when suspicion is high.', src: ['bl-gill1987', 'bl-james2021'] },
    { title: 'Levels that normalize with age', body: 'In a patient with type 1 VWD whose VWF levels have risen into the normal range with age, the 2021 guideline suggests reconsidering rather than removing the diagnosis, because bleeding can persist.', src: ['bl-james2021'] },
    { title: 'Type 3 VWD', body: 'Autosomal recessive; VWF:Ag and activity virtually undetectable (<0.05 IU/mL) and FVIII very low, so joint and muscle bleeds occur as in hemophilia. Desmopressin is ineffective; treat with VWF-containing concentrate. Parents are usually asymptomatic heterozygotes.', src: ['bl-james2021', 'bl-connell2021'] },
    { title: 'Desmopressin in VWD', body: 'Do a trial before therapeutic use; do not treat with desmopressin without trial results. Dose 0.3 µg/kg IV, maximum 20 µg. Generally contraindicated in type 2B (thrombocytopenia), in children <2 y and with seizure disorders; restrict fluids (label: 1 h before to 8 h after) because of hyponatremia. Tachyphylaxis with repeated doses.', src: ['bl-connell2021', 'bl-ddavp'] },
    { title: 'Tranexamic acid dosing', body: 'Oral 25 mg/kg (typically 1000-1300 mg) three times daily; useful for mucosal, dental and menstrual bleeding, alone for minor problems or with desmopressin or concentrate.', src: ['bl-connell2021'] },
    { title: 'Surgery targets (2021)', body: '- Major surgery: FVIII and VWF activity >=0.50 IU/mL for at least 3 days after surgery.\n- Minor surgery: raise VWF activity to >=0.50 IU/mL with desmopressin or concentrate, plus tranexamic acid, rather than TXA alone.', src: ['bl-connell2021'] },
    { title: 'Pregnancy and delivery (2021)', body: 'Neuraxial anesthesia in labor: target VWF activity 0.50-1.50 IU/mL rather than >1.50 IU/mL. Postpartum: tranexamic acid in type 1 VWD or low VWF. VWF rises in pregnancy and falls quickly after delivery, so plan for the postpartum weeks.', src: ['bl-connell2021', 'bl-james2021'] },
    { title: 'Heavy menstrual bleeding in VWD', body: 'The 2021 guideline suggests hormonal therapy (combined hormonal contraception or levonorgestrel IUS) or tranexamic acid over desmopressin; if pregnancy is desired, tranexamic acid over desmopressin.', src: ['bl-connell2021'] },
    { title: 'Prophylaxis and antithrombotics', body: 'Long-term prophylaxis with VWF concentrate is suggested for severe and frequent bleeding. When cardiovascular disease requires antiplatelet or anticoagulant therapy, the guideline suggests giving it, with a bleeding plan, over withholding it.', src: ['bl-connell2021'] },
    { title: 'Acquired von Willebrand syndrome (AVWS)', body: 'No personal or family history; later onset; ratio often <0.7. Mechanisms: shear-induced ADAMTS13 cleavage of HMW multimers (aortic stenosis, LVAD), adsorption onto platelets (essential thrombocythemia) or tumor cells, autoantibodies (MGUS: IVIG works in IgG, not IgM), reduced synthesis (hypothyroidism). Treat the cause.', src: ['bl-franchini2020'] },
    { title: 'Aortic stenosis and Heyde syndrome', body: 'Loss of the largest multimers (acquired type 2A pattern) is found in 67-92% of patients with severe aortic stenosis; 21% had mucocutaneous bleeding. The defect corrects on day 1 after valve replacement and recurs with patient-prosthesis mismatch. Angiodysplasia GI bleeding with AS is Heyde syndrome.', src: ['bl-vincentelli2003'] },
    { title: 'Guideline status, 2025', body: 'The 2025 ASH ISTH NBDF WFH monitoring report found no study (literature to July 2024) that would change the direction or strength of any 2021 VWD recommendation; the 2021 guidelines stand.', src: ['bl-james2025'], updated: 'Reviewed 2025' },
  ],
  traps: [
    'Using the old <0.30 IU/mL threshold alone: with abnormal bleeding, VWF <0.50 IU/mL is type 1 VWD.',
    'Using a ratio cut-off of <0.5 to call type 2: the 2021 guideline uses <0.7.',
    'Giving desmopressin in type 2B: it releases abnormal VWF and can worsen thrombocytopenia.',
    'Labeling isolated low FVIII with normal VWF as hemophilia A carrier without considering 2N (autosomal recessive, VWF:FVIIIB).',
    'Excluding VWD on one normal result drawn in pregnancy, after exercise, during inflammation or on estrogen.',
    'Applying ABO-specific reference ranges: the 2021 guideline does not require them.',
    'Removing a type 1 diagnosis because levels normalized with age: reconsider, do not remove.',
    'Missing AVWS in an older patient with new mucosal bleeding and aortic stenosis, an LVAD or ET.',
  ],
};

const qVwd: Question[] = [
  { id: 'vwd-1', topic: 'vwd', stem: 'A 26-year-old woman has heavy menses and bleeding after tooth extraction (ISTH-BAT 8). VWF:Ag 0.42 IU/mL, VWF:GPIbM 0.40 IU/mL, FVIII 0.55 IU/mL; repeat results are similar. What is the diagnosis by 2021 criteria?', choices: ['Type 1 VWD', 'Low VWF, not VWD', 'Type 2M VWD', 'Normal variant of blood group O'], answer: 0, why: 'VWF between 0.30 and 0.50 IU/mL with abnormal bleeding meets the 2021 definition of type 1 VWD. "Low VWF" applies only without abnormal bleeding. The ratio is 0.95, so type 2 is not supported, and the guideline does not use ABO-specific ranges to explain away low levels.', src: ['bl-james2021'] },
  { id: 'vwd-2', topic: 'vwd', stem: 'A 19-year-old man has epistaxis. VWF:Ag 0.48 IU/mL, VWF:GPIbM 0.22 IU/mL, FVIII 0.52 IU/mL. Multimers show loss of HMW forms. Platelets 245 x 10^9/L. What is the most likely type?', choices: ['Type 1', 'Type 2N', 'Type 2A', 'Type 3'], answer: 2, why: 'The activity/antigen ratio is 0.46 (<0.7), so this is type 2; loss of HMW multimers with a normal platelet count fits 2A. 2B is the alternative with HMW loss but usually shows thrombocytopenia or increased low-dose RIPA. 2N has normal VWF activity and a low FVIII.', src: ['bl-james2021'] },
  { id: 'vwd-3', topic: 'vwd', stem: 'A 23-year-old woman with mucosal bleeding has a platelet count of 88 x 10^9/L, ratio 0.38 and loss of HMW multimers. Her mother has the same pattern. Which test does the 2021 guideline suggest to confirm the subtype?', choices: ['Low-dose ristocetin-induced aggregation', 'VWF:FVIIIB', 'VWFpp/VWF:Ag ratio', 'Targeted VWF genetic testing'], answer: 3, why: 'For suspected 2B the 2021 guideline suggests targeted genetic testing over low-dose RIPA, which is technically demanding and less available. VWF:FVIIIB tests for 2N, and the VWFpp/VWF:Ag ratio relates to increased clearance (1C). Genetics also separates 2B from platelet-type VWD (GP1BA).', src: ['bl-james2021'] },
  { id: 'vwd-4', topic: 'vwd', stem: 'A 30-year-old man with suspected type 2B VWD is scheduled for wisdom-tooth extraction. Which hemostatic plan should be avoided?', choices: ['VWF concentrate before the procedure', 'Desmopressin 0.3 µg/kg', 'Tranexamic acid for 7 days', 'Local hemostatic measures'], answer: 1, why: 'Desmopressin is generally contraindicated in type 2B because it releases the gain-of-function VWF, which binds platelets and can worsen thrombocytopenia. VWF concentrate, tranexamic acid and local measures are appropriate. For minor surgery the 2021 guideline targets VWF activity >=0.50 IU/mL plus TXA.', src: ['bl-connell2021', 'bl-ddavp'] },
  { id: 'vwd-5', topic: 'vwd', stem: 'A 4-year-old boy has a knee hemarthrosis. FVIII 0.09 IU/mL, VWF:Ag 0.92 IU/mL, VWF:GPIbM 0.88 IU/mL. His parents are first cousins; his sister has a similar FVIII. Which test is most useful next?', choices: ['VWF multimers', 'Low-dose RIPA', 'Platelet light transmission aggregometry', 'VWF:FVIIIB binding assay'], answer: 3, why: 'Low FVIII with normal VWF in a girl and a boy of consanguineous parents suggests autosomal recessive type 2N VWD rather than X-linked hemophilia A; VWF:FVIIIB or targeted genetics confirms it. Multimers are normal in 2N. RIPA and aggregometry test platelet binding, which is normal.', src: ['bl-james2021'] },
  { id: 'vwd-6', topic: 'vwd', stem: 'A woman with type 1 VWD (baseline VWF activity 0.35 IU/mL) is in labor at 39 weeks. Her third-trimester VWF activity is 0.92 IU/mL. She requests an epidural. What does the 2021 guideline advise?', choices: ['Neuraxial is reasonable with VWF activity 0.50-1.50 IU/mL', 'Avoid neuraxial anesthesia in all VWD', 'Raise VWF activity above 1.50 IU/mL with concentrate first', 'Give desmopressin before the epidural'], answer: 0, why: 'The 2021 guideline suggests targeting VWF activity 0.50-1.50 IU/mL for neuraxial anesthesia rather than >1.50 IU/mL; her level of 0.92 is in range. Blanket avoidance is not advised. Desmopressin is unnecessary at this level and adds hyponatremia risk around delivery.', src: ['bl-connell2021'] },
  { id: 'vwd-7', topic: 'vwd', stem: 'A 78-year-old man with severe aortic stenosis has recurrent melena from small-bowel angiodysplasia. VWF:Ag 0.85 IU/mL, VWF:GPIbM 0.41 IU/mL, loss of HMW multimers. What is the definitive treatment of the hemostatic defect?', choices: ['Lifelong VWF concentrate', 'Desmopressin weekly', 'Aortic valve replacement', 'IVIG'], answer: 2, why: 'Shear stress across the stenotic valve unfolds VWF and ADAMTS13 cleaves the largest multimers (acquired type 2A pattern). Valve replacement corrects the defect from the first postoperative day, unless patient-prosthesis mismatch persists. IVIG helps IgG-MGUS-related AVWS, not shear-related loss.', src: ['bl-vincentelli2003', 'bl-franchini2020'] },
  { id: 'vwd-8', topic: 'vwd', stem: 'A 21-year-old woman with type 1 VWD has heavy menstrual bleeding and does not plan pregnancy now. Which first-line option does the 2021 guideline suggest over desmopressin?', choices: ['Regular VWF concentrate prophylaxis each cycle', 'Hormonal therapy or tranexamic acid', 'Endometrial ablation', 'Platelet transfusion'], answer: 1, why: 'For HMB in VWD the guideline suggests hormonal therapy or tranexamic acid over desmopressin; if she wishes to conceive, tranexamic acid. Concentrate prophylaxis is for severe, frequent bleeding. Ablation removes fertility and is not first line, and platelets have no role in type 1 VWD.', src: ['bl-connell2021'] },
  { id: 'vwd-9', topic: 'vwd', stem: 'A desmopressin trial in a 25-year-old with type 1 VWD gives VWF activity 0.28 IU/mL at baseline, 0.96 IU/mL at 1 h and 0.33 IU/mL at 4 h. What does this pattern suggest?', choices: ['Type 1C (increased clearance)', 'Type 2B', 'Desmopressin non-responder', 'Pre-analytical laboratory error in one sample'], answer: 0, why: 'A good 1-h rise that falls back by 4 h indicates increased VWF clearance, type 1C; the 2021 guideline prefers this 1-h and 4-h trial over the VWFpp/VWF:Ag ratio. A non-responder would not rise at 1 h. 2B is a qualitative defect with a low ratio and thrombocytopenia.', src: ['bl-james2021'] },
  { id: 'vwd-10', topic: 'vwd', stem: 'A 15-year-old girl with HMB has blood group O. VWF:Ag 0.46 IU/mL and VWF activity 0.44 IU/mL on two samples; ISTH-BAT 5. A colleague suggests using an O-specific reference range, which would make her normal. What is the best response?', choices: ['Agree: use the O-specific range', 'Repeat in 5 years', 'Order genetic testing before calling it', 'She has type 1 VWD by 2021 criteria'], answer: 3, why: 'The 2021 guideline does not require ABO-specific ranges, and VWF <0.50 IU/mL with abnormal bleeding (BAT 5 is >=3, the pediatric cut-off) meets the type 1 definition. Blood group O lowers VWF but the bleeding risk is real. Genetic testing is not required to diagnose type 1 VWD.', src: ['bl-james2021', 'bl-elbatarny2014'] },
];

const fcVwd: Flashcard[] = [
  { id: 'fc-vwd-1', topic: 'vwd', front: 'Type 1 VWD (2021)', back: 'VWF <0.30 IU/mL regardless of bleeding, or <0.50 IU/mL with abnormal bleeding.' },
  { id: 'fc-vwd-2', topic: 'vwd', front: 'Low VWF', back: 'VWF 0.30-0.50 IU/mL without abnormal bleeding; not VWD.' },
  { id: 'fc-vwd-3', topic: 'vwd', front: 'Ratio that defines type 2 (2A, 2B, 2M)', back: 'Platelet-dependent activity / VWF:Ag <0.7.' },
  { id: 'fc-vwd-4', topic: 'vwd', front: 'Preferred VWF activity assays', back: 'VWF:GPIbM or VWF:GPIbR over VWF:RCo.' },
  { id: 'fc-vwd-5', topic: 'vwd', front: 'Type 2A', back: 'Reduced platelet-dependent function with loss of HMW multimers.' },
  { id: 'fc-vwd-6', topic: 'vwd', front: 'Type 2B', back: 'Gain-of-function GPIb binding; HMW loss, thrombocytopenia; confirm by genetics; avoid DDAVP.' },
  { id: 'fc-vwd-7', topic: 'vwd', front: 'Type 2M', back: 'Reduced binding to GPIb or collagen with normal multimers.' },
  { id: 'fc-vwd-8', topic: 'vwd', front: 'Type 2N', back: 'Reduced FVIII binding; low FVIII, normal VWF; autosomal recessive; VWF:FVIIIB.' },
  { id: 'fc-vwd-9', topic: 'vwd', front: 'Type 3', back: 'Virtually absent VWF, very low FVIII; DDAVP ineffective.' },
  { id: 'fc-vwd-10', topic: 'vwd', front: 'Type 1C: how to confirm', back: 'Desmopressin trial with 1-h and 4-h levels (fall by 4 h).' },
  { id: 'fc-vwd-11', topic: 'vwd', front: 'Major surgery target in VWD', back: 'FVIII and VWF activity >=0.50 IU/mL for at least 3 days.' },
  { id: 'fc-vwd-12', topic: 'vwd', front: 'Neuraxial anesthesia target in VWD', back: 'VWF activity 0.50-1.50 IU/mL.' },
  { id: 'fc-vwd-13', topic: 'vwd', front: 'Mean VWF:Ag in blood group O vs AB', back: '74.8 vs 123.3 U/dL (Gill 1987); ABO-specific ranges not required (2021).' },
  { id: 'fc-vwd-14', topic: 'vwd', front: 'AVWS in aortic stenosis: mechanism and cure', back: 'Shear plus ADAMTS13 cleavage of HMW multimers; corrected by valve replacement.' },
  { id: 'fc-vwd-15', topic: 'vwd', front: 'Desmopressin dose in VWD', back: '0.3 µg/kg IV, maximum 20 µg, after a trial.' },
];

const caseVwd: CaseFile[] = [
  {
    id: 'case-vwd-1',
    topic: 'vwd',
    title: 'A 14-year-old with heavy menses',
    setting: 'Adolescent gynecology clinic',
    steps: [
      {
        prompt: 'A 14-year-old girl (synthetic patient) has had periods lasting 9 days with flooding since menarche 14 months ago. She bled for a day after a tooth extraction and has nosebleeds monthly. Ferritin is low. What first?',
        data: [{ label: 'Hemoglobin', value: '9.8 g/dL', flag: 'low' }, { label: 'Ferritin', value: '6 ng/mL', flag: 'low' }],
        choices: [
          { text: 'Iron and an oral contraceptive; no tests', feedback: 'HMB since menarche with other bleeding symptoms needs a bleeding workup before hormones raise VWF.' },
          { text: 'ISTH-BAT, CBC, PT, aPTT, VWF:Ag, VWF activity, FVIII', correct: true, feedback: 'Test VWF up front; draw before starting estrogen, which raises VWF.' },
          { text: 'Platelet function testing only, then hormones if abnormal', feedback: 'VWD is the most common inherited cause of HMB; test VWF.' },
        ],
      },
      {
        prompt: 'Her ISTH-BAT is 7. Results:',
        data: [{ label: 'PT / aPTT', value: 'Normal' }, { label: 'VWF:Ag', value: '0.38 IU/mL', flag: 'low' }, { label: 'VWF:GPIbM', value: '0.35 IU/mL', flag: 'low' }, { label: 'FVIII', value: '0.58 IU/mL' }, { label: 'Platelets', value: '262 x 10^9/L' }],
        choices: [
          { text: 'Low VWF, no diagnosis', feedback: 'With abnormal bleeding (BAT 7, cut-off 3 for children), <0.50 IU/mL is type 1 VWD.' },
          { text: 'Type 2A VWD', feedback: 'Ratio 0.35/0.38 = 0.92, above 0.7.' },
          { text: 'Type 1 VWD', correct: true, feedback: 'Level <0.50 with abnormal bleeding; ratio >=0.7. Confirm on a second sample.' },
        ],
      },
      {
        prompt: 'Which treatment for her heavy menstrual bleeding?',
        choices: [
          { text: 'Hormonal therapy or tranexamic acid', correct: true, feedback: 'Suggested over desmopressin by the 2021 guideline; plus iron.' },
          { text: 'Desmopressin nasal spray each cycle, no trial', feedback: 'Desmopressin is not given without trial results and is not preferred for HMB.' },
          { text: 'Monthly VWF concentrate prophylaxis', feedback: 'Reserved for severe and frequent bleeding not controlled otherwise.' },
        ],
      },
      {
        prompt: 'She needs tonsillectomy next year. How do you plan?',
        choices: [
          { text: 'Tranexamic acid alone', feedback: 'The guideline suggests raising VWF activity to >=0.50 IU/mL plus TXA over TXA alone.' },
          { text: 'Desmopressin trial now, then a surgical plan', correct: true, feedback: 'Trial at 1 h and 4 h; if she reaches >=0.50 IU/mL and stays up, desmopressin plus TXA; otherwise concentrate.' },
          { text: 'Platelet transfusion on the morning of surgery', feedback: 'Platelets do not correct type 1 VWD.' },
        ],
      },
    ],
    takeaway: 'HMB since menarche plus other bleeding in a teenager: score it, test VWF before hormones, diagnose type 1 at <0.50 IU/mL with bleeding, and plan surgery around a desmopressin trial.',
    src: ['bl-james2021', 'bl-connell2021', 'bl-elbatarny2014'],
  },
  {
    id: 'case-vwd-2',
    topic: 'vwd',
    title: 'Melena and a systolic murmur',
    setting: 'Gastroenterology ward',
    steps: [
      {
        prompt: 'A 76-year-old man (synthetic patient) has recurrent melena. Capsule endoscopy shows small-bowel angiodysplasia. He has a harsh systolic murmur. No bleeding history before age 70.',
        data: [{ label: 'Hemoglobin', value: '7.6 g/dL', flag: 'low' }, { label: 'Platelets', value: '210 x 10^9/L' }, { label: 'PT / aPTT', value: 'Normal' }],
        choices: [
          { text: 'Echocardiogram and VWF studies with multimers', correct: true, feedback: 'Suspect Heyde syndrome: aortic stenosis with acquired VWS.' },
          { text: 'Bone marrow biopsy', feedback: 'Normal counts; nothing points to marrow disease.' },
          { text: 'Start lifelong iron and observe with monthly blood counts', feedback: 'Misses a correctable cause.' },
        ],
      },
      {
        prompt: 'Results:',
        data: [{ label: 'Aortic valve', value: 'Severe stenosis, mean gradient 52 mmHg', flag: 'high' }, { label: 'VWF:Ag', value: '0.95 IU/mL' }, { label: 'VWF:GPIbM', value: '0.45 IU/mL', flag: 'low' }, { label: 'Multimers', value: 'Loss of HMW' }],
        choices: [
          { text: 'Inherited type 2A VWD presenting late in life', feedback: 'Onset at 70 with no family history points to an acquired cause.' },
          { text: 'Acquired von Willebrand syndrome', correct: true, feedback: 'Ratio 0.47 with HMW loss in severe AS.' },
          { text: 'Type 1 VWD', feedback: 'Antigen is normal and the ratio is <0.7.' },
        ],
      },
      {
        prompt: 'What corrects the hemostatic defect?',
        choices: [
          { text: 'Desmopressin before each meal', feedback: 'Released VWF is cleaved again by the same shear.' },
          { text: 'IVIG', feedback: 'IVIG helps antibody-mediated AVWS in IgG MGUS, not shear-mediated loss.' },
          { text: 'Aortic valve replacement', correct: true, feedback: 'Multimers recover from the first postoperative day unless patient-prosthesis mismatch persists.' },
        ],
      },
      {
        prompt: 'While waiting for the valve, he bleeds again. Which bridging option is reasonable?',
        choices: [
          { text: 'VWF-containing concentrate and tranexamic acid', correct: true, feedback: 'Replacement plus antifibrinolytic bridges to the definitive fix.' },
          { text: 'Platelet transfusion', feedback: 'Platelet count is normal; the defect is VWF multimer loss.' },
          { text: 'Vitamin K 10 mg IV with fresh frozen plasma', feedback: 'PT is normal; no vitamin K deficiency.' },
        ],
      },
    ],
    takeaway: 'New mucosal or GI bleeding in an older patient with aortic stenosis: check VWF ratio and multimers; acquired VWS corrects after valve replacement.',
    src: ['bl-vincentelli2003', 'bl-franchini2020', 'bl-connell2021'],
  },
];


export const DOMAIN: Domain = {
  sources,
  topics: [approach, hemophilia, vwd],
  questions: [...qApproach, ...qHemophilia, ...qVwd],
  flashcards: [...fcApproach, ...fcHemophilia, ...fcVwd],
  cases: [...caseApproach, ...caseHemophilia, ...caseVwd],
  notConfirmed: [
    'ISTH-BAT item wording comes from a secondary reproduction (Practical-Haemostasis); the Rodeghiero 2010 full text was not open.',
    'Screening-test patterns of each rare factor deficiency (PT, aPTT, TT) are standard cascade physiology, not quoted from one primary text.',
    'Umbilical stump bleeding as a hallmark of FXIII deficiency and afibrinogenemia is textbook teaching, not quoted from the sources read.',
    'EN-RBD level-bleeding thresholds (Peyvandi 2012), Mannucci 2004, Gill 1987, Vincentelli 2003, Iorio 2019 and the ISTH BDUC definition (Baker 2024) were read as abstracts only.',
    'AAP 2022 bleeding-workup recommendations were read from the abstract and a secondary summary (AJMC); the full technical report refused the fetch.',
    'WFH 2020 Table 7-2 gastrointestinal cells were hard to parse from PDF text; the GI maintenance duration is approximate.',
    'Beqvez discontinuation is from a secondary news report (NBDF); Roctavian withdrawal is from the company release.',
    'IAHG 2020 position on IVIG (not used for inhibitor eradication) is from general knowledge of the guideline, not a quoted line.',
    'Estrogen raising VWF and the VWF:RCo polymorphism caveat are stated from general knowledge; the 2021 guideline was read for its recommendations, not every remark.',
    'That most inhibitors arise within the first 50 exposure days is standard teaching, not a quoted WFH line.',
    'Wilms tumor and other rare associations of acquired VWS were not confirmed in the review read and are omitted.',
    'rFVIIa being preferred over aPCC for breakthrough bleeds on emicizumab follows from the boxed aPCC warning; no source read states the preference in those words.',
  ],
};
