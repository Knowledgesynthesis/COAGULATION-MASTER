import type { CaseFile, Domain, Flashcard, Question, Source, Topic } from '../types';

/* Acquired coagulopathy: DIC, liver disease and vitamin K deficiency, massive bleeding and components.
   Every value is traced in /mnt/project-files/coagulation-work/verified-acquired.md. */

const sources: Source[] = [
  { id: 'aq-taylor-2001', label: 'Taylor et al. Towards definition, clinical and laboratory criteria, and a scoring system for disseminated intravascular coagulation (ISTH SSC). Thromb Haemost 2001;86:1327-30', year: 2001, url: 'https://pubmed.ncbi.nlm.nih.gov/11816725/', note: 'no abstract on PubMed; the score table was read in Popescu 2022 (Blood), which reproduces it' },
  { id: 'aq-popescu-2022', label: 'Popescu, Lupu, Lupu. Disseminated intravascular coagulation and its immune mechanisms. Blood 2022;139:1973-86', year: 2022, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8972096/' },
  { id: 'aq-iba-def-2025', label: 'Iba et al. A new definition of disseminated intravascular coagulation (ISTH SSC). J Thromb Haemost 2025;23:2356-62', year: 2025, url: 'https://pubmed.ncbi.nlm.nih.gov/40216223/', note: 'abstract only' },
  { id: 'aq-iba-score-2025', label: 'Iba et al. The 2025 revision of the ISTH disseminated intravascular coagulation score. Semin Thromb Hemost 2025', year: 2025, url: 'https://pubmed.ncbi.nlm.nih.gov/40829630/', note: 'abstract only; the point table was read in Muroya 2026' },
  { id: 'aq-muroya-2026', label: 'Muroya et al. Diagnosis and management of disseminated intravascular coagulation: scores and treatment (review). JMA J 2026', year: 2026, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13848683/', note: 'review; source of the tabulated 2025 ISTH, SIC and JAAM-2 point tables' },
  { id: 'aq-score-valid-2025', label: 'Validation of the 2025 ISTH DIC score in 27,343 Japanese patients (PubMed 41177457)', year: 2025, url: 'https://pubmed.ncbi.nlm.nih.gov/41177457/', note: 'abstract only' },
  { id: 'aq-wada-2013', label: 'Wada et al. Guidance for diagnosis and treatment of DIC from harmonization of the recommendations from three guidelines (ISTH SSC). J Thromb Haemost 2013;11:761-7', year: 2013, url: 'https://pubmed.ncbi.nlm.nih.gov/23379279/', note: 'abstract only' },
  { id: 'aq-wada-2014', label: 'Wada et al. Diagnosis and treatment of disseminated intravascular coagulation according to four DIC guidelines. J Intensive Care 2014;2:15', year: 2014, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4267589/' },
  { id: 'aq-bcsh-dic-2009', label: 'Levi et al. BCSH guidelines for the diagnosis and management of disseminated intravascular coagulation. Br J Haematol 2009;145:24-33', year: 2009, url: 'https://pubmed.ncbi.nlm.nih.gov/19222477/', note: 'abstract only' },
  { id: 'aq-iba-sic-2023', label: 'Iba et al. Sepsis-induced coagulopathy: the ISTH SSC definition and its use. J Thromb Haemost 2023;21:145-53', year: 2023, url: 'https://pubmed.ncbi.nlm.nih.gov/36695377/', note: 'abstract only; the 2019 SSC communication that introduced SIC has no PubMed abstract' },
  { id: 'aq-erez-2014', label: 'Erez et al. DIC score in pregnant women: a population-based modification of the ISTH score. Am J Obstet Gynecol 2014;211:452.e1-9', year: 2014, url: 'https://pubmed.ncbi.nlm.nih.gov/24728139/', note: 'abstract only; the point table was not transcribed' },
  { id: 'aq-levi-scully-2018', label: 'Levi, Scully. How I treat disseminated intravascular coagulation. Blood 2018;131:845-54', year: 2018, url: 'https://pubmed.ncbi.nlm.nih.gov/29255070/', note: 'abstract only' },
  { id: 'aq-aird-2024', label: 'The Blood Project: coagulation in DIC versus liver disease (quoting Levi and Scully, Blood 2018)', year: 2024, url: 'https://www.thebloodproject.com/coags-in-dic-vs-liver-disease/', note: 'secondary teaching source' },
  { id: 'aq-sanz-2019', label: 'Sanz et al. Management of acute promyelocytic leukemia: updated recommendations from an expert panel of the European LeukemiaNet. Blood 2019;133:1630-43', year: 2019, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6509567/' },
  { id: 'aq-ceprotin-label', label: 'CEPROTIN (protein C concentrate, human) US prescribing information, rev. 08/2021', year: 2021, url: 'https://www.fda.gov/media/75033/download' },
  { id: 'aq-chalmers-2011', label: 'Chalmers et al. Purpura fulminans: recognition, diagnosis and management. Arch Dis Child 2011;96:1066-71', year: 2011, url: 'https://pubmed.ncbi.nlm.nih.gov/21233082/', note: 'abstract only' },
  { id: 'aq-pf-2026', label: 'Purpura fulminans: pathophysiology, causes and management (review, PubMed 40795257)', year: 2026, url: 'https://pubmed.ncbi.nlm.nih.gov/40795257/', note: 'abstract only' },
  { id: 'aq-zheng-2020', label: 'Zheng et al. ISTH guidelines for the diagnosis of thrombotic thrombocytopenic purpura. J Thromb Haemost 2020;18:2486-95', year: 2020, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8146131/' },
  { id: 'aq-tripodi-2005', label: 'Tripodi et al. Evidence of normal thrombin generation in cirrhosis despite abnormal conventional coagulation tests. Hepatology 2005;41:553-8', year: 2005, url: 'https://pubmed.ncbi.nlm.nih.gov/15726661/', note: 'abstract only' },
  { id: 'aq-oleary-2019', label: "O'Leary et al. AGA Clinical Practice Update: coagulation in cirrhosis. Gastroenterology 2019;157:34-43", year: 2019, url: 'https://pubmed.ncbi.nlm.nih.gov/30986390/', note: 'abstract only' },
  { id: 'aq-oshea-2021', label: "O'Shea et al. AGA Clinical Practice Guideline on the management of coagulation disorders in patients with cirrhosis. Gastroenterology 2021;161:1615-27", year: 2021, url: 'https://www.guidelinecentral.com/guideline/2045340', note: 'read as a guideline summary; the journal full text could not be opened and PubMed carries no abstract' },
  { id: 'aq-northup-2021', label: 'Northup et al. Vascular liver disorders, portal vein thrombosis, and procedural bleeding in patients with liver disease: 2020 practice guidance by the AASLD. Hepatology 2021;73:366-413', year: 2021, url: 'https://gastroenterology.acponline.org/archives/2020/12/18/2.htm', note: 'read in an ACP summary; PubMed carries no abstract' },
  { id: 'aq-easl-2022', label: 'EASL Clinical Practice Guidelines on prevention and management of bleeding and thrombosis in patients with cirrhosis. J Hepatol 2022;76:1151-84', year: 2022, url: 'https://iris.unige.it/bitstream/11567/1076176/2/EASL%20CPG%20Coagulation.pdf', note: 'author repository copy of the published guideline' },
  { id: 'aq-kujovich-2015', label: 'Kujovich. Coagulopathy in liver disease: a balancing act. Hematology Am Soc Hematol Educ Program 2015:243-9', year: 2015, url: 'https://pubmed.ncbi.nlm.nih.gov/26637729/', note: 'abstract only' },
  { id: 'aq-holbrook-2012', label: 'Holbrook et al. Evidence-based management of anticoagulant therapy: Antithrombotic Therapy and Prevention of Thrombosis, 9th ed (CHEST). Chest 2012;141:e152S-84S', year: 2012, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3278055/' },
  { id: 'aq-phyto-label', label: 'Phytonadione injectable emulsion (vitamin K1) US prescribing information, rev. 06/2024 (DailyMed)', year: 2024, url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=c375bfab-5a4b-40f3-a783-8372158af860' },
  { id: 'aq-phyto-oral', label: 'Phytonadione tablets (vitamin K1) US prescribing information', year: 2024, url: 'https://www.drugs.com/pro/phytonadione-tablets.html', note: 'label text reproduced on a drug information site' },
  { id: 'aq-warfarin-label', label: 'Warfarin sodium tablets US prescribing information (clinical pharmacology: coagulation factor half-lives)', year: 2024, url: 'https://hemonc.org/docs/packageinsert/warfarin.pdf' },
  { id: 'aq-bahouth-2019', label: 'Bahouth et al. Synthetic cannabinoid-associated coagulopathy from a long-acting anticoagulant rodenticide (brodifacoum). Medicine (Baltimore) 2019', year: 2019, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6739027/' },
  { id: 'aq-kelkar-2018', label: 'Kelkar et al. An outbreak of synthetic cannabinoid-associated coagulopathy in Illinois. N Engl J Med 2018;379:1216-25', year: 2018, url: 'https://pubmed.ncbi.nlm.nih.gov/30280655/', note: 'abstract only' },
  { id: 'aq-proppr-2015', label: 'Holcomb et al. Transfusion of plasma, platelets, and red blood cells in a 1:1:1 versus a 1:1:2 ratio and mortality in patients with severe trauma: the PROPPR randomized clinical trial. JAMA 2015;313:471-82', year: 2015, url: 'https://pubmed.ncbi.nlm.nih.gov/25647203/', note: 'abstract only' },
  { id: 'aq-crash2-2010', label: 'CRASH-2 trial collaborators. Effects of tranexamic acid on death, vascular occlusive events, and blood transfusion in trauma patients with significant haemorrhage (CRASH-2). Lancet 2010;376:23-32', year: 2010, url: 'https://pubmed.ncbi.nlm.nih.gov/20554319/', note: 'abstract only' },
  { id: 'aq-crash2-2011', label: 'CRASH-2 collaborators. The importance of early treatment with tranexamic acid in bleeding trauma patients. Lancet 2011;377:1096-101', year: 2011, url: 'https://pubmed.ncbi.nlm.nih.gov/21439633/', note: 'abstract only' },
  { id: 'aq-crash3-2019', label: 'CRASH-3 trial collaborators. Effects of tranexamic acid on death, disability, vascular occlusive events and other morbidities in patients with acute traumatic brain injury (CRASH-3). Lancet 2019;394:1713-23', year: 2019, url: 'https://pubmed.ncbi.nlm.nih.gov/31623894/', note: 'abstract only' },
  { id: 'aq-woman-2017', label: 'WOMAN Trial Collaborators. Effect of early tranexamic acid administration on mortality, hysterectomy, and other morbidities in women with post-partum haemorrhage (WOMAN). Lancet 2017;389:2105-16', year: 2017, url: 'https://pubmed.ncbi.nlm.nih.gov/28456509/', note: 'abstract only' },
  { id: 'aq-rossaint-2023', label: 'Rossaint et al. The European guideline on management of major bleeding and coagulopathy following trauma: sixth edition. Crit Care 2023;27:80', year: 2023, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9977110/' },
  { id: 'aq-aabb-plt-2025', label: 'Metcalf et al. Platelet transfusion: 2025 AABB and ICTMG international clinical practice guidelines. JAMA 2025;334:606', year: 2025, url: 'https://pubmed.ncbi.nlm.nih.gov/40440268/', note: 'abstract only; thresholds not stated in the abstract were left out' },
  { id: 'aq-riastap-label', label: 'RiaSTAP (fibrinogen concentrate, human): dosing from the US prescribing information', year: 2024, url: 'https://www.drugs.com/dosage/riastap.html', note: 'label text reproduced on a drug information site; the FDA PDF could not be opened' },
  { id: 'aq-fibryga-2024', label: 'Fibryga (fibrinogen concentrate, human): FDA approval for acquired fibrinogen deficiency, 31 July 2024', year: 2024, url: 'https://business.optum.com/en/support/professionalrx-resources/clinicalupdate-fibryga-2024-0805.html', note: 'payer clinical update summarising the approval and its dosing; the final prescribing information was not opened' },
  { id: 'aq-cfr-cryo', label: '21 CFR 606.122(n): circular of information for Cryoprecipitated AHF (fibrinogen and factor VIII content)', year: 2024, url: 'https://www.law.cornell.edu/cfr/text/21/606.122' },
  { id: 'aq-cohn-2020', label: 'Cohn. Platelet transfusion refractoriness: how do I diagnose and manage? Hematology Am Soc Hematol Educ Program 2020:527-32', year: 2020, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7727584/' },
  { id: 'aq-nhs-paeds-2025', label: 'Major haemorrhage protocol for paediatric patients, v1.1 (NHS Lanarkshire, June 2025)', year: 2025, url: 'https://www.rightdecisions.scot.nhs.uk/media/x0wiw1dx/major-haemorrhage-protocol-for-paediatric-patients-v11.pdf', note: 'local protocol; used for paediatric volumes, which vary between networks' },
  { id: 'aq-delloyd-2024', label: 'de Lloyd et al. Point-of-care fibrinogen testing and fibrinogen replacement in postpartum haemorrhage. Int J Obstet Anesth 2024;59:104209', year: 2024, url: 'https://pubmed.ncbi.nlm.nih.gov/38788302/', note: 'abstract only' },
  { id: 'aq-lin-2023', label: 'Lin et al. Definitions of massive transfusion in adults with critical bleeding: a systematic review. Crit Care 2023;27:265', year: 2023, url: 'https://ccforum.biomedcentral.com/articles/10.1186/s13054-023-04537-z', note: 'full text read on the publisher site' },
];

/* ═══════════════════════════ Topic 1: disseminated intravascular coagulation */

const dic: Topic = {
  id: 'dic',
  name: 'Disseminated intravascular coagulation',
  short: 'DIC',
  pillar: 'bleeding',
  hue: 15,
  icon: 'Flame',
  oneLiner: 'Systemic coagulation activation on a disease you can name: score it with routine tests, treat the cause, and transfuse for bleeding rather than for numbers.',
  bigIdeas: [
    'DIC is always secondary. Without a trigger (sepsis, trauma, obstetric catastrophe, acute promyelocytic leukemia, solid tumour, envenomation) the diagnosis is something else.',
    'No single test makes the diagnosis: the ISTH score combines platelets, PT prolongation, a fibrin-related marker and fibrinogen, and it is repeated serially.',
    'The 2025 ISTH definition is phase-based: an early phase that may be silent, then an advanced phase with bleeding or organ dysfunction. SIC is the tool for the early phase in sepsis.',
    'Two phenotypes behave oppositely: suppressed fibrinolysis (sepsis, high PAI-1, organ failure) and enhanced fibrinolysis (trauma, APL, aortic aneurysm, prostate cancer), which bleeds.',
    'Fibrinogen is an acute-phase protein and is often normal in septic DIC: a fibrinogen above 1 g/L does not exclude DIC, and a low one scores only 1 point.',
    'Treatment is the underlying disease plus support. Products go to patients who bleed or need a procedure, anticoagulation to the thrombotic phenotype, and antifibrinolytics only to the hyperfibrinolytic bleeder.',
  ],
  tools: ['isth-dic', 'sic-score', 'dic-vs'],
  facts: [
    { title: 'DIC: definition', body: 'ISTH 2025: an acquired, life-threatening intravascular disorder of systemic coagulation activation, dysregulated fibrinolysis and endothelial injury that produces microthrombosis. It "progresses from a potentially asymptomatic early phase to an advanced phase with hemorrhage and/or organ dysfunction". The 2001 definition described an acquired syndrome of intravascular activation of coagulation with loss of localisation, arising from and causing damage to the microvasculature, severe enough to produce organ dysfunction.', src: ['aq-iba-def-2025', 'aq-taylor-2001'], updated: 'Updated 2025' },
    { title: 'Always secondary: the triggers', body: '- Infection and sepsis (the commonest; bacterial, viral, fungal, malarial).\n- Trauma, burns, crush injury, fat embolism, heat stroke.\n- Obstetric: abruption, amniotic fluid embolism, retained dead fetus, severe preeclampsia and HELLP, septic abortion.\n- Malignancy: acute promyelocytic leukemia and other leukemias, mucin-secreting adenocarcinoma, prostate cancer.\n- Vascular: giant haemangioma (Kasabach-Merritt), large aortic aneurysm.\n- Toxic and immunologic: snake envenomation, severe transfusion reaction, transplant rejection, drowning.', src: ['aq-levi-scully-2018', 'aq-popescu-2022'] },
    { title: 'Mechanism in one paragraph', body: 'Tissue factor is exposed or expressed on monocytes and damaged endothelium and drives systemic thrombin generation. The brakes fail at the same time: antithrombin is consumed, the protein C system is down-regulated through loss of thrombomodulin and endothelial protein C receptor, and tissue factor pathway inhibitor is overwhelmed. Fibrin fills the microvasculature while platelets and factors are consumed, so the same patient clots and bleeds.', src: ['aq-popescu-2022', 'aq-levi-scully-2018'] },
    { title: 'Glossary of the terms the score uses', body: '- Overt DIC: decompensated consumption, scored >=5 on the ISTH score.\n- Non-overt DIC: compensated activation with a score <5; in sepsis this is now scored as SIC.\n- Fibrin-related marker (FRM): D-dimer, soluble fibrin monomer or FDP, whichever the laboratory runs.\n- FDP: fibrin(ogen) degradation products, released by plasmin from fibrin or from fibrinogen.\n- D-dimer: comes only from cross-linked fibrin, so it marks fibrin that was formed and then lysed.\n- Schistocytes: red cells fragmented by fibrin strands; present in DIC but usually under 10% of cells.', src: ['aq-taylor-2001', 'aq-wada-2014', 'aq-aird-2024'] },
    { title: 'ISTH overt DIC score, 2001 (Taylor)', body: 'Score only a patient with an underlying disorder known to cause DIC.\n- Platelets: >100 x10^9/L = 0; 50-100 = 1; <50 = 2.\n- PT prolongation above the upper reference limit: <3 s = 0; 3-6 s = 1; >6 s = 2.\n- Fibrin-related marker: no rise = 0; moderate rise = 2; strong rise = 3.\n- Fibrinogen: >1.0 g/L = 0; <1.0 g/L (100 mg/dL) = 1.\nA total of 5 or more is compatible with overt DIC and the score is repeated daily; below 5 it is suggestive of non-overt DIC and is repeated in 1-2 days.', src: ['aq-taylor-2001', 'aq-popescu-2022'] },
    { title: '2025 revision of the ISTH score', body: 'The fibrin-related marker item becomes D-dimer in multiples of the upper normal limit: levels ">3x and >7x the upper normal limit now correspond to 2 and 3 points, respectively". Platelets <50 = 2 and 50 to <100 = 1; PT prolongation >=6 s = 2 and 3 to <6 s = 1; fibrinogen <100 mg/dL (1 g/L) = 1. A total of 5 or more remains consistent with overt DIC, maximum 8. A validation in 27,343 Japanese patients found mortality rising with fibrinogen <2 g/L, platelets <100 x10^9/L, PT >14 s and D-dimer >3 mg/L.', src: ['aq-iba-score-2025', 'aq-muroya-2026', 'aq-score-valid-2025'], updated: 'Updated 2025' },
    { title: 'Sepsis-induced coagulopathy (SIC) score', body: 'An ISTH SSC score (2019) for the early, compensated phase in sepsis, acknowledged in the 2025 statement as the tool for early-phase DIC.\n- Platelets: <100 x10^9/L = 2; 100 to <150 = 1.\n- PT-INR: >1.4 = 2; >1.2 to 1.4 = 1.\n- SOFA (respiratory, cardiovascular, hepatic and renal subscores summed): >=2 = 2; 1 = 1.\nSIC = total >=4 with the platelet plus INR points above 2. SIC occurs in about 60% of sepsis, roughly twice the rate of overt DIC; almost all overt DIC is preceded by SIC, and reported mortality is at least 30%.', src: ['aq-muroya-2026', 'aq-iba-sic-2023', 'aq-iba-score-2025'] },
    { title: 'JAAM-2 score (2024)', body: 'The Japanese Association for Acute Medicine score, revised in 2024 with the SIRS criteria removed.\n- Platelets <80 x10^9/L or a fall of more than 50% in 24 h = 3; 80 to <120, or a 30-50% fall = 1.\n- FDP >=25 ug/mL = 3; 10 to <25 = 1.\n- PT-INR >=1.2 = 1.\nA total of 3 or more is consistent with JAAM-2 DIC. It fires earlier than the ISTH score, which is why emergency and intensive care units in Japan use it.', src: ['aq-muroya-2026'] },
    { title: 'Obstetric DIC score (Erez)', body: 'Pregnancy raises fibrinogen and shortens the PT, so the ISTH cut-offs under-call obstetric patients. The pregnancy-adjusted score is built from the PT difference, the platelet count and fibrinogen, with a fibrinogen cut-off of <=3.9 g/L (sensitivity 87%, specificity 92%) and a PT difference of at least 1.55 s. A score of 26 or more gave sensitivity 88%, specificity 96% and a positive likelihood ratio of 22.', src: ['aq-erez-2014'] },
    { title: 'What the other tests show', body: '- FVIII: usually normal or high in DIC, because it is an acute-phase protein; it was low in only 2 of 117 patients in one series. A normal FVIII does not exclude DIC, and it does not separate DIC from liver disease either.\n- FV: falls in both DIC and liver disease.\n- Antithrombin and protein C: consumed, and low levels track severity.\n- Schistocytes: present, but usually fewer than 10% of red cells, far fewer than in TTP.\n- A falling platelet count on serial counts carries more information than any single value.', src: ['aq-aird-2024', 'aq-wada-2014', 'aq-levi-scully-2018'] },
    { title: 'Fibrinolysis phenotypes', body: '- Suppressed fibrinolysis: sepsis, where PAI-1 release blocks lysis. Microthrombi, organ failure, little bleeding.\n- Enhanced fibrinolysis: "trauma, acute promyelocytic leukemia, abdominal aortic aneurysm, prostate cancer, and some obstetric disorders may present with enhanced-fibrinolytic features". These patients bleed, often with a very low fibrinogen and very high FDP.\n- Trauma moves between the two: hyperfibrinolysis in the first hours, then PAI-1-driven shutdown, which is why late tranexamic acid harmed in CRASH-2.', src: ['aq-muroya-2026', 'aq-popescu-2022'] },
    { title: 'Treatment: the underlying disease first', body: 'The 2013 ISTH harmonised guidance puts treatment of the precipitating condition first: antibiotics and source control, delivery, ATRA, surgery, antivenom. Supportive measures follow. Nothing else holds while the trigger is running.', src: ['aq-wada-2013', 'aq-wada-2014'] },
    { title: 'Transfusion thresholds in DIC', body: 'Products are for bleeding patients and for those who need an invasive procedure, not for the score.\n- Platelets if bleeding or at high risk and the count is <50 x10^9/L. In non-bleeding DIC after chemotherapy "a much lower threshold of 10 to 20 x10^9/l is adopted".\n- Plasma for bleeding with a prolonged PT or aPTT: initial dose 15 mL/kg.\n- "Severe hypofibrinogenaemia (<1 g/l) that persists despite FFP replacement may be treated with fibrinogen concentrate or cryoprecipitate."\n- Prothrombin complex concentrate only when plasma cannot be given, since it lacks factor V.', src: ['aq-bcsh-dic-2009', 'aq-wada-2014'] },
    { title: 'Anticoagulation in DIC', body: '- Thrombotic phenotype (purpura fulminans, acral ischaemia, venous thromboembolism): therapeutic heparin. Continuous unfractionated heparin 10 U/kg/h is preferred when the bleeding risk is high, because it can be stopped within minutes.\n- Critically ill, non-bleeding DIC: prophylactic unfractionated heparin or LMWH is recommended for venous thromboembolism prevention.\n- The aPTT is an unreliable monitor in DIC, where the baseline is already prolonged by consumption.', src: ['aq-wada-2013', 'aq-bcsh-dic-2009'] },
    { title: 'Antifibrinolytics: the narrow exception', body: 'Antifibrinolytic agents are generally not given in DIC, because blocking lysis in a microthrombotic state can worsen organ failure. The exception is severe bleeding with primary hyperfibrinolysis, as in APL or hyperfibrinolytic trauma: tranexamic acid 1 g every 8 h has been used in that setting.', src: ['aq-wada-2013', 'aq-bcsh-dic-2009'] },
    { title: 'Antithrombin and thrombomodulin', body: '"The Surviving Sepsis Campaign Guidelines 2021 do not recommend DIC-specific anticoagulant therapy as standard treatment for sepsis." The 2024 Japanese guidance suggests antithrombin concentrate and recombinant thrombomodulin for septic DIC; neither is approved for that indication in the United States or Europe, and the ISTH harmonised guidance lists them as agents that may be considered.', src: ['aq-muroya-2026', 'aq-wada-2013'], updated: 'Japanese guidance 2024' },
    { title: 'Acute promyelocytic leukemia', body: 'APL combines consumption with hyperfibrinolysis and kills by haemorrhage in the first days. "Treatment with ATRA should be started immediately when a diagnosis of APL is suspected", before genetic confirmation: 45 mg/m2/day in adults, 25 mg/m2/day in children. Transfuse on suspicion to keep fibrinogen 100-150 mg/dL (1.0-1.5 g/L), platelets above 30-50 x10^9/L and the INR below 1.5, monitoring at least daily. Heparin and antifibrinolytics are not routine, and central lines, lumbar puncture and other invasive procedures are avoided before and during induction.', src: ['aq-sanz-2019'] },
    { title: 'Purpura fulminans and protein C', body: 'Purpura fulminans is skin necrosis with DIC. It complicates severe sepsis (classically meningococcaemia), follows benign childhood infection as an autoimmune protein S deficiency after varicella, or presents in neonates with severe heritable protein C or S deficiency. Protein C concentrate is licensed for severe congenital protein C deficiency "for the prevention and treatment of venous thrombosis and purpura fulminans": 100-120 IU/kg, then 60-80 IU/kg every 6 h for three doses, then 45-60 IU/kg every 6-12 h, targeting a peak activity of 100% and a trough above 25%. Use in acquired (meningococcal) purpura fulminans is off-label; treatment there is antibiotics, coagulation support and plasma.', src: ['aq-chalmers-2011', 'aq-ceprotin-label', 'aq-pf-2026'] },
  ],
  traps: [
    'Calling a fibrinogen under 100 mg/dL a diagnostic criterion for DIC. It is one point on a score that needs five, and septic DIC often has a normal or high fibrinogen.',
    'Scoring DIC in a patient with no underlying trigger: the score was built and validated only in patients with a condition known to cause DIC.',
    'Reading a single score as the answer. Overt DIC is rescored daily and non-overt in 1-2 days, because the trend is the diagnosis.',
    'Transfusing to a number: platelets and plasma are for the bleeding patient or an invasive procedure, not for a score of 6 in a patient who is not bleeding.',
    'Using the non-pregnant ISTH cut-offs in an obstetric patient. A fibrinogen of 3 g/L is already low in late pregnancy, and the Erez score uses a cut-off of 3.9 g/L.',
    'Giving tranexamic acid to a septic patient with DIC: fibrinolysis is already suppressed, and blocking it further risks organ failure. The exception is proven hyperfibrinolytic bleeding such as APL.',
    'Waiting for the PML-RARA result before starting ATRA in suspected APL. ATRA starts on suspicion, because the haemorrhagic death happens in the first days.',
    'Reading a normal FVIII as evidence against DIC: FVIII is an acute-phase protein and is usually normal or high.',
  ],
};

const qDic: Question[] = [
  { id: 'dic-1', topic: 'dic', stem: 'A 64-year-old man with Escherichia coli urosepsis has platelets 68 x10^9/L, PT prolonged 4 s above the upper reference limit, a moderately raised D-dimer and fibrinogen 1.4 g/L (140 mg/dL). What is his ISTH 2001 overt DIC score and what follows?', choices: ['5; compatible with overt DIC, repeat daily', '4; repeat the score daily', '3; DIC is excluded', '4; non-overt, repeat in 1-2 days', '6; compatible with overt DIC'], answer: 3, why: 'Platelets 50-100 score 1, PT 3-6 s scores 1, a moderate fibrin-related marker scores 2 and fibrinogen above 1.0 g/L scores 0, so the total is 4. Below 5 the score is suggestive of non-overt DIC and is repeated in 1-2 days, whereas daily repetition applies to overt DIC; a score of 4 certainly does not exclude DIC, and fibrinogen 1.4 g/L earns nothing because the cut-off is 1.0 g/L.', src: ['aq-taylor-2001', 'aq-popescu-2022'] },
  { id: 'dic-2', topic: 'dic', stem: 'A resident states that a fibrinogen below 100 mg/dL is a diagnostic criterion for DIC. How should this be corrected?', choices: ['Fibrinogen is not in the ISTH score at all', 'The criterion is a fibrinogen below 1.5 g/L', 'A low fibrinogen scores 2 points and suffices alone', 'Fibrinogen was removed from the 2025 revision', 'Fibrinogen below 1.0 g/L scores 1 point of 5'], answer: 4, why: 'In the ISTH score a fibrinogen below 1.0 g/L (100 mg/dL) earns a single point of the five needed for overt DIC, and a reduced fibrinogen "is not observed in most septic DIC patients" because it behaves as an acute-phase protein. The 2025 revision kept the fibrinogen item and replaced only the fibrin-related marker item with graded D-dimer.', src: ['aq-wada-2014', 'aq-iba-score-2025'] },
  { id: 'dic-3', topic: 'dic', stem: 'A 34-year-old woman has gum bleeding and bruising. The film shows promyelocytes with Auer rods; fibrinogen is 0.9 g/L, platelets 22 x10^9/L and INR 1.7. Molecular confirmation of PML-RARA will take 24 h. What is done first?', choices: ['Start all-trans retinoic acid now', 'Await PML-RARA before any therapy', 'Start a therapeutic heparin infusion', 'Give tranexamic acid 1 g and observe', 'Place a central line for induction chemotherapy'], answer: 0, why: 'ATRA is started immediately when APL is suspected, because haemorrhagic death occurs in the first days and ATRA begins to reverse the coagulopathy. Transfusion support runs alongside, targeting fibrinogen 1.0-1.5 g/L, platelets above 30-50 x10^9/L and INR below 1.5; heparin and antifibrinolytics are not routine, and central lines are avoided during induction.', src: ['aq-sanz-2019'] },
  { id: 'dic-4', topic: 'dic', stem: 'A 70-year-old woman with pneumonia and septic shock has platelets 92 x10^9/L, INR 1.35, and SOFA subscores of respiratory 3, cardiovascular 2, hepatic 0 and renal 1. Does she meet the SIC criteria?', choices: ['No: the total is 4 but the coagulation points are 2', 'No: SIC needs platelets below 50 x10^9/L', 'Yes: any septic patient with an INR above 1.2 has SIC', 'No: SIC applies only once the ISTH score reaches 5', 'Yes: total 5 with coagulation points of 3'], answer: 4, why: 'Platelets below 100 x10^9/L score 2, an INR of 1.21-1.4 scores 1, and a summed SOFA of 6 scores 2, giving 5 with platelet plus INR points of 3, which clears the requirement that they exceed 2. SIC exists precisely to catch the phase before the overt score reaches 5, and it sets no severe-thrombocytopenia requirement.', src: ['aq-muroya-2026', 'aq-iba-sic-2023'] },
  { id: 'dic-5', topic: 'dic', stem: 'Which setting most typically produces the enhanced-fibrinolytic phenotype of DIC?', choices: ['Gram-negative sepsis with multiorgan failure', 'Hepatic congestion from chronic heart failure', 'Immune thrombocytopenia on corticosteroids', 'Acute promyelocytic leukemia', 'Heparin-induced thrombocytopenia'], answer: 3, why: 'Trauma, acute promyelocytic leukemia, abdominal aortic aneurysm, prostate cancer and some obstetric disorders present with enhanced-fibrinolytic features and bleed. Sepsis is the opposite phenotype, with PAI-1 suppressing lysis and producing microthrombosis, while immune thrombocytopenia and heparin-induced thrombocytopenia are not DIC at all.', src: ['aq-muroya-2026', 'aq-popescu-2022'] },
  { id: 'dic-6', topic: 'dic', stem: 'A patient in intensive care has platelets 58 x10^9/L, INR 1.9, fibrinogen 1.1 g/L and a high D-dimer. Which finding argues most strongly for DIC rather than chronic liver disease?', choices: ['A low factor V activity', 'A prolonged thrombin time', 'A low antithrombin activity', 'A platelet count falling over 48 h', 'A high von Willebrand factor level'], answer: 3, why: 'A platelet count that falls day by day is the signature of consumption, which is why serial counts carry more weight than any single value. Factor V falls in both conditions, antithrombin is low in both, a long thrombin time follows any low fibrinogen, and von Willebrand factor is raised in cirrhosis as well.', src: ['aq-aird-2024', 'aq-kujovich-2015'] },
  { id: 'dic-7', topic: 'dic', stem: 'A man with metastatic prostate cancer and DIC develops a dusky, cold left foot with absent pulses. Platelets are 44 x10^9/L and he is not bleeding. What does the ISTH guidance support?', choices: ['Platelet transfusion to above 50 x10^9/L before anything else', 'Tranexamic acid 1 g every 8 h', 'Fresh frozen plasma 15 mL/kg', 'No anticoagulation below 50 x10^9/L', 'Therapeutic unfractionated heparin by infusion'], answer: 4, why: 'Where thrombosis predominates, therapeutic heparin is recommended, and a continuous unfractionated infusion (for example 10 U/kg/h) is preferred when bleeding risk is high because it clears within minutes. Platelets and plasma are reserved for bleeding or an invasive procedure, and an antifibrinolytic would worsen microthrombosis in a patient who is not bleeding.', src: ['aq-wada-2013', 'aq-bcsh-dic-2009'] },
  { id: 'dic-8', topic: 'dic', stem: 'A 48-year-old man with acute myeloid leukemia develops DIC on day 6 of induction. He is not bleeding and his platelet count is 14 x10^9/L. Which threshold applies?', choices: ['Transfuse below 50 x10^9/L, as in any DIC', 'Transfuse below 100 x10^9/L because of the DIC', 'Transfuse at 10-20 x10^9/L after chemotherapy', 'Withhold platelets while DIC is active', 'Give plasma first, then platelets'], answer: 2, why: 'The 50 x10^9/L threshold is for a patient who is bleeding or at high risk, while a much lower threshold of 10-20 x10^9/L is adopted in non-bleeding patients who develop DIC after chemotherapy. Withholding platelets altogether is not supported, and plasma is not a prerequisite for a platelet transfusion.', src: ['aq-wada-2014', 'aq-bcsh-dic-2009'] },
  { id: 'dic-9', topic: 'dic', stem: 'Under the 2025 ISTH revision, a septic patient has platelets 46 x10^9/L, PT prolonged 7 s, D-dimer 9 times the upper normal limit and fibrinogen 2.4 g/L. What is the score?', choices: ['4', '5', '7', '8', '6'], answer: 2, why: 'Platelets below 50 score 2, PT prolongation of 6 s or more scores 2, D-dimer above 7 times the upper normal limit scores 3, and a fibrinogen at or above 100 mg/dL scores 0, giving 7 of a maximum 8, which is consistent with overt DIC. The maximum of 8 would also need a fibrinogen below 1.0 g/L.', src: ['aq-iba-score-2025', 'aq-muroya-2026'] },
  { id: 'dic-10', topic: 'dic', stem: 'At 34 weeks a woman with placental abruption has fibrinogen 3.1 g/L, platelets 140 x10^9/L and a PT 1.6 s longer than the reference mean. Her ISTH 2001 score is 1. Which statement fits the evidence?', choices: ['The ISTH score excludes DIC here', 'A fibrinogen of 3.1 g/L is reassuring at 34 weeks of pregnancy', 'Platelets of 140 x10^9/L exclude consumption', 'The pregnancy-adjusted cut-off is fibrinogen 3.9 g/L', 'DIC cannot be diagnosed before delivery'], answer: 3, why: 'Fibrinogen rises and the PT shortens in pregnancy, so the non-pregnant cut-offs score almost nobody; the Erez pregnancy-adjusted score uses a fibrinogen cut-off of 3.9 g/L or less (sensitivity 87%, specificity 92%) and a PT difference of at least 1.55 s, both of which she meets. Neither her normal-range platelet count nor the low ISTH score excludes obstetric DIC.', src: ['aq-erez-2014'] },
];

const fcDic: Flashcard[] = [
  { id: 'fc-dic-1', topic: 'dic', front: 'ISTH 2025 definition of DIC', back: 'Acquired, life-threatening intravascular systemic coagulation activation with dysregulated fibrinolysis and endothelial injury causing microthrombosis; it progresses from a potentially asymptomatic early phase to an advanced phase with haemorrhage and/or organ dysfunction.' },
  { id: 'fc-dic-2', topic: 'dic', front: 'ISTH 2001 score: platelet points', back: '>100 x10^9/L = 0; 50-100 = 1; <50 = 2.' },
  { id: 'fc-dic-3', topic: 'dic', front: 'ISTH 2001 score: PT prolongation points', back: '<3 s = 0; 3-6 s = 1; >6 s = 2, in seconds above the upper reference limit.' },
  { id: 'fc-dic-4', topic: 'dic', front: 'ISTH 2001 score: fibrin-related marker and fibrinogen', back: 'FRM no rise 0, moderate 2, strong 3. Fibrinogen <1.0 g/L = 1 point; >1.0 g/L = 0.' },
  { id: 'fc-dic-5', topic: 'dic', front: 'ISTH score threshold and repeat interval', back: '>=5 compatible with overt DIC, repeat daily; <5 suggestive of non-overt DIC, repeat in 1-2 days. Maximum 8.' },
  { id: 'fc-dic-6', topic: 'dic', front: '2025 revision: the D-dimer item', back: 'D-dimer >3x the upper normal limit = 2 points; >7x = 3 points, replacing the graded fibrin-related marker.' },
  { id: 'fc-dic-7', topic: 'dic', front: 'SIC score items and threshold', back: 'Platelets <100 = 2, 100 to <150 = 1; INR >1.4 = 2, >1.2-1.4 = 1; SOFA (respiratory, cardiovascular, hepatic, renal) >=2 = 2, 1 = 1. SIC = total >=4 with platelet + INR points >2.' },
  { id: 'fc-dic-8', topic: 'dic', front: 'JAAM-2 (2024) threshold', back: 'Total >=3. Platelets <80 x10^9/L or >50% fall = 3; FDP >=25 ug/mL = 3; INR >=1.2 = 1. The SIRS criteria were removed.' },
  { id: 'fc-dic-9', topic: 'dic', front: 'Erez obstetric DIC score', back: 'PT difference, platelets and fibrinogen; fibrinogen cut-off <=3.9 g/L, PT difference >=1.55 s; a score >=26 gives sensitivity 88% and specificity 96%.' },
  { id: 'fc-dic-10', topic: 'dic', front: 'Which DIC phenotypes bleed?', back: 'Enhanced fibrinolysis: trauma, APL, abdominal aortic aneurysm, prostate cancer, some obstetric disorders. Sepsis is fibrinolysis-suppressed and thromboses.' },
  { id: 'fc-dic-11', topic: 'dic', front: 'Platelet thresholds in DIC', back: 'Below 50 x10^9/L if bleeding or at high risk; 10-20 x10^9/L in non-bleeding DIC after chemotherapy.' },
  { id: 'fc-dic-12', topic: 'dic', front: 'Fibrinogen replacement in DIC', back: 'Fibrinogen concentrate or cryoprecipitate when severe hypofibrinogenaemia (<1 g/L) persists despite plasma; the initial plasma dose is 15 mL/kg.' },
  { id: 'fc-dic-13', topic: 'dic', front: 'Heparin in DIC', back: 'Therapeutic heparin where thrombosis predominates (UFH 10 U/kg/h if bleeding risk is high); prophylactic UFH or LMWH in critically ill non-bleeding DIC.' },
  { id: 'fc-dic-14', topic: 'dic', front: 'APL coagulopathy targets', back: 'ATRA at once on suspicion (adults 45 mg/m2/day, children 25 mg/m2/day); fibrinogen 1.0-1.5 g/L, platelets >30-50 x10^9/L, INR <1.5, monitored at least daily.' },
  { id: 'fc-dic-15', topic: 'dic', front: 'Protein C concentrate dosing (licensed indication)', back: 'Severe congenital protein C deficiency: 100-120 IU/kg, then 60-80 IU/kg every 6 h for three doses, then 45-60 IU/kg every 6-12 h; peak 100%, trough >25%. Off-label in acquired purpura fulminans.' },
  { id: 'fc-dic-16', topic: 'dic', front: 'FVIII in DIC', back: 'Usually normal or high, as an acute-phase protein; low in only 2 of 117 patients in one series, so a normal FVIII does not exclude DIC.' },
];

const caseDic: CaseFile[] = [
  {
    id: 'case-dic-1',
    topic: 'dic',
    title: 'Septic shock with a falling platelet count',
    setting: 'A 62-year-old man (synthetic) is admitted with Klebsiella pneumonia and septic shock. He is on noradrenaline, creatinine is 210 umol/L, and he is not bleeding.',
    steps: [
      {
        prompt: 'Day 1 results are back. Which score fits this phase of his coagulopathy?',
        data: [
          { label: 'Platelets', value: '96 x10^9/L', flag: 'low' },
          { label: 'PT-INR', value: '1.3', flag: 'high' },
          { label: 'PT prolongation', value: '2 s above the upper reference limit' },
          { label: 'Fibrinogen', value: '4.2 g/L (420 mg/dL)', flag: 'high' },
          { label: 'D-dimer', value: '4x the upper normal limit', flag: 'high' },
          { label: 'SOFA (resp 3, cardio 3, hepatic 0, renal 2)', value: '8' },
        ],
        choices: [
          { text: 'SIC: platelets 2 + INR 1 + SOFA 2 = 5', correct: true, feedback: 'Right, and the platelet plus INR points are 3, above the required 2. SIC catches the early phase.' },
          { text: 'ISTH overt DIC: the score is already 5', feedback: 'Count it: platelets 1, PT 0, D-dimer 2 in the 2025 version, fibrinogen 0 = 3. Not overt.' },
          { text: 'Neither; the high fibrinogen excludes a coagulopathy', feedback: 'Fibrinogen is an acute-phase protein and is often normal or high in septic DIC.' },
        ],
      },
      {
        prompt: 'He is not bleeding. What does the guidance support now?',
        choices: [
          { text: 'Plasma 15 mL/kg to correct the INR', feedback: 'Plasma is for bleeding or an invasive procedure, not for an INR of 1.3.' },
          { text: 'Antibiotics, source control and LMWH', correct: true, feedback: 'Right: treat the trigger, and prophylactic heparin is recommended in critically ill non-bleeding DIC.' },
          { text: 'Platelet transfusion above 100 x10^9/L', feedback: 'No threshold supports this: he is not bleeding and has no procedure planned.' },
          { text: 'Tranexamic acid 1 g three times daily', feedback: 'Septic DIC is fibrinolysis-suppressed; blocking lysis further risks organ failure.' },
        ],
      },
      {
        prompt: 'Day 3: he oozes from the central line site and the results have moved. Score him with the 2025 ISTH criteria.',
        data: [
          { label: 'Platelets', value: '42 x10^9/L', flag: 'low' },
          { label: 'PT prolongation', value: '7 s above the upper reference limit', flag: 'high' },
          { label: 'D-dimer', value: '11x the upper normal limit', flag: 'high' },
          { label: 'Fibrinogen', value: '1.8 g/L (180 mg/dL)' },
        ],
        choices: [
          { text: '5', feedback: 'Close, but the D-dimer item scores 3 above 7 times the upper normal limit.' },
          { text: '7, consistent with overt DIC', correct: true, feedback: 'Right: 2 + 2 + 3 + 0 = 7 of a maximum 8.' },
          { text: '8, the maximum possible score', feedback: 'That would need a fibrinogen below 1.0 g/L as well; his is 1.8 g/L.' },
        ],
      },
      {
        prompt: 'A dialysis catheter is needed today, with platelets 42 x10^9/L and fibrinogen 1.8 g/L. What is transfused?',
        choices: [
          { text: 'Platelets to above 50 x10^9/L', correct: true, feedback: 'Right: the 50 x10^9/L threshold covers bleeding and high-risk procedures in DIC.' },
          { text: 'Cryoprecipitate for the fibrinogen of 1.8 g/L', feedback: 'Fibrinogen replacement in DIC is for persistent severe hypofibrinogenaemia below 1 g/L.' },
          { text: 'Prothrombin complex concentrate to shorten the PT', feedback: 'PCC lacks factor V and is reserved for when plasma cannot be given.' },
          { text: 'Nothing: the score itself is not an indication', feedback: 'True of the score, but an invasive procedure at 42 x10^9/L is a stated indication.' },
        ],
      },
      {
        prompt: 'The family asks what decides the outcome. What is the honest answer?',
        choices: [
          { text: 'Correcting the laboratory numbers drives survival', feedback: 'Correcting tests is not the aim; outcome follows the underlying disease.' },
          { text: 'Antithrombin concentrate is standard care in the United States', feedback: 'Surviving Sepsis 2021 does not recommend DIC-specific anticoagulants; Japanese guidance suggests them.' },
          { text: 'Control of the infection, since DIC is always secondary', correct: true, feedback: 'Right. Supportive measures buy time while the trigger is treated.' },
        ],
      },
    ],
    takeaway: 'SIC scores the early phase in sepsis and the ISTH score the advanced phase; a normal or high fibrinogen is expected, and products go to the bleeding patient or the procedure, not to the score.',
    src: ['aq-muroya-2026', 'aq-iba-score-2025', 'aq-wada-2013', 'aq-bcsh-dic-2009', 'aq-wada-2014'],
  },
  {
    id: 'case-dic-2',
    topic: 'dic',
    title: 'Meningococcal purpura fulminans in a 4-year-old',
    setting: 'A previously well 4-year-old girl (synthetic, 17 kg) is brought in after 10 h of fever and vomiting. She is mottled with a spreading non-blanching rash, and dusky, well-demarcated patches are appearing on both feet.',
    steps: [
      {
        prompt: 'What is the first action?',
        choices: [
          { text: 'Cultures, IV ceftriaxone and fluids', correct: true, feedback: 'Right: purpura fulminans with fever is meningococcaemia until proven otherwise, and antibiotics cannot wait.' },
          { text: 'Lumbar puncture before antibiotics for the best yield', feedback: 'Dangerous here: she has DIC and shock, and antibiotics must not be delayed.' },
          { text: 'Skin biopsy of the necrotic area to confirm it', feedback: 'It does not change acute management and delays treatment.' },
          { text: 'Fresh frozen plasma first, then antibiotics', feedback: 'Coagulation support matters, but never ahead of antibiotics and source control.' },
        ],
      },
      {
        prompt: 'Her coagulation results return. How do you read them?',
        data: [
          { label: 'Platelets', value: '38 x10^9/L', flag: 'low' },
          { label: 'PT prolongation', value: '8 s above the upper reference limit', flag: 'high' },
          { label: 'Fibrinogen', value: '0.8 g/L (80 mg/dL)', flag: 'low' },
          { label: 'D-dimer', value: '20x the upper normal limit', flag: 'high' },
          { label: 'Protein C activity', value: '18%', flag: 'low' },
        ],
        choices: [
          { text: 'Overt DIC with consumed protein C', correct: true, feedback: 'Right: 2 + 2 + 3 + 1 = 8, and consumed protein C drives the dermal microvascular thrombosis.' },
          { text: 'Congenital protein C deficiency', feedback: 'That presents in the neonatal period; here protein C is consumed by sepsis.' },
          { text: 'Vitamin K deficiency, given the long PT', feedback: 'Vitamin K deficiency consumes no platelets or fibrinogen and does not raise D-dimer.' },
        ],
      },
      {
        prompt: 'She is oozing from venepuncture sites and needs a femoral line. What is given?',
        data: [{ label: 'Weight', value: '17 kg' }, { label: 'Fibrinogen', value: '0.8 g/L', flag: 'low' }],
        choices: [
          { text: 'Platelets, plasma and fibrinogen', correct: true, feedback: 'Right: she is bleeding and needs a procedure, and fibrinogen below 1 g/L is replaced with cryoprecipitate or concentrate.' },
          { text: 'Plasma only; cryoprecipitate is never used in DIC', feedback: 'Cryoprecipitate or fibrinogen concentrate is exactly what severe persistent hypofibrinogenaemia needs.' },
          { text: 'Platelets only, since the PT reflects dilution', feedback: 'Her PT is prolonged by consumption, not by dilution.' },
          { text: 'Recombinant activated factor VII', feedback: 'Not supported here, and it carries a thrombotic risk in a microthrombotic state.' },
        ],
      },
      {
        prompt: 'The toes stay dusky. A colleague suggests protein C concentrate. What is accurate?',
        choices: [
          { text: 'Licensed for congenital deficiency; this is off-label', correct: true, feedback: 'Right. The label covers venous thrombosis and purpura fulminans in severe congenital protein C deficiency; the acquired meningococcal form is treated with antibiotics, coagulation support and plasma.' },
          { text: 'It is licensed for meningococcal purpura fulminans in children', feedback: 'The licensed indication is severe congenital protein C deficiency.' },
          { text: 'It replaces antibiotics once the rash stops spreading', feedback: 'Nothing replaces antimicrobial therapy and source control.' },
        ],
      },
      {
        prompt: 'If protein C concentrate were given for its licensed indication, what is the dose and target?',
        choices: [
          { text: '20 IU/kg, target trough above 10%', feedback: 'Too low: the label gives 100-120 IU/kg initially.' },
          { text: '100-120 IU/kg, then 60-80 IU/kg every 6 h', correct: true, feedback: 'Right, with 45-60 IU/kg every 6-12 h thereafter.' },
          { text: '500 IU/kg once daily, aiming at a peak of 300%', feedback: 'No label supports that dose or target.' },
        ],
      },
    ],
    takeaway: 'Purpura fulminans with fever is meningococcaemia until proven otherwise: antibiotics first, then coagulation support for bleeding and procedures. Protein C is consumed, and protein C concentrate is licensed for severe congenital deficiency, not for the acquired form.',
    src: ['aq-chalmers-2011', 'aq-pf-2026', 'aq-ceprotin-label', 'aq-bcsh-dic-2009', 'aq-iba-score-2025'],
  },
];

/* ═══════════════════════════ Topic 2: liver disease and vitamin K deficiency */

const liverVitk: Topic = {
  id: 'liver-vitk',
  name: 'Liver disease and vitamin K deficiency',
  short: 'Liver/vitK',
  pillar: 'bleeding',
  hue: 40,
  icon: 'Droplets',
  oneLiner: 'Cirrhosis loses the brakes with the drivers, so the INR reads only half the system; vitamin K deficiency really does remove four factors, and it is fixed with vitamin K.',
  bigIdeas: [
    'Cirrhosis is rebalanced, not anticoagulated: procoagulant factors fall, but so do antithrombin, protein C and protein S, and thrombin generation with thrombomodulin is normal.',
    'The INR was calibrated on vitamin K antagonist plasmas. In cirrhosis it tracks neither bleeding risk nor the balance, and guidelines from the AGA, AASLD and EASL all say not to correct it before procedures.',
    'Plasma given to chase an INR raises portal pressure and transfusion risk without correcting the balance; fibrinogen and platelets, not the INR, are the values linked to bleeding.',
    'Patients with cirrhosis thrombose: portal vein thrombosis and venous thromboembolism occur, hospitalised patients get pharmacological prophylaxis, and acute non-tumoral portal vein thrombosis is anticoagulated.',
    'Vitamin K deficiency is a true deficiency of the carboxylated factors II, VII, IX and X plus proteins C, S and Z; factor V is normal, which separates it from liver failure.',
    'Vitamin K works at the speed of synthesis: an intravenous dose is detectable in 1-2 h and normalises the PT in about 12-14 h, an oral dose acts in 6-10 h, and long-acting rodenticides need months of it.',
  ],
  tools: ['rebalanced-hemostasis', 'vitk-timeline'],
  facts: [
    { title: 'Rebalanced hemostasis: definition', body: 'In stable cirrhosis the fall in procoagulant factors is matched by a fall in the natural anticoagulants, so haemostasis sits in a new, narrower balance. In Tripodi\'s experiment, thrombin generation was reduced in cirrhotic plasma by the standard assay, but "when the test was modified by adding thrombomodulin ... patients generated as much thrombin as controls", because adding the protein C activator exposes the missing brake that the PT cannot see.', src: ['aq-tripodi-2005', 'aq-kujovich-2015'] },
    { title: 'Why the INR misreads cirrhosis', body: 'The PT measures only the procoagulant factors II, VII, X, V and fibrinogen. It is blind to protein C, protein S and antithrombin, which are also low, and to factor VIII and von Willebrand factor, which are high. The INR itself is calibrated with plasmas from patients on vitamin K antagonists, so in cirrhosis results from different thromboplastins disagree. A high INR in cirrhosis is a marker of liver function, not of bleeding risk.', src: ['aq-tripodi-2005', 'aq-northup-2021', 'aq-kujovich-2015'] },
    { title: 'Primary hemostasis in cirrhosis', body: 'Platelet counts fall with splenic sequestration and reduced thrombopoietin, but "high von Willebrand factor levels counteract defects in primary hemostasis": VWF is consistently elevated and ADAMTS13 is reduced, so platelet adhesion under flow is preserved. That is why desmopressin has no rational basis here, and why a count of 50 x10^9/L behaves better than the same count in marrow failure.', src: ['aq-kujovich-2015', 'aq-easl-2022', 'aq-oleary-2019'] },
    { title: 'AGA 2019 Clinical Practice Update (O\'Leary)', body: 'No routine correction before paracentesis, thoracentesis or variceal band ligation. For active bleeding or a high-risk procedure, the targets given are "hematocrit >=25%, platelet count >50,000, and fibrinogen >120 mg/dL", and "commonly utilized thresholds for international normalized ratio correction are not supported by evidence". Thrombopoietin receptor agonists take about 10 days to work, so they are planned, not rescue, therapy.', src: ['aq-oleary-2019'] },
    { title: 'AGA 2021 guideline (O\'Shea)', body: 'The 2021 AGA clinical practice guideline suggests against extensive preprocedural testing of the INR and platelet count, against routine fresh frozen plasma or platelet transfusion for bleeding prophylaxis, against routine thrombopoietin receptor agonists, and against routine screening for portal vein thrombosis. It suggests venous thromboembolism prophylaxis for hospitalised patients and anticoagulation for acute or subacute non-tumoral portal vein thrombosis. Every recommendation is conditional on very low certainty evidence, and the panel made no recommendation on viscoelastic testing.', src: ['aq-oshea-2021'], updated: '2021 guideline (not the 2019 update)' },
    { title: 'AASLD 2020 practice guidance (Northup)', body: '"The INR should not be used to gauge procedural bleeding risk in patients with cirrhosis" who are not on a vitamin K antagonist, and measures to reduce the INR before a procedure are not recommended. The guidance states that no data-driven INR or platelet cut-off for procedures exists.', src: ['aq-northup-2021'] },
    { title: 'EASL 2022 guideline', body: '"Correction of a prolonged INR with FFP is not recommended" (strong recommendation). Platelet transfusion or a thrombopoietin receptor agonist is not recommended when platelets are above 50 x10^9/L or local haemostasis is possible; between 20 and 50 x10^9/L it is not routine but decided case by case, and below 20 x10^9/L also case by case. Routine fibrinogen correction is not recommended, although a fibrinogen under about 100 mg/dL is associated with bleeding. Vitamin K to correct the INR is not supported by evidence.', src: ['aq-easl-2022'] },
    { title: 'Thrombosis in cirrhosis', body: '"Patients with cirrhosis are not protected from the occurrence of thrombosis." They develop deep vein thrombosis, pulmonary embolism and portal vein thrombosis, and a raised INR does not protect them. Hospitalised patients are offered pharmacological prophylaxis, and acute or subacute non-tumoral portal vein thrombosis is anticoagulated to restore flow.', src: ['aq-easl-2022', 'aq-oshea-2021'] },
    { title: 'Why plasma is the wrong answer', body: 'Reaching an INR of 1.5 needs large plasma volumes, which raise portal pressure and can worsen variceal bleeding, and carry transfusion-associated circulatory overload and lung injury. Plasma replaces procoagulant and anticoagulant proteins together, so it does not move the balance. Fibrinogen concentrate, cryoprecipitate or platelets for a documented deficit are targeted alternatives.', src: ['aq-oleary-2019', 'aq-easl-2022'] },
    { title: 'Vitamin K: what it does', body: 'Vitamin K is the cofactor for the gamma-carboxylation of glutamate residues on factors II, VII, IX and X and on proteins C, S and Z. Carboxylation gives these proteins their calcium-binding Gla domains, without which they cannot dock onto phospholipid membranes. Hepatic stores are small, of the order of a week of supply, so deficiency develops quickly.', src: ['aq-phyto-label', 'aq-holbrook-2012'] },
    { title: 'Vitamin K deficiency: causes and recognition', body: '- Poor intake plus antibiotics (the classic ward patient who has eaten nothing for a week).\n- Fat malabsorption: cholestasis, biliary obstruction, pancreatic insufficiency, coeliac disease, cystic fibrosis, short bowel.\n- Drugs: vitamin K antagonists, and long-acting anticoagulant rodenticides.\nThe PT rises first because factor VII has the shortest half-life (4-6 h); the aPTT follows as IX and X fall. PIVKA-II (des-gamma-carboxy prothrombin) is the uncarboxylated precursor and is raised in deficiency and on vitamin K antagonists.', src: ['aq-phyto-label', 'aq-warfarin-label', 'aq-bahouth-2019'] },
    { title: 'Vitamin K deficiency versus liver failure', body: '- Factor V is made in the liver but is not vitamin K-dependent: normal in vitamin K deficiency, low in liver failure. This is the single most useful discriminator.\n- Factor VIII is not made only in hepatocytes: often high in cirrhosis, low only in DIC-like consumption.\n- Vitamin K deficiency corrects within hours of vitamin K; liver failure does not.\n- Fibrinogen is normal in pure vitamin K deficiency.', src: ['aq-kujovich-2015', 'aq-aird-2024'] },
    { title: 'Vitamin K: dose, route and onset', body: 'Injectable phytonadione carries a boxed warning: severe hypersensitivity and anaphylactoid reactions, including fatalities, have followed intravenous and intramuscular use, so the parenteral route is restricted to situations where the subcutaneous route is not feasible, and intravenous infusion must not exceed 1 mg per minute.\n- Anticoagulant-induced prothrombin deficiency: 2.5-10 mg (occasionally up to 25 mg, rarely 50 mg).\n- Intravenous effect "generally detectable within an hour or two", bleeding usually controlled in 3-6 h, and a normal PT often by 12-14 h.\n- Oral tablets act within 6-10 h; repeat if the PT has not shortened by 12-48 h.\n- Large doses can make a patient temporarily resistant to vitamin K antagonists.', src: ['aq-phyto-label', 'aq-phyto-oral'] },
    { title: 'Warfarin kinetics: the factor half-lives', body: 'From the warfarin label: "Factor II - 60 hours, VII - 4 to 6 hours, IX - 24 hours, X - 48 to 72 hours", with protein C about 8 h and protein S about 30 h. Two consequences:\n- The early INR rise is mostly loss of factor VII, while factor II (and the antithrombotic effect) takes days, which is why bridging exists.\n- Protein C falls as fast as factor VII, so the first day or two of a vitamin K antagonist is transiently procoagulant: this is the basis of warfarin-induced skin necrosis in protein C deficiency.', src: ['aq-warfarin-label'] },
    { title: 'Warfarin overanticoagulation (CHEST 2012)', body: '- INR 4.5-10 with no bleeding: "we suggest against the routine use of vitamin K" (Grade 2B); hold warfarin and recheck.\n- INR above 10 with no bleeding: oral vitamin K is suggested (Grade 2C). The recommendation states no dose; the supporting series used 2.5 mg orally, after which major bleeding was 3.9% by 90 days, and a retrospective series used 2 mg.\n- Major bleeding at any INR: four-factor prothrombin complex concentrate rather than plasma, plus vitamin K 5-10 mg by slow intravenous injection (Grade 2C).', src: ['aq-holbrook-2012'] },
    { title: 'Long-acting anticoagulant rodenticides (superwarfarins)', body: 'Brodifacoum and its relatives are up to 100 times more potent than warfarin and have half-lives of weeks to months, blocking hepatic synthesis of II, VII, IX, X and proteins C, S and Z. "Large daily doses of phytonadione (25-600 mg/d) are required", orally, for weeks to months, titrated to an INR below 2; one published protocol began at 50 mg every 6-8 h. An undetectable level does not exclude toxicity. In the 2018 Illinois outbreak of synthetic cannabinoid-associated coagulopathy, 34 patients presented with gross haematuria in 56% and abdominal pain in 47%, brodifacoum was found in 15 of 15 tested, all received oral vitamin K, and one died of intracranial haemorrhage.', src: ['aq-bahouth-2019', 'aq-kelkar-2018'] },
    { title: 'What to measure, and when', body: '- Repeat the PT 6-8 h after a parenteral vitamin K dose: the label says to repeat the dose if the PT has not shortened by then.\n- Factor V and factor VII together separate liver failure (both low) from vitamin K deficiency (V normal, VII low).\n- In suspected rodenticide poisoning, a mixing study corrects (factor deficiency, not an inhibitor) and a specific anticoagulant rodenticide level confirms the agent.\n- In cirrhosis, follow fibrinogen and the platelet count rather than the INR.', src: ['aq-phyto-label', 'aq-bahouth-2019', 'aq-easl-2022'] },
  ],
  traps: [
    'Giving fresh frozen plasma to bring an INR of 2.2 down before a paracentesis in cirrhosis: three guidelines advise against it, and the volume raises portal pressure.',
    'Reading a high INR in cirrhosis as anticoagulation. These patients still get venous thromboembolism and portal vein thrombosis, and hospitalised patients need prophylaxis.',
    'Giving desmopressin for the platelet count in cirrhosis: von Willebrand factor is already several-fold raised, and the AGA update finds no basis for it.',
    'Ordering a thrombopoietin receptor agonist the day before a procedure: it takes about 10 days to raise the count.',
    'Pushing intravenous vitamin K fast. The label\'s boxed warning covers fatal anaphylactoid reactions, and the infusion rate must stay at or below 1 mg/min.',
    'Giving routine vitamin K for an INR of 6 with no bleeding: CHEST suggests against it between 4.5 and 10, where holding the drug is enough.',
    'Stopping vitamin K after a few days in brodifacoum poisoning: the drug outlasts the vitamin, and 25-600 mg/day for weeks to months may be needed.',
    'Reading a normal factor V as evidence against liver disease in a jaundiced patient on nothing by mouth: a normal V with a low VII is vitamin K deficiency, which is correctable within hours.',
  ],
};

const qLiver: Question[] = [
  { id: 'liver-vitk-1', topic: 'liver-vitk', stem: 'A 58-year-old woman with Child-Pugh B cirrhosis needs a large-volume paracentesis. INR is 2.1, platelets 46 x10^9/L, fibrinogen 1.9 g/L and she is not bleeding. What does current guidance support?', choices: ['Proceed without correcting the INR or platelets', 'Two units of plasma, then proceed', 'Platelets to above 50 x10^9/L first', 'A thrombopoietin receptor agonist, delaying 10 days', 'Vitamin K 10 mg intravenously, then proceed'], answer: 0, why: 'The AGA, AASLD and EASL all advise against correcting the INR before paracentesis, and EASL recommends against plasma for a prolonged INR outright; paracentesis is a low-risk procedure that does not need a platelet target either. A thrombopoietin receptor agonist takes about 10 days and is not used as rescue, and vitamin K does not correct a cirrhotic INR.', src: ['aq-oleary-2019', 'aq-northup-2021', 'aq-easl-2022'] },
  { id: 'liver-vitk-2', topic: 'liver-vitk', stem: 'Thrombin generation is measured in plasma from a patient with cirrhosis and an INR of 2.0. Which result is expected?', choices: ['Reduced by the standard assay but normal once thrombomodulin is added', 'Reduced by both the standard assay and the thrombomodulin-modified assay', 'Increased by the standard assay', 'Unmeasurable because of the prolonged PT', 'Normal by the standard assay and low with thrombomodulin'], answer: 0, why: 'Tripodi showed that cirrhotic plasma generates less thrombin than control by the standard assay, but that adding thrombomodulin to activate protein C brings thrombin generation up to control levels, because the protein C brake is also missing. This is the laboratory basis of rebalanced haemostasis and of why the PT and INR, which ignore the anticoagulant arm, mislead.', src: ['aq-tripodi-2005'] },
  { id: 'liver-vitk-3', topic: 'liver-vitk', stem: 'A 66-year-old man has been in hospital for 9 days with cholangitis, on ceftriaxone and nothing by mouth. PT is prolonged, aPTT mildly prolonged, platelets and fibrinogen normal. Factor V is 94% and factor VII is 18%. What is the diagnosis?', choices: ['Decompensated cirrhosis', 'Disseminated intravascular coagulation', 'Acquired factor VII inhibitor', 'Dilutional coagulopathy', 'Vitamin K deficiency'], answer: 4, why: 'Factor V is made in the liver but is not vitamin K-dependent, so a normal V with a low VII points to vitamin K deficiency rather than hepatocellular failure, where both fall. DIC would consume platelets and fibrinogen and raise D-dimer, and an inhibitor would not correct in a mixing study, whereas a deficiency does.', src: ['aq-kujovich-2015', 'aq-aird-2024'] },
  { id: 'liver-vitk-4', topic: 'liver-vitk', stem: 'The same patient is given phytonadione 10 mg intravenously. When should the PT be rechecked and what is expected?', choices: ['At 1 h; the PT should be normal', 'At 48 h; earlier testing is uninformative in deficiency', 'At 15 min; the response is immediate', 'At 6-8 h; repeat the dose if the PT is unchanged', 'At 7 days; carboxylation takes that long'], answer: 3, why: 'The label says the effect is generally detectable within an hour or two, bleeding is usually controlled in 3-6 h and the PT is often normal by 12-14 h, and it directs that the dose be repeated if the PT is not shortened 6-8 h after a parenteral dose. A normal PT at 1 h is too fast for new factor synthesis, and waiting 48 h wastes a day of treatment.', src: ['aq-phyto-label'] },
  { id: 'liver-vitk-5', topic: 'liver-vitk', stem: 'A patient on warfarin for atrial fibrillation has an INR of 6.4 with no bleeding. What does CHEST 2012 suggest?', choices: ['Oral vitamin K 2.5 mg now', 'Four-factor prothrombin complex concentrate', 'Hold warfarin without routine vitamin K', 'Vitamin K 10 mg by slow intravenous injection', 'Fresh frozen plasma 15 mL/kg'], answer: 2, why: 'Between an INR of 4.5 and 10 without bleeding, CHEST suggests against the routine use of vitamin K and holding the drug with rechecking is enough. Oral vitamin K is suggested only above an INR of 10, and prothrombin complex concentrate with intravenous vitamin K is for major bleeding; plasma is specifically the inferior option there.', src: ['aq-holbrook-2012'] },
  { id: 'liver-vitk-6', topic: 'liver-vitk', stem: 'Why does a vitamin K antagonist produce a transiently procoagulant state in its first 36 h?', choices: ['Factor II falls before factor VII', 'Fibrinogen rises as an acute-phase response', 'Factor VIII rises on starting the drug', 'Antithrombin is consumed by the drug', 'Protein C falls as fast as factor VII'], answer: 4, why: 'Protein C, with a half-life of about 8 h, disappears nearly as fast as factor VII (4-6 h), while factor II (60 h) and factor X (48-72 h) persist, so the brake goes before the drivers and warfarin-induced skin necrosis can follow in protein C-deficient patients. Factor II is the slowest, not the fastest, to fall, and warfarin does not change factor VIII, fibrinogen or antithrombin.', src: ['aq-warfarin-label'] },
  { id: 'liver-vitk-7', topic: 'liver-vitk', stem: 'A 24-year-old man presents with gross haematuria after smoking a synthetic cannabinoid product. INR is above 10, aPTT is prolonged, platelets are normal and a mixing study corrects. What treatment does he need?', choices: ['A single 10 mg dose of intravenous vitamin K', 'Fresh frozen plasma every 12 h for the next week', 'Plasma exchange for an acquired inhibitor', 'High-dose oral vitamin K for weeks to months', 'Observation; the effect clears in 48 h'], answer: 3, why: 'Brodifacoum-type rodenticides persist for weeks to months and require 25-600 mg of oral phytonadione daily, titrated to an INR below 2, as in the Illinois outbreak where brodifacoum was found in all 15 patients tested. A single dose wears off long before the poison does, and the corrected mixing study shows a factor deficiency rather than an inhibitor needing plasma exchange.', src: ['aq-bahouth-2019', 'aq-kelkar-2018'] },
  { id: 'liver-vitk-8', topic: 'liver-vitk', stem: 'A hospitalised man with cirrhosis, INR 1.8 and platelets 62 x10^9/L is admitted with hepatic encephalopathy. He is not bleeding. What is recommended regarding venous thromboembolism?', choices: ['No prophylaxis; the INR provides protection', 'Pharmacological prophylaxis is suggested', 'Mechanical prophylaxis only, whatever the platelet count', 'Screening ultrasound for portal vein thrombosis', 'Therapeutic anticoagulation for all inpatients'], answer: 1, why: 'Patients with cirrhosis are not protected from thrombosis, and the AGA guideline suggests venous thromboembolism prophylaxis for hospitalised patients while suggesting against routine screening for portal vein thrombosis. Therapeutic anticoagulation is for an established thrombosis, such as acute non-tumoral portal vein thrombosis, not for prophylaxis.', src: ['aq-easl-2022', 'aq-oshea-2021'] },
  { id: 'liver-vitk-9', topic: 'liver-vitk', stem: 'Which laboratory value in cirrhosis is most consistently associated with bleeding and worth correcting when low?', choices: ['The INR', 'The aPTT', 'Fibrinogen', 'Protein C activity', 'Factor VIII activity'], answer: 2, why: 'EASL notes that fibrinogen below about 100 mg/dL is associated with bleeding, while advising against routine fibrinogen correction otherwise; the INR and aPTT reflect the procoagulant arm only and track liver function rather than bleeding. Protein C is low as part of the rebalance and factor VIII is usually high, and neither is a transfusion target.', src: ['aq-easl-2022', 'aq-oleary-2019'] },
  { id: 'liver-vitk-10', topic: 'liver-vitk', stem: 'A trainee suggests desmopressin before dental extraction in a patient with cirrhosis and platelets of 48 x10^9/L. What is the best response?', choices: ['Give it: it raises the platelet count', 'Give it with tranexamic acid as standard practice', 'It lacks a basis: VWF is already high in cirrhosis', 'It is contraindicated by the raised INR', 'It should be replaced by platelet transfusion to 100 x10^9/L'], answer: 2, why: 'Desmopressin works by releasing von Willebrand factor, which is already consistently elevated in cirrhosis, so the AGA update finds no basis for it; local haemostatic measures (and tranexamic acid as a mouthwash in some protocols) address a dental extraction. Desmopressin does not raise the platelet count, and a count of 48 x10^9/L with local haemostasis available does not need transfusion to 100 x10^9/L.', src: ['aq-oleary-2019', 'aq-easl-2022'] },
];

const fcLiver: Flashcard[] = [
  { id: 'fc-liver-vitk-1', topic: 'liver-vitk', front: 'Rebalanced hemostasis', back: 'Procoagulant factors and natural anticoagulants fall together in cirrhosis; thrombin generation is normal once thrombomodulin is added to the assay (Tripodi 2005).' },
  { id: 'fc-liver-vitk-2', topic: 'liver-vitk', front: 'Why does the INR overstate bleeding risk in cirrhosis?', back: 'The PT sees only procoagulant factors; it is blind to low protein C, protein S and antithrombin and to high FVIII and VWF, and the INR is calibrated on vitamin K antagonist plasmas.' },
  { id: 'fc-liver-vitk-3', topic: 'liver-vitk', front: 'AGA 2019 update: targets for active bleeding or a high-risk procedure', back: 'Hematocrit >=25%, platelets >50,000/uL, fibrinogen >120 mg/dL. INR correction thresholds are not supported by evidence.' },
  { id: 'fc-liver-vitk-4', topic: 'liver-vitk', front: 'AASLD 2020 guidance on the INR', back: 'The INR should not be used to gauge procedural bleeding risk in cirrhosis, and measures to reduce it before a procedure are not recommended.' },
  { id: 'fc-liver-vitk-5', topic: 'liver-vitk', front: 'EASL 2022 on plasma for a prolonged INR', back: 'Correction of a prolonged INR with FFP is not recommended (strong recommendation).' },
  { id: 'fc-liver-vitk-6', topic: 'liver-vitk', front: 'EASL 2022 platelet thresholds', back: 'No transfusion or TPO-RA above 50 x10^9/L or where local haemostasis is possible; 20-50 x10^9/L case by case; below 20 x10^9/L also case by case.' },
  { id: 'fc-liver-vitk-7', topic: 'liver-vitk', front: 'VWF and ADAMTS13 in cirrhosis', back: 'VWF is consistently elevated and ADAMTS13 reduced, which counteracts the low platelet count. Desmopressin therefore has no rational basis.' },
  { id: 'fc-liver-vitk-8', topic: 'liver-vitk', front: 'Vitamin K-dependent proteins', back: 'Factors II, VII, IX and X plus proteins C, S and Z; vitamin K drives gamma-carboxylation of their Gla domains.' },
  { id: 'fc-liver-vitk-9', topic: 'liver-vitk', front: 'Vitamin K deficiency versus liver failure', back: 'Factor V is normal in vitamin K deficiency and low in liver failure; vitamin K deficiency corrects within hours of vitamin K.' },
  { id: 'fc-liver-vitk-10', topic: 'liver-vitk', front: 'PIVKA-II', back: 'Des-gamma-carboxy prothrombin: the uncarboxylated precursor, raised in vitamin K deficiency and on vitamin K antagonists.' },
  { id: 'fc-liver-vitk-11', topic: 'liver-vitk', front: 'Onset of vitamin K by route', back: 'Intravenous: detectable in 1-2 h, bleeding usually controlled in 3-6 h, PT often normal by 12-14 h. Oral tablets: 6-10 h.' },
  { id: 'fc-liver-vitk-12', topic: 'liver-vitk', front: 'Phytonadione boxed warning', back: 'Severe hypersensitivity and anaphylactoid reactions, including fatalities, after IV and IM use; restrict parenteral use to when the subcutaneous route is not feasible and infuse at no more than 1 mg/min.' },
  { id: 'fc-liver-vitk-13', topic: 'liver-vitk', front: 'Warfarin label factor half-lives', back: 'Factor II 60 h, VII 4-6 h, IX 24 h, X 48-72 h; protein C about 8 h, protein S about 30 h.' },
  { id: 'fc-liver-vitk-14', topic: 'liver-vitk', front: 'CHEST 2012: INR 4.5-10 without bleeding', back: 'Suggest against routine vitamin K; hold the vitamin K antagonist and recheck (Grade 2B).' },
  { id: 'fc-liver-vitk-15', topic: 'liver-vitk', front: 'CHEST 2012: major bleeding on a VKA', back: 'Four-factor prothrombin complex concentrate rather than plasma, plus vitamin K 5-10 mg by slow intravenous injection (Grade 2C).' },
  { id: 'fc-liver-vitk-16', topic: 'liver-vitk', front: 'Superwarfarin (brodifacoum) treatment', back: 'Phytonadione 25-600 mg/day orally for weeks to months, titrated to an INR below 2; an undetectable level does not exclude toxicity.' },
];

const caseLiver: CaseFile[] = [
  {
    id: 'case-liver-vitk-1',
    topic: 'liver-vitk',
    title: 'Cirrhosis, a high INR and a procedure',
    setting: 'A 58-year-old man (synthetic) with alcohol-related cirrhosis and tense ascites is listed for large-volume paracentesis. He has had no bleeding.',
    steps: [
      {
        prompt: 'His results are shown. What is the first decision?',
        data: [
          { label: 'INR', value: '2.3', flag: 'high' },
          { label: 'Platelets', value: '52 x10^9/L', flag: 'low' },
          { label: 'Fibrinogen', value: '1.7 g/L (170 mg/dL)' },
          { label: 'Factor VIII', value: '240%', flag: 'high' },
          { label: 'Protein C', value: '34%', flag: 'low' },
        ],
        choices: [
          { text: 'Proceed; no correction is indicated for paracentesis', correct: true, feedback: 'Right. The AGA, AASLD and EASL all advise against correcting the INR for this procedure.' },
          { text: 'Transfuse plasma to an INR below 1.5', feedback: 'EASL recommends against FFP for a prolonged INR, and the volume raises portal pressure.' },
          { text: 'Give vitamin K 10 mg intravenously and recheck tomorrow', feedback: 'Vitamin K to correct the INR in cirrhosis is not supported by evidence.' },
          { text: 'Start a thrombopoietin receptor agonist today', feedback: 'These take about 10 days; they are planned, not rescue, therapy.' },
        ],
      },
      {
        prompt: 'The trainee asks why the INR of 2.3 does not mean he will bleed. Which explanation is accurate?',
        choices: [
          { text: 'The INR overestimates factor levels in liver disease', feedback: 'The problem is not the factor levels it measures but what it cannot measure.' },
          { text: 'Protein C and antithrombin are low too', correct: true, feedback: 'Right: thrombin generation with thrombomodulin is normal, which is Tripodi\'s result.' },
          { text: 'His high factor VIII makes the INR falsely long', feedback: 'Factor VIII does not affect the PT; it is a procoagulant counterweight, not an artefact.' },
        ],
      },
      {
        prompt: 'Two days later he vomits blood from oesophageal varices. Fibrinogen is now 1.0 g/L and the platelet count is 44 x10^9/L. What is given alongside endoscopic therapy and vasoactive drugs?',
        data: [{ label: 'Fibrinogen', value: '1.0 g/L (100 mg/dL)', flag: 'low' }, { label: 'Platelets', value: '44 x10^9/L', flag: 'low' }, { label: 'Haematocrit', value: '22%', flag: 'low' }],
        choices: [
          { text: 'Plasma to normalise the INR before endoscopy', feedback: 'Still not indicated, and the volume raises portal pressure in a variceal bleeder.' },
          { text: 'Red cells to 25%, platelets, fibrinogen', correct: true, feedback: 'Right: the AGA update gives haematocrit >=25%, platelets >50,000/uL and fibrinogen >120 mg/dL for active bleeding.' },
          { text: 'Desmopressin 0.3 ug/kg', feedback: 'VWF is already high in cirrhosis; the AGA update finds no basis for desmopressin.' },
          { text: 'Recombinant activated factor VII', feedback: 'Not supported in variceal bleeding, and it carries a thrombotic risk.' },
        ],
      },
      {
        prompt: 'He recovers. On day 6 he has a swollen, painful right calf and ultrasound confirms a femoral deep vein thrombosis. What now?',
        choices: [
          { text: 'No anticoagulation; the INR of 2.1 is protective', feedback: 'Patients with cirrhosis are not protected from thrombosis by a long INR.' },
          { text: 'Anticoagulate; the INR cannot monitor it', correct: true, feedback: 'Right. Cirrhosis does not protect against thrombosis, and the baseline INR is not a measure of anticoagulant effect.' },
          { text: 'An inferior vena cava filter instead of drugs', feedback: 'A filter is for patients who genuinely cannot be anticoagulated, not a default here.' },
        ],
      },
      {
        prompt: 'What should be monitored through the rest of his admission?',
        choices: [
          { text: 'Daily INR, aiming to keep it below 1.5', feedback: 'The INR is a marker of liver function here, not a target.' },
          { text: 'Fibrinogen, platelets and bleeding', correct: true, feedback: 'Right: fibrinogen below about 100 mg/dL is the value linked to bleeding.' },
          { text: 'Daily thromboelastometry to guide plasma', feedback: 'The 2021 AGA guideline made no recommendation on viscoelastic testing in cirrhosis.' },
        ],
      },
    ],
    takeaway: 'Do not treat the INR in cirrhosis. Correct what the guidelines name for active bleeding (haematocrit 25%, platelets 50,000/uL, fibrinogen 120 mg/dL), and remember that these patients still thrombose.',
    src: ['aq-oleary-2019', 'aq-northup-2021', 'aq-easl-2022', 'aq-tripodi-2005', 'aq-oshea-2021'],
  },
  {
    id: 'case-liver-vitk-2',
    topic: 'liver-vitk',
    title: 'An INR above 10 with no warfarin in sight',
    setting: 'A 27-year-old man (synthetic) comes to the emergency department with frank haematuria, flank pain and large bruises. He takes no prescribed medicines and says he has been using a smoked herbal product bought locally.',
    steps: [
      {
        prompt: 'The initial coagulation screen is shown. What is the next test?',
        data: [
          { label: 'INR', value: '>10', flag: 'high' },
          { label: 'aPTT', value: '78 s (reference 26-36)', flag: 'high' },
          { label: 'Platelets', value: '246 x10^9/L' },
          { label: 'Fibrinogen', value: '3.2 g/L (320 mg/dL)' },
          { label: 'D-dimer', value: 'normal' },
        ],
        choices: [
          { text: 'A 1:1 mixing study', correct: true, feedback: 'Right: it separates a factor deficiency (corrects) from an inhibitor (does not), and here it corrects.' },
          { text: 'An ADAMTS13 activity', feedback: 'His platelets are normal and there is no microangiopathy.' },
          { text: 'A liver biopsy', feedback: 'Far too early, and dangerous with this INR.' },
          { text: 'A fibrinogen antigen assay', feedback: 'His functional fibrinogen is normal; this is not dysfibrinogenaemia.' },
        ],
      },
      {
        prompt: 'The mix corrects and factor assays return. How do you read them?',
        data: [
          { label: 'Factor II', value: '9%', flag: 'low' },
          { label: 'Factor VII', value: '4%', flag: 'low' },
          { label: 'Factor IX', value: '11%', flag: 'low' },
          { label: 'Factor X', value: '7%', flag: 'low' },
          { label: 'Factor V', value: '98%' },
          { label: 'Factor VIII', value: '132%' },
        ],
        choices: [
          { text: 'Liver failure', feedback: 'Factor V would be low in liver failure; here it is normal.' },
          { text: 'Vitamin K-dependent factor deficiency', correct: true, feedback: 'Right: II, VII, IX and X are all down with a normal V and VIII, which is vitamin K blockade until proven otherwise.' },
          { text: 'Disseminated intravascular coagulation', feedback: 'Platelets, fibrinogen and D-dimer are all normal.' },
        ],
      },
      {
        prompt: 'He is actively bleeding into the urinary tract and his haemoglobin has fallen 25 g/L. What is given now?',
        choices: [
          { text: 'Oral vitamin K alone and admission for observation', feedback: 'Oral vitamin K takes 6-10 h; active bleeding needs factors now.' },
          { text: '4F-PCC plus intravenous vitamin K', correct: true, feedback: 'Right: factors now, vitamin K to restart synthesis, infused at no more than 1 mg/min.' },
          { text: 'Platelet transfusion', feedback: 'His platelet count is 246 x10^9/L.' },
          { text: 'Tranexamic acid alone', feedback: 'It will not replace four missing factors, and it is avoided in urinary tract bleeding because of clot retention.' },
        ],
      },
      {
        prompt: 'A brodifacoum level is sent and returns positive. He is discharged after 4 days on oral phytonadione. What should he be told about duration?',
        choices: [
          { text: 'Two weeks is always enough', feedback: 'The poison can outlast that by months.' },
          { text: 'Weeks to months of oral vitamin K', correct: true, feedback: 'Right: published requirements run from 25 to 600 mg/day, titrated to an INR below 2.' },
          { text: 'He can stop once the INR is below 2 on treatment', feedback: 'That is the target while on treatment, not a signal that the poison has gone; stopping relapses.' },
        ],
      },
      {
        prompt: 'He misses his follow-up and runs out of tablets. What is the expected sequence?',
        choices: [
          { text: 'Nothing: the effect is permanent after treatment', feedback: 'The coagulopathy is reversible while vitamin K is given, and returns when it stops.' },
          { text: 'The PT rises first as factor VII falls', correct: true, feedback: 'Right: factor VII has the shortest half-life (4-6 h), so the PT moves first.' },
          { text: 'The platelet count falls first', feedback: 'Vitamin K antagonism does not affect platelets.' },
        ],
      },
    ],
    takeaway: 'A very high INR with a corrected mixing study, normal factor V and normal platelets is vitamin K blockade; with long-acting rodenticides the treatment is factors for bleeding now and high-dose oral vitamin K for weeks to months.',
    src: ['aq-bahouth-2019', 'aq-kelkar-2018', 'aq-phyto-label', 'aq-holbrook-2012', 'aq-warfarin-label'],
  },
];

/* ═══════════════════════════ Topic 3: massive bleeding and blood components */

const transfusion: Topic = {
  id: 'transfusion',
  name: 'Massive bleeding and blood components',
  short: 'Massive',
  pillar: 'bleeding',
  hue: 0,
  icon: 'Droplets',
  oneLiner: 'Stop the bleeding, give blood in balanced ratios, and defend calcium, temperature and fibrinogen while you do it.',
  bigIdeas: [
    'There is no agreed definition of massive transfusion: 15 were in use across 30 trials, the commonest being 10 or more red cell units in 24 h, and rate-based triggers identify the patient who is bleeding now.',
    'Ratios: PROPPR found no difference in 24 h or 30 day mortality between 1:1:1 and 1:1:2, but fewer deaths from exsanguination and more haemostasis with 1:1:1.',
    'Tranexamic acid works early and harms late: in CRASH-2 the relative risk of bleeding death was 0.68 within 1 h, 0.79 at 1-3 h, and 1.44 after 3 h.',
    'Fibrinogen falls first in major bleeding. The European guideline replaces it at a Clauss fibrinogen of 1.5 g/L or less with 3-4 g, which is 15-20 single-donor cryoprecipitate units.',
    'Calcium, temperature and acidosis decide whether the factors you give can work: keep ionised calcium at 1.1-1.3 mmol/L and the patient normothermic.',
    'Doses in children are per kilogram, with a blood volume of 80-90 mL/kg, and every product volume and the tranexamic acid dose follow from the weight.',
  ],
  tools: ['mtp-sim', 'product-calc', 'platelet-thresholds'],
  facts: [
    { title: 'Massive transfusion: the definitions', body: 'A systematic review of 30 randomised trials found that "a total of 15 different definitions of MT were identified", and "the most commonly used definition was transfusion of >=10 RBC units in 24 h". Rate-based definitions identify the patient bleeding now: 5 or more units in 4 h, replacement of 50% or more of blood volume in 3 h, 3 or more units in any 1 h, and the PROPPR post hoc "critical administration threshold of >=3 units of RBCs in 1 h". Almost every definition counts red cells only.', src: ['aq-lin-2023'] },
    { title: 'Paediatric activation triggers and blood volume', body: 'Blood volume is 90 mL/kg under 1 year and 80 mL/kg from 1 year. One paediatric major haemorrhage protocol activates at a loss of 3 mL/kg/min or more, 15 mL/kg or more in under 1 h, or 50% of blood volume in under 3 h. Paediatric activation criteria and product volumes differ between networks: use the local protocol.', src: ['aq-nhs-paeds-2025'], varies: true },
    { title: 'PROPPR: what the ratio trial showed', body: '680 severely injured patients were randomised to plasma, platelets and red cells in a 1:1:1 or a 1:1:2 ratio. Mortality at 24 h was 12.7% versus 17.0% (P = .12) and at 30 days 22.4% versus 26.1% (P = .26), neither significant. "Exsanguination, which was the predominant cause of death within the first 24 hours, was significantly decreased in the 1:1:1 group (9.2% vs 14.6%", P = .03), haemostasis was achieved in 86% versus 78%, and none of 23 prespecified complications differed.', src: ['aq-proppr-2015'] },
    { title: 'European trauma guideline: the initial strategy', body: 'Sixth edition (2023) recommendation 25: either fibrinogen concentrate or cryoprecipitate with red cells, or "FFP or pathogen-inactivated FFP in a FFP/pRBC ratio of at least 1:2 as needed (Grade 1C)". A high platelet-to-red-cell ratio is suggested (Grade 2B). Fibrinogen below 1.5 g/L is common already at admission, which is why 2 g of fibrinogen at admission has been proposed.', src: ['aq-rossaint-2023'] },
    { title: 'Tranexamic acid in trauma', body: 'CRASH-2 randomised 20,211 adults within 8 h of injury to tranexamic acid 1 g over 10 min then 1 g over 8 h: all-cause death 14.5% versus 16.0% (RR 0.91) and death from bleeding 4.9% versus 5.7% (RR 0.85). The 2023 European guideline recommends giving it as soon as possible, en route if feasible, "within 3 h after injury at a loading dose of 1 g infused over 10 min, followed by an i.v. infusion of 1 g over 8 h (Grade 1A)", and not waiting for viscoelastic results (Grade 1B).', src: ['aq-crash2-2010', 'aq-rossaint-2023'] },
    { title: 'The 3 hour window, and the harm beyond it', body: 'In the CRASH-2 timing analysis the relative risk of death from bleeding was 0.68 when tranexamic acid was given within 1 h and 0.79 between 1 and 3 h, but "treatment given after 3 h seemed to increase the risk of death due to bleeding (144/3272 [4.4%] vs 103/3362 [3.1%]; RR 1.44". The mechanism fits the trauma phenotype shift: hyperfibrinolysis early, PAI-1-driven fibrinolytic shutdown later.', src: ['aq-crash2-2011', 'aq-popescu-2022'] },
    { title: 'CRASH-3: traumatic brain injury', body: '12,737 patients with GCS 12 or less or intracranial bleeding on CT and no major extracranial bleeding were treated within 3 h. Head-injury-related death was 18.5% versus 19.8% (RR 0.94), not significant overall, but "the risk of head injury-related death reduced with tranexamic acid in patients with mild-to-moderate head injury (RR 0.78", with no benefit in severe injury (RR 0.99) and no increase in vascular occlusive events or seizures.', src: ['aq-crash3-2019'] },
    { title: 'WOMAN: postpartum haemorrhage', body: '20,060 women with postpartum haemorrhage received tranexamic acid 1 g intravenously, and "if bleeding continued after 30 min, or stopped and restarted within 24 h of the first dose, a second dose of 1 g" was given. Death from bleeding fell from 1.9% to 1.5% (RR 0.81), and to RR 0.69 when treatment was given within 3 h of birth. Hysterectomy was not reduced and thromboembolic events did not increase.', src: ['aq-woman-2017'] },
    { title: 'Tranexamic acid in children', body: 'One paediatric major haemorrhage protocol gives 15 mg/kg (maximum 1 g) over 10 min, then 2 mg/kg/h (maximum 125 mg/h) for at least 8 h. Paediatric dosing is not taken from a randomised trial in children and differs between protocols; check the local one.', src: ['aq-nhs-paeds-2025'], varies: true },
    { title: 'Fibrinogen: targets and triggers', body: '- Trauma (European guideline, recommendation 29): give fibrinogen concentrate or cryoprecipitate in major bleeding when Clauss fibrinogen is 1.5 g/L or less, or viscoelastic testing shows a functional fibrinogen deficit (Grade 1C). The same guideline uses a Clauss fibrinogen below 1.3 g/L, and 2 g/L in an algorithm, as diagnostic triggers.\n- Postpartum haemorrhage: a FIBTEM A5 below 12 mm, corresponding to a Clauss fibrinogen of about 2 g/L or less, has been used as the trigger for fibrinogen concentrate, with the greatest benefit when fibrinogen was 2 g/L or less at the first test.', src: ['aq-rossaint-2023', 'aq-delloyd-2024'] },
    { title: 'Cryoprecipitate: what is in a unit and how much to give', body: 'Each unit of Cryoprecipitated AHF "usually contains at least 150 milligrams of fibrinogen" and an average factor VIII potency of 80 IU or more (21 CFR 606.122). The European guideline suggests "an initial fibrinogen supplementation of 3-4 g. This is equivalent to 15-20 single donor units of cryoprecipitate or 3-4 g fibrinogen concentrate" (Grade 2C).', src: ['aq-cfr-cryo', 'aq-rossaint-2023'] },
    { title: 'Fibrinogen concentrate: the label formula', body: 'RiaSTAP (congenital fibrinogen deficiency) gives: dose (mg/kg) = [target level (mg/dL) - measured level (mg/dL)] / 1.7 (mg/dL per mg/kg), with 70 mg/kg when the level is unknown and a target of 100 mg/dL until haemostasis is obtained. Fibryga was approved on 31 July 2024 for fibrinogen supplementation in bleeding patients with acquired fibrinogen deficiency, dosed at 4 g in adults, 50 mg/kg in adolescents 12 years and over and 70 mg/kg in children under 12.', src: ['aq-riastap-label', 'aq-fibryga-2024'], updated: 'Updated 2024' },
    { title: 'Plasma: dose and limits', body: 'Fresh frozen plasma contains about 70% of normal factor levels, so a dose of 10-15 mL/kg raises factor activity only modestly; 15 mL/kg is the initial dose quoted for DIC. Further plasma is guided by a PT and/or aPTT above 1.5 times normal or by viscoelastic testing. "We recommend that the use of FFP be avoided for the correction of hypofibrinogenemia if fibrinogen concentrate and/or cryoprecipitate are available (Grade 1C)."', src: ['aq-rossaint-2023', 'aq-wada-2014'] },
    { title: 'Platelet thresholds', body: '- Trauma (recommendation 30): keep platelets "above 50 x10^9/L in trauma patients with ongoing bleeding and above 100 x10^9/L in patients with TBI (Grade 2C)"; initial dose 4-8 single units or one apheresis pack (Grade 2B).\n- AABB and ICTMG 2025, strong recommendations: transfuse below 10 x10^3/uL in non-bleeding patients on chemotherapy or after allogeneic transplant, below 25 x10^3/uL in neonates with consumptive thrombocytopenia without major bleeding, below 20 x10^3/uL before lumbar puncture, and do not transfuse in dengue without major bleeding.', src: ['aq-rossaint-2023', 'aq-aabb-plt-2025'], updated: 'Updated 2025' },
    { title: 'AABB 2025: the conditional recommendations and the negatives', body: 'Conditionally: adults with consumptive thrombocytopenia without major bleeding below 10 x10^3/uL; central venous catheter at a compressible site below 10; low-risk interventional radiology below 20 and high-risk below 50; major non-neuraxial surgery below 50. The guideline also recommends against prophylactic transfusion in autologous transplant and in adults with aplastic anaemia, against transfusion in cardiac surgery without thrombocytopenia or major haemorrhage, and against transfusion in non-operative intracranial haemorrhage with a count above 100 x10^3/uL, including patients on antiplatelet agents.', src: ['aq-aabb-plt-2025'], updated: 'Updated 2025' },
    { title: 'Did the platelets work? CCI and refractoriness', body: 'Corrected count increment = increment (per uL) x body surface area (m2) / platelets transfused (x10^11), from a count taken 10-60 min after the transfusion. Most studies define refractoriness as a CCI below 5,000 after two sequential transfusions; a CCI below 7,500 or a percent platelet recovery below 30% are also used. A good 1 h increment with a poor 20 h increment points to consumption (sepsis, bleeding, DIC, splenomegaly) rather than alloimmunisation.', src: ['aq-cohn-2020'] },
    { title: 'Calcium, temperature, acidosis', body: '- "The normal range of ionised calcium (Ca2+) is 1.1-1.3 mmol/L": monitor it during massive transfusion and keep it in range, using calcium chloride (Grade 1C). A rise of 0.1 in pH lowers ionised calcium by about 0.05 mmol/L. One paediatric protocol treats an ionised calcium below 1.0 mmol/L with 10% calcium gluconate 0.5 mL/kg, to a maximum of 20 mL.\n- Citrate in every plasma, platelet and red cell unit chelates calcium, and the liver clears it slowly in shock.\n- Apply early measures to maintain normothermia (recommendation 18); hypothermia slows the coagulation enzymes and platelet function.', src: ['aq-rossaint-2023', 'aq-nhs-paeds-2025'] },
    { title: 'The rest of the resuscitation', body: '- Restricted volume replacement with a target systolic pressure of 80-90 mmHg until bleeding is controlled, in patients without brain injury (recommendation 13).\n- "If erythrocyte transfusion is necessary, we recommend a target haemoglobin of 70-90 g/L" (recommendation 16).\n- Prothrombin complex concentrate when viscoelastic testing shows delayed coagulation initiation and fibrinogen is normal (Grade 2C, recommendation 28).\n- Recombinant activated factor VII is not first-line therapy (Grade 1B, recommendation 32).\n- Do not delay tranexamic acid for viscoelastic testing (Grade 1B).', src: ['aq-rossaint-2023'] },
  ],
  traps: [
    'Giving tranexamic acid more than 3 h after injury: CRASH-2 showed more deaths from bleeding (RR 1.44), so the drug is an early intervention, not a late rescue.',
    'Treating PROPPR as proof that 1:1:1 saves lives. The primary endpoints were negative; what improved was death from exsanguination and the rate of haemostasis.',
    'Using plasma to correct a low fibrinogen when concentrate or cryoprecipitate is available: the guideline recommends against it (Grade 1C).',
    'Forgetting calcium. Every citrated unit lowers ionised calcium, and below 1.1 mmol/L the factors you are transfusing cannot work.',
    'Running unwarmed products into a shocked patient and then wondering why the clot will not form.',
    'Transfusing platelets in non-operative intracranial haemorrhage with a count above 100 x10^3/uL because the patient takes aspirin: the 2025 AABB guideline recommends against it.',
    'Using adult unit counts in a child: volumes are per kilogram against a blood volume of 80-90 mL/kg, and the tranexamic acid dose is 15 mg/kg capped at 1 g in the protocols that give one.',
    'Reading a poor 20 h increment as alloimmunisation: with a good 1 h increment, the problem is consumption.',
  ],
};

const qTransfusion: Question[] = [
  { id: 'transfusion-1', topic: 'transfusion', stem: 'A 29-year-old man arrives 40 min after a motorcycle crash with a systolic pressure of 78 mmHg and a positive FAST scan. Which statement about tranexamic acid is correct?', choices: ['Give 1 g over 10 min now, then 1 g over 8 h', 'Wait for thromboelastometry to show hyperfibrinolysis', 'Give 1 g only if the fibrinogen is below 1.5 g/L', 'Give 2 g as a single bolus and no infusion', 'Withhold it until intracranial injury is excluded'], answer: 0, why: 'The European guideline recommends tranexamic acid as soon as possible, en route if feasible and within 3 h, at 1 g over 10 min followed by 1 g over 8 h (Grade 1A), and explicitly recommends not waiting for viscoelastic results (Grade 1B). CRASH-3 found no excess of vascular occlusive events in head injury, so suspected intracranial injury is not a reason to withhold it.', src: ['aq-rossaint-2023', 'aq-crash2-2010', 'aq-crash3-2019'] },
  { id: 'transfusion-2', topic: 'transfusion', stem: 'A trauma patient arrives 5 h after injury, still bleeding, having received no tranexamic acid. What does the CRASH-2 timing analysis support?', choices: ['Give the full 1 g plus 1 g regimen now', 'Give a half dose to limit the risk', 'Do not give it: late treatment caused harm', 'Give it only with a documented hyperfibrinolysis', 'Give it, since the risk applies only to head injury'], answer: 2, why: 'Treatment after 3 h increased death from bleeding (4.4% versus 3.1%, RR 1.44), so the window has closed. The dose-reduction and selective-use options were never tested, and the increased risk was seen in general trauma rather than being confined to head injury.', src: ['aq-crash2-2011'] },
  { id: 'transfusion-3', topic: 'transfusion', stem: 'Which outcome was significantly better in the 1:1:1 arm of PROPPR?', choices: ['30-day all-cause mortality', 'Death from exsanguination at 24 h', '24-hour all-cause mortality', 'Acute respiratory distress syndrome', 'Transfusion-related circulatory overload'], answer: 1, why: 'Death from exsanguination, the predominant cause of death in the first 24 h, fell from 14.6% to 9.2% (P = .03) and haemostasis was achieved more often (86% versus 78%), while mortality at 24 h (12.7% versus 17.0%) and 30 days (22.4% versus 26.1%) did not differ significantly. None of the 23 prespecified complications, including respiratory and circulatory ones, differed between arms.', src: ['aq-proppr-2015'] },
  { id: 'transfusion-4', topic: 'transfusion', stem: 'A bleeding trauma patient weighing 70 kg has a Clauss fibrinogen of 1.2 g/L. What does the European guideline suggest?', choices: ['Plasma 15 mL/kg, repeated as needed', 'Fibrinogen 3-4 g, as concentrate or 15-20 cryo units', 'Cryoprecipitate only once fibrinogen is below 0.8 g/L', 'Prothrombin complex concentrate 25 IU/kg', 'Recombinant activated factor VII 90 ug/kg'], answer: 1, why: 'Fibrinogen is replaced in major bleeding when Clauss fibrinogen is 1.5 g/L or less, with an initial 3-4 g, equivalent to 15-20 single-donor cryoprecipitate units. The guideline recommends against using plasma to correct hypofibrinogenaemia when concentrate or cryoprecipitate is available, prothrombin complex concentrate addresses delayed initiation rather than fibrinogen, and recombinant factor VIIa is not first-line.', src: ['aq-rossaint-2023'] },
  { id: 'transfusion-5', topic: 'transfusion', stem: 'A 70 kg man with acquired hypofibrinogenaemia has a fibrinogen of 60 mg/dL. Using the label formula, what dose of fibrinogen concentrate raises him to 150 mg/dL?', choices: ['About 1.6 g', 'About 2.4 g', 'About 3.7 g', 'About 6.3 g', 'About 9.0 g'], answer: 2, why: 'Dose (mg/kg) = (150 - 60) / 1.7 = 52.9 mg/kg, and 52.9 x 70 kg = 3.7 g. Dividing by 1.7 is the step people miss: the figure is the mg/dL rise produced per mg/kg given, so omitting it overestimates the dose several-fold.', src: ['aq-riastap-label'] },
  { id: 'transfusion-6', topic: 'transfusion', stem: 'A woman with a body surface area of 1.8 m2 has a platelet count of 9 x10^9/L before and 34 x10^9/L one hour after an apheresis unit containing 4 x10^11 platelets. What is the corrected count increment?', choices: ['4,500', '11,250', '22,500', '45,000', '2,250'], answer: 1, why: 'The increment is 25,000/uL, and CCI = 25,000 x 1.8 / 4 = 11,250, comfortably above the 5,000 threshold used to define refractoriness. Multiplying instead of dividing by the platelet dose, or using the post-transfusion count rather than the increment, produces the other options.', src: ['aq-cohn-2020'] },
  { id: 'transfusion-7', topic: 'transfusion', stem: 'A 25 kg 8-year-old (synthetic) is in haemorrhagic shock after a fall. Which set of initial product volumes matches a published paediatric major haemorrhage protocol?', choices: ['Red cells 10 mL/kg, plasma 5 mL/kg, platelets 5 mL/kg', 'Red cells 20, plasma 20, platelets 15-20 mL/kg', 'One adult unit of each product', 'Red cells 40 mL/kg, plasma 40 mL/kg, platelets 30 mL/kg', 'Crystalloid 40 mL/kg before any product'], answer: 1, why: 'The protocol gives red cells 20 mL/kg, plasma 20 mL/kg, platelets 15-20 mL/kg and cryoprecipitate 10 mL/kg against a blood volume of 80 mL/kg at this age. Adult units ignore weight, 40 mL/kg doses are double a reasonable aliquot, and large crystalloid volumes before product dilute the remaining factors.', src: ['aq-nhs-paeds-2025'] },
  { id: 'transfusion-8', topic: 'transfusion', stem: 'After eight units of red cells and six of plasma, a patient oozes from every puncture site. Ionised calcium is 0.82 mmol/L and the core temperature is 34.6 C. What is the immediate priority?', choices: ['More plasma for the prolonged PT', 'Give calcium and warm the patient', 'Recombinant activated factor VII', 'Platelet transfusion to above 100 x10^9/L', 'Desmopressin 0.3 ug/kg'], answer: 1, why: 'Ionised calcium is recommended to be kept in the normal range of 1.1-1.3 mmol/L, with calcium chloride, and normothermia is a guideline recommendation, because transfused factors cannot work in a cold, calcium-depleted patient. Adding more plasma without correcting these two does not restore enzyme function, and recombinant factor VIIa is explicitly not first-line.', src: ['aq-rossaint-2023'] },
  { id: 'transfusion-9', topic: 'transfusion', stem: 'A 68-year-old man on aspirin has a non-operative intracerebral haemorrhage and a platelet count of 180 x10^3/uL. What do the 2025 AABB and ICTMG guidelines recommend?', choices: ['Transfuse one apheresis unit for the aspirin effect', 'Transfuse two units and give desmopressin', 'Do not transfuse platelets', 'Transfuse only if platelet function testing is abnormal', 'Transfuse to a target above 200 x10^3/uL'], answer: 2, why: 'The guidelines recommend against platelet transfusion in non-operative intracranial haemorrhage when the count is above 100 x10^3/uL, including patients taking antiplatelet agents. Transfusing an adequate count exposes the patient to transfusion risk without evidence of benefit, and platelet function testing is not used to select patients here.', src: ['aq-aabb-plt-2025'] },
  { id: 'transfusion-10', topic: 'transfusion', stem: 'A woman bleeds 1,400 mL after a vaginal delivery and continues to bleed at 25 min. She received tranexamic acid 1 g at 10 min. What does the WOMAN trial regimen support?', choices: ['A second 1 g dose if bleeding continues after 30 min', 'An infusion of 1 g over 8 h instead of a second bolus', 'No further tranexamic acid within 24 h', 'A second dose only after hysterectomy is planned', 'Doubling the first dose to 2 g up front'], answer: 0, why: 'In WOMAN a second 1 g dose was given if bleeding continued after 30 min, or stopped and restarted within 24 h of the first dose. The 8 h infusion belongs to the trauma regimen, and the trial showed a reduction in death from bleeding (RR 0.81, and 0.69 when given within 3 h of birth) without reducing hysterectomy.', src: ['aq-woman-2017'] },
];

const fcTransfusion: Flashcard[] = [
  { id: 'fc-transfusion-1', topic: 'transfusion', front: 'Commonest definition of massive transfusion', back: '10 or more red cell units in 24 h; 15 different definitions were in use across 30 trials, with rate-based ones such as 3 or more units in 1 h.' },
  { id: 'fc-transfusion-2', topic: 'transfusion', front: 'PROPPR headline results', back: '1:1:1 versus 1:1:2: 24 h mortality 12.7% vs 17.0% (NS), 30 day 22.4% vs 26.1% (NS); exsanguination death 9.2% vs 14.6% (P = .03); haemostasis 86% vs 78%.' },
  { id: 'fc-transfusion-3', topic: 'transfusion', front: 'CRASH-2 regimen and effect', back: 'Tranexamic acid 1 g over 10 min then 1 g over 8 h within 8 h of injury: all-cause death 14.5% vs 16.0% (RR 0.91), bleeding death 4.9% vs 5.7% (RR 0.85).' },
  { id: 'fc-transfusion-4', topic: 'transfusion', front: 'CRASH-2 by time to treatment', back: 'Bleeding-death RR 0.68 within 1 h, 0.79 at 1-3 h, 1.44 (harm) after 3 h.' },
  { id: 'fc-transfusion-5', topic: 'transfusion', front: 'CRASH-3 result', back: '12,737 TBI patients treated within 3 h: head-injury death 18.5% vs 19.8% (RR 0.94, NS overall); mild-to-moderate injury RR 0.78, severe RR 0.99; no excess vascular occlusive events or seizures.' },
  { id: 'fc-transfusion-6', topic: 'transfusion', front: 'WOMAN trial regimen', back: 'Tranexamic acid 1 g IV, with a second 1 g if bleeding continues after 30 min or restarts within 24 h; bleeding death RR 0.81 (0.69 if given within 3 h of birth).' },
  { id: 'fc-transfusion-7', topic: 'transfusion', front: 'European trauma guideline: plasma ratio', back: 'FFP to red cells at a ratio of at least 1:2 as needed (Grade 1C), with a high platelet-to-red-cell ratio suggested (Grade 2B).' },
  { id: 'fc-transfusion-8', topic: 'transfusion', front: 'Fibrinogen trigger and initial dose in trauma', back: 'Clauss fibrinogen 1.5 g/L or less (or a viscoelastic functional deficit): give 3-4 g, equal to 15-20 single-donor cryoprecipitate units.' },
  { id: 'fc-transfusion-9', topic: 'transfusion', front: 'Fibrinogen in one cryoprecipitate unit', back: 'At least 150 mg of fibrinogen, with an average factor VIII potency of 80 IU or more (21 CFR 606.122).' },
  { id: 'fc-transfusion-10', topic: 'transfusion', front: 'Fibrinogen concentrate dose formula', back: 'Dose (mg/kg) = [target - measured (mg/dL)] / 1.7; 70 mg/kg if the level is unknown; target 100 mg/dL until haemostasis.' },
  { id: 'fc-transfusion-11', topic: 'transfusion', front: 'Plasma dose and factor content', back: '10-15 mL/kg (15 mL/kg as the initial DIC dose); plasma contains about 70% of normal factor levels.' },
  { id: 'fc-transfusion-12', topic: 'transfusion', front: 'Platelet targets in trauma', back: 'Above 50 x10^9/L with ongoing bleeding and above 100 x10^9/L in traumatic brain injury (Grade 2C); initial dose 4-8 single units or one apheresis pack.' },
  { id: 'fc-transfusion-13', topic: 'transfusion', front: 'AABB 2025 strong recommendations', back: 'Transfuse below 10 x10^3/uL (chemotherapy or allogeneic transplant, non-bleeding), below 25 in neonates with consumptive thrombocytopenia, below 20 before lumbar puncture; no transfusion in dengue without major bleeding.' },
  { id: 'fc-transfusion-14', topic: 'transfusion', front: 'Corrected count increment', back: 'CCI = increment (/uL) x BSA (m2) / platelets transfused (x10^11), from a count 10-60 min after transfusion; refractoriness is usually CCI below 5,000 on two sequential transfusions.' },
  { id: 'fc-transfusion-15', topic: 'transfusion', front: 'Ionised calcium in massive transfusion', back: 'Keep it in the normal range of 1.1-1.3 mmol/L, using calcium chloride (Grade 1C); a 0.1 rise in pH lowers it by about 0.05 mmol/L.' },
  { id: 'fc-transfusion-16', topic: 'transfusion', front: 'Haemoglobin and blood pressure targets in trauma', back: 'Target haemoglobin 70-90 g/L, and restricted volume with a systolic pressure of 80-90 mmHg until bleeding is controlled in patients without brain injury.' },
];

const caseTransfusion: CaseFile[] = [
  {
    id: 'case-transfusion-1',
    topic: 'transfusion',
    title: 'Blunt trauma, 25 minutes from injury',
    setting: 'A 34-year-old man (synthetic, 80 kg) is brought in 25 min after a car crash. He has a rigid abdomen, a systolic pressure of 80 mmHg and a heart rate of 132. The major haemorrhage protocol is activated.',
    steps: [
      {
        prompt: 'What is given in the first 10 minutes, alongside transfer to theatre?',
        choices: [
          { text: 'Tranexamic acid 1 g over 10 min', correct: true, feedback: 'Right: as soon as possible and within 3 h (Grade 1A), without waiting for viscoelastic results.' },
          { text: 'Two litres of warmed crystalloid first', feedback: 'Restricted volume replacement is recommended; crystalloid dilutes what is left.' },
          { text: 'Thromboelastometry before any haemostatic drug', feedback: 'The guideline recommends not delaying tranexamic acid for viscoelastic testing (Grade 1B).' },
          { text: 'Recombinant activated factor VII 90 ug/kg', feedback: 'Not first-line therapy (Grade 1B).' },
        ],
      },
      {
        prompt: 'Six units of red cells have gone in with two units of plasma and no platelets. What is wrong with this picture?',
        data: [
          { label: 'Red cells', value: '6 units' },
          { label: 'Plasma', value: '2 units' },
          { label: 'Platelets', value: '0' },
          { label: 'Plasma:RBC ratio', value: '0.33:1', flag: 'low' },
        ],
        choices: [
          { text: 'Nothing: red cells first is correct in the first hour', feedback: 'The guideline sets a minimum plasma to red cell ratio of 1:2 when plasma is the chosen strategy.' },
          { text: 'Plasma:RBC is below 1:2 and no platelets', correct: true, feedback: 'Right: at least 1:2 (Grade 1C), with a high platelet-to-red-cell ratio suggested (Grade 2B).' },
          { text: 'Too much plasma has been given for six units of red cells', feedback: 'Two units of plasma to six of red cells is a third of the minimum ratio.' },
        ],
      },
      {
        prompt: 'The first laboratory results arrive from theatre. What is given next?',
        data: [
          { label: 'Clauss fibrinogen', value: '1.1 g/L (110 mg/dL)', flag: 'low' },
          { label: 'Platelets', value: '84 x10^9/L', flag: 'low' },
          { label: 'Haemoglobin', value: '78 g/L', flag: 'low' },
          { label: 'Ionised calcium', value: '0.95 mmol/L', flag: 'low' },
        ],
        choices: [
          { text: 'Fibrinogen 3-4 g, platelets, and calcium', correct: true, feedback: 'Right: fibrinogen at or below 1.5 g/L is replaced with 3-4 g, platelets are kept above 50 x10^9/L with ongoing bleeding, and ionised calcium belongs in 1.1-1.3 mmol/L.' },
          { text: 'Four more units of plasma to raise the fibrinogen', feedback: 'Plasma is specifically to be avoided for hypofibrinogenaemia when concentrate or cryoprecipitate is available.' },
          { text: 'Red cells alone to a haemoglobin above 100 g/L', feedback: 'The target haemoglobin is 70-90 g/L.' },
          { text: 'Prothrombin complex concentrate 25 IU/kg', feedback: 'That is for delayed initiation on viscoelastic testing with a normal fibrinogen.' },
        ],
      },
      {
        prompt: 'He also has a depressed skull fracture with contusions on CT. How does that change the platelet target?',
        choices: [
          { text: 'It does not: 50 x10^9/L applies to every bleeding patient', feedback: 'Traumatic brain injury has its own, higher target.' },
          { text: 'Keep platelets above 100 x10^9/L', correct: true, feedback: 'Right: above 100 x10^9/L in traumatic brain injury (Grade 2C).' },
          { text: 'Keep platelets above 150 x10^9/L', feedback: 'No guideline sets that target.' },
        ],
      },
      {
        prompt: 'Bleeding is controlled at 2 h. What does the evidence say about the ratio he received?',
        choices: [
          { text: '1:1:1 significantly lowers 30-day mortality', feedback: 'PROPPR\'s 30-day mortality difference (22.4% vs 26.1%) was not significant.' },
          { text: '1:1:1 cut exsanguination deaths', correct: true, feedback: 'Right: 9.2% versus 14.6% (P = .03), with haemostasis in 86% versus 78%.' },
          { text: '1:1:1 increased complications, so 1:1:2 is safer', feedback: 'None of the 23 prespecified complications differed between the arms.' },
        ],
      },
    ],
    takeaway: 'Tranexamic acid within the first hour, a plasma ratio of at least 1:2 with platelets alongside, fibrinogen replaced at 1.5 g/L or below, and calcium and temperature defended throughout.',
    src: ['aq-rossaint-2023', 'aq-proppr-2015', 'aq-crash2-2010', 'aq-crash3-2019'],
  },
  {
    id: 'case-transfusion-2',
    topic: 'transfusion',
    title: 'Postpartum haemorrhage with a falling fibrinogen',
    setting: 'A 31-year-old woman (synthetic, 72 kg) has an estimated 1,200 mL blood loss 20 min after a vaginal delivery, with continuing atonic bleeding despite uterotonics.',
    steps: [
      {
        prompt: 'What haemostatic drug is given, and when?',
        choices: [
          { text: 'Tranexamic acid 1 g intravenously now', correct: true, feedback: 'Right: WOMAN showed the greatest reduction in bleeding deaths when given within 3 h of birth.' },
          { text: 'Tranexamic acid only once fibrinogen is below 2 g/L', feedback: 'The trial gave it on clinical diagnosis of postpartum haemorrhage, not on a laboratory value.' },
          { text: 'Recombinant activated factor VII', feedback: 'Not a first-line agent.' },
          { text: 'Desmopressin 0.3 ug/kg', feedback: 'No role in atonic postpartum haemorrhage.' },
        ],
      },
      {
        prompt: 'Bleeding continues at 35 min after the first dose. What next?',
        choices: [
          { text: 'A second 1 g dose of tranexamic acid', correct: true, feedback: 'Right: a second dose if bleeding continues after 30 min or restarts within 24 h.' },
          { text: 'An 8 h infusion of 1 g', feedback: 'That is the trauma regimen, not the WOMAN regimen.' },
          { text: 'No further tranexamic acid within 24 h', feedback: 'The trial protocol allowed exactly this second dose.' },
        ],
      },
      {
        prompt: 'Point-of-care testing and the laboratory return together. How do you read them?',
        data: [
          { label: 'FIBTEM A5', value: '9 mm', flag: 'low' },
          { label: 'Clauss fibrinogen', value: '1.6 g/L (160 mg/dL)', flag: 'low' },
          { label: 'Platelets', value: '118 x10^9/L' },
          { label: 'Haemoglobin', value: '82 g/L', flag: 'low' },
        ],
        choices: [
          { text: 'A FIBTEM A5 below 12 mm indicates fibrinogen replacement', correct: true, feedback: 'Right: A5 below 12 mm corresponds to a Clauss fibrinogen of about 2 g/L or less, the published trigger in postpartum haemorrhage.' },
          { text: 'Fibrinogen of 1.6 g/L is normal for the postpartum period', feedback: 'Fibrinogen is high in late pregnancy, so 1.6 g/L is a substantial fall.' },
          { text: 'Platelets of 118 x10^9/L need transfusion first', feedback: 'That count does not meet any transfusion threshold here.' },
        ],
      },
      {
        prompt: 'Her measured fibrinogen is 160 mg/dL and the target is 200 mg/dL. Using the label formula, what dose of fibrinogen concentrate does she need?',
        data: [{ label: 'Weight', value: '72 kg' }, { label: 'Fibrinogen', value: '160 mg/dL', flag: 'low' }],
        choices: [
          { text: 'About 1.7 g', correct: true, feedback: 'Right: (200 - 160) / 1.7 = 23.5 mg/kg; 23.5 x 72 = 1.7 g.' },
          { text: 'About 2.9 g', feedback: 'That omits the division by 1.7.' },
          { text: 'About 5.0 g', feedback: 'Far above the calculated dose for a 40 mg/dL rise.' },
          { text: 'About 0.6 g', feedback: 'Too low: recheck the arithmetic.' },
        ],
      },
      {
        prompt: 'She has now had four units of red cells and the fibrinogen concentrate. What must be checked before she leaves theatre?',
        choices: [
          { text: 'A repeat bleeding time', feedback: 'The bleeding time is obsolete and was never a transfusion monitor.' },
          { text: 'Ionised calcium and temperature', correct: true, feedback: 'Right: keep ionised calcium at 1.1-1.3 mmol/L and the patient normothermic.' },
          { text: 'A platelet function analyser closure time', feedback: 'It does not guide component therapy in this setting.' },
        ],
      },
    ],
    takeaway: 'In postpartum haemorrhage, tranexamic acid goes in early with a second dose if bleeding continues after 30 min; fibrinogen is the component that falls first, with a FIBTEM A5 under 12 mm or a Clauss fibrinogen of 2 g/L or less as the trigger.',
    src: ['aq-woman-2017', 'aq-delloyd-2024', 'aq-riastap-label', 'aq-rossaint-2023'],
  },
];

export const DOMAIN: Domain = {
  sources,
  topics: [dic, liverVitk, transfusion],
  questions: [...qDic, ...qLiver, ...qTransfusion],
  flashcards: [...fcDic, ...fcLiver, ...fcTransfusion],
  cases: [...caseDic, ...caseLiver, ...caseTransfusion],
  notConfirmed: [
    'The ISTH 2025 DIC definition and the 2025 score revision were read as PubMed abstracts; the point table used here comes from a 2026 review that reproduces it, not from the ISTH text itself.',
    'The 2001 Taylor score has no PubMed abstract; its item points were read in a 2022 Blood review that reproduces the original table.',
    'The 2019 ISTH SSC communication that introduced the SIC score has no abstract on PubMed; the score items come from a 2026 review table and the epidemiology from a 2023 abstract by the same group.',
    'The Erez pregnancy-adjusted obstetric DIC score was read in abstract only: the fibrinogen and PT-difference cut-offs and the >=26 threshold are confirmed, but the full point table was not transcribed, so this app does not compute that score.',
    'The statement that FVIII is usually normal or high in DIC, and the figure of 2 of 117 patients with a low FVIII, were read in a teaching source quoting Levi and Scully (Blood 2018); that full text was not opened.',
    'The 2021 AGA guideline (O\'Shea) was read as a guideline summary, because the journal full text could not be opened and PubMed carries no abstract. The AASLD 2020 guidance (Northup) was read in an ACP summary for the same reason.',
    'The oral phytonadione onset of 6-10 h comes from label text reproduced on a drug information site rather than from DailyMed.',
    'RiaSTAP dosing (the /1.7 formula, 70 mg/kg when the level is unknown, target 100 mg/dL) comes from label text on a drug information site; the FDA PDF could not be opened. Fibryga\'s acquired-deficiency dosing comes from a payer clinical update summarising the 2024 approval, not from the final prescribing information.',
    'The 2025 AABB and ICTMG platelet guideline was read in abstract only, so thresholds it may contain for neuraxial anaesthesia and neurosurgery are not reproduced here.',
    'The corrected count increment formula and the CCI <5,000 refractoriness threshold come from a 2020 ASH Education review in which the formula appears in a figure image; the worked example was checked against a secondary source.',
    'Paediatric major haemorrhage volumes and the paediatric tranexamic acid dose come from one local (NHS Lanarkshire 2025) protocol, which has internal inconsistencies over the cryoprecipitate volume; paediatric practice varies between networks.',
    'The FIBTEM A5 under 12 mm trigger in postpartum haemorrhage was read in abstract only.',
    'In the DIC comparison tool, the pattern entries for TTP, HELLP, dilutional coagulopathy and heparin effect follow standard teaching rather than a quoted guideline table, apart from the ADAMTS13 cut-off, which is from the ISTH 2020 TTP guideline.',
    'The rebalanced-hemostasis balance, the vitamin K factor curves and the massive transfusion calcium and temperature models are teaching simulations built on the cited half-lives and normal ranges; they illustrate direction and order of magnitude, not measured patient data.',
  ],
};
