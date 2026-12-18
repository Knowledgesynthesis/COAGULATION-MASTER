import type { CaseFile, Domain, Flashcard, Question, Source, Topic } from '../types';

/* Lab domain: screening tests, preanalytic variables and QC, mixing studies / LA / inhibitors.
   Every value is traced in /mnt/project-files/coagulation-work/verified-lab.md. */

const sources: Source[] = [
  { id: 'lb-isth-la-2020', label: 'Devreese et al. ISTH SSC guidance: update of the guidelines for lupus anticoagulant detection and interpretation. J Thromb Haemost 2020;18:2828-39', year: 2020, url: 'https://doi.org/10.1111/jth.15047', note: 'abstract read; details from secondary summaries (Devreese 2021 review; RPTH 2022 table)' },
  { id: 'lb-devreese-2021', label: 'Devreese, Zuily, Meroni. Role of antiphospholipid antibodies in the diagnosis of antiphospholipid syndrome. J Transl Autoimmun 2021;4:100134', year: 2021, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8592860/' },
  { id: 'lb-la-anticoag-2022', label: 'Guideline recommendations on lupus anticoagulant testing during anticoagulant therapy (Table 2). Res Pract Thromb Haemost 2022;6:e12676', year: 2022, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8922544/', note: 'table read only' },
  { id: 'lb-isth-apl-2025', label: 'Devreese et al. ISTH SSC guidance: update on laboratory detection and interpretation of antiphospholipid antibodies. J Thromb Haemost 2025;23:731-44', year: 2025, url: 'https://doi.org/10.1016/j.jtha.2024.10.022', note: 'abstract only' },
  { id: 'lb-kumano-2019', label: 'Kumano, Moore. Ruling out lupus anticoagulants with mixing test-specific cutoff assessment and the index of circulating anticoagulant. Res Pract Thromb Haemost 2019;3:695-703', year: 2019, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6781930/' },
  { id: 'lb-rosner-1987', label: 'Rosner et al. Detection and quantitative evaluation of lupus circulating anticoagulant activity. Thromb Haemost 1987;57:144-7', year: 1987, url: 'https://pubmed.ncbi.nlm.nih.gov/3110995/', note: 'abstract only' },
  { id: 'lb-icsh-mix-2024', label: 'Adcock et al. ICSH recommendations for the performance and interpretation of APTT and PT mixing tests. Int J Lab Hematol 2024;46:777-88', year: 2024, url: 'https://doi.org/10.1111/ijlh.14344', note: 'abstract read; cut-offs from a secondary summary (Farhan 2026)' },
  { id: 'lb-farhan-2026', label: 'Farhan, Rizvi, Moiz. Interpretation of PT and aPTT mixing studies using predefined algorithms. Clin Appl Thromb Hemost 2026;32', year: 2026, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13305791/' },
  { id: 'lb-kamali-2025', label: 'Kamali et al. Evaluation of ICSH recommendations on APTT mixing tests using an automated haemostasis analyser. Int J Lab Hematol 2025;47:1178-85', year: 2025, url: 'https://doi.org/10.1111/ijlh.14537', note: 'abstract only' },
  { id: 'lb-clsi-h21', label: 'CLSI H21 Ed6: Collection, transport, and processing of blood specimens for testing plasma-based coagulation assays (2024)', year: 2024, url: 'https://clsi.org/shop/standards/h21/', note: 'publisher summary only; full text not opened' },
  { id: 'lb-clsi-pre02', label: 'CLSI PRE02 Ed8: Collection of diagnostic venous blood specimens (replaces GP41, 2025)', year: 2025, url: 'https://clsi.org/shop/standards/pre02/', note: 'publisher summary only' },
  { id: 'lb-clsi-order', label: 'CLSI: Order of blood draw tubes and additives (GP41 summary, 2019)', year: 2019, url: 'https://clsi.org/about/blog/order-of-blood-draw-tubes-and-additives/' },
  { id: 'lb-magnette-2016', label: 'Magnette et al. Pre-analytical issues in the haemostasis laboratory: guidance for the clinical laboratories. Thromb J 2016;14:49', year: 2016, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5154122/' },
  { id: 'lb-labcorp', label: 'Labcorp: Blood specimens, coagulation (specimen requirements citing CLSI H21)', year: 2026, url: 'https://www.labcorp.com/test-menu/resources/blood-specimens-coagulation', note: 'laboratory web page, read December 2026' },
  { id: 'lb-icsh-collect-2021', label: 'Kitchen et al. ICSH recommendations for collection of blood samples for coagulation testing. Int J Lab Hematol 2021;43:571-80', year: 2021, url: 'https://doi.org/10.1111/ijlh.13584', note: 'abstract only' },
  { id: 'lb-icsh-process-2021', label: 'Kitchen et al. ICSH recommendations for processing of blood samples for coagulation testing. Int J Lab Hematol 2021;43:1272-83', year: 2021, url: 'https://doi.org/10.1111/ijlh.13702', note: 'abstract only' },
  { id: 'lb-who-inr-2013', label: 'WHO Expert Committee: Guidelines for thromboplastins and plasma used to control oral anticoagulant therapy with vitamin K antagonists. TRS 979, Annex 6 (2013)', year: 2013, url: 'https://cdn.who.int/media/docs/default-source/biologicals/blood-products/document-migration/trs_979_annex_6.pdf' },
  { id: 'lb-tripodi-2007', label: 'Tripodi et al. The INR calibrated for cirrhosis (INR-liver) normalizes prothrombin time results for MELD calculation. Hepatology 2007;46:520-7', year: 2007, url: 'https://pubmed.ncbi.nlm.nih.gov/17659574/', note: 'abstract only' },
  { id: 'lb-adjust-pe', label: 'Righini et al. Age-adjusted D-dimer cutoff levels to rule out pulmonary embolism: the ADJUST-PE study. JAMA 2014;311:1117-24', year: 2014, url: 'https://pubmed.ncbi.nlm.nih.gov/24643601/', note: 'abstract only' },
  { id: 'lb-favaloro-ddimer-2020', label: 'Favaloro, Thachil. Reporting of D-dimer data in COVID-19: some confusion and potential for misinformation. Clin Chem Lab Med 2020;58:1191-9', year: 2020, url: 'https://pubmed.ncbi.nlm.nih.gov/32432563/', note: 'abstract only' },
  { id: 'lb-downey-1998', label: 'Downey, Kazmi, Toh. Early identification and prognostic implications in DIC through transmittance waveform analysis. Thromb Haemost 1998;80:65-9', year: 1998, url: 'https://pubmed.ncbi.nlm.nih.gov/9684787/', note: 'abstract only' },
  { id: 'lb-toh-2002', label: 'Toh et al. Biphasic transmittance waveform in the APTT is due to a Ca-dependent complex of CRP with VLDL and is a marker of impending DIC. Blood 2002;100:2522-9', year: 2002, url: 'https://doi.org/10.1182/blood.V100.7.2522', note: 'abstract only' },
  { id: 'lb-kasper-1975', label: 'Kasper et al. A more uniform measurement of factor VIII inhibitors (the Bethesda assay). Thromb Diath Haemorrh 1975;34:869-72', year: 1975, url: 'https://pubmed.ncbi.nlm.nih.gov/1209552/', note: 'no abstract; method as described in Miller 2017' },
  { id: 'lb-verbruggen-1995', label: 'Verbruggen et al. The Nijmegen modification of the Bethesda assay for factor VIII:C inhibitors. Thromb Haemost 1995;73:247-51', year: 1995, url: 'https://pubmed.ncbi.nlm.nih.gov/7792738/', note: 'abstract only' },
  { id: 'lb-miller-2017', label: 'Miller et al. Limit of detection and threshold for positivity of the CDC assay for factor VIII inhibitors. J Thromb Haemost 2017;15:1971-6', year: 2017, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5716470/' },
  { id: 'lb-wfh-inhib', label: 'WFH Guidelines for the Management of Hemophilia, 3rd edition. Chapter 8: Inhibitors to clotting factor', year: 2020, url: 'https://guidelines.wfh.org/wp-content/uploads/2026/08/Chapter-Inhibitors-to-Clotting-Factor.pdf' },
  { id: 'lb-westgard-multirule', label: 'Westgard: Westgard rules and multirules (westgard.com)', year: 2026, url: 'https://www.westgard.com/mltirule.htm', note: 'web page, read December 2026' },
  { id: 'lb-westgard-faq', label: 'Westgard: FAQs about multirule QC (westgard.com)', year: 2026, url: 'https://westgard.com/questions/quest4.html', note: 'web page, read December 2026' },
  { id: 'lb-winter-2017', label: 'Winter, Flax, Harris. Coagulation testing in the core laboratory. Lab Med 2017;48:295-313', year: 2017, url: 'https://pubmed.ncbi.nlm.nih.gov/29126301/', note: 'abstract only' },
  { id: 'lb-bcsh-fib-2003', label: 'Mackie et al. BCSH guidelines on fibrinogen assays. Br J Haematol 2003;121:396-404', year: 2003, url: 'https://eprints.gla.ac.uk/637/1/Br_Journ_Haem_121%283%29396-404pdf.pdf', note: 'author repository copy' },
  { id: 'lb-breteau-2026', label: 'Breteau et al. Validation of a batroxobin-based fibrinogen assay in whole blood. Thromb Res 2026;262:109715', year: 2026, url: 'https://pubmed.ncbi.nlm.nih.gov/42161094/', note: 'abstract only' },
  { id: 'lb-volod-2022', label: 'Volod et al. Interlaboratory performance in measurement of dabigatran and rivaroxaban (CAP surveys). Arch Pathol Lab Med 2022;146:145-53', year: 2022, url: 'https://pubmed.ncbi.nlm.nih.gov/34133726/', note: 'abstract only' },
  { id: 'lb-siriez-2021', label: 'Siriez et al. Impact of direct oral anticoagulants on thrombophilia diagnostic tests. Int J Lab Hematol 2021;43:7-20', year: 2021, url: 'https://pubmed.ncbi.nlm.nih.gov/32946681/', note: 'abstract only' },
  { id: 'lb-li-2016', label: 'Li et al. A direct aPTT ratio identifies bleeding-related factor deficiency or lupus anticoagulant after isolated aPTT prolongation in paediatric pre-operative screening. Eur J Haematol 2016;96:578-85', year: 2016, url: 'https://pubmed.ncbi.nlm.nih.gov/26179977/', note: 'abstract only' },
  { id: 'lb-song-2021', label: 'Song et al. Usefulness of routine coagulation tests in healthy children undergoing elective minor surgery. Clin Lab 2021;67', year: 2021, url: 'https://pubmed.ncbi.nlm.nih.gov/34910442/', note: 'abstract only' },
  { id: 'lb-martini-2024', label: 'Martini et al. Prolonged aPTT in pediatric patients before surgery: lupus anticoagulant does not always threaten children. J Clin Med 2024;13:1510', year: 2024, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10934886/', note: 'abstract only' },
  { id: 'lb-lahps-2008', label: 'Chung, Park. Lupus anticoagulant-hypoprothrombinemia in a healthy adult. Korean J Intern Med 2008;23:149-51', year: 2008, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2686966/', note: 'abstract only' },
];

/* ═══════════════════════════ Topic 1: screening */

const screening: Topic = {
  id: 'screening',
  name: 'PT/INR, aPTT, TT, fibrinogen, D-dimer',
  short: 'Screens',
  pillar: 'lab',
  hue: 205,
  icon: 'FlaskConical',
  oneLiner: 'Each screen starts clotting a different way: read which ones are long, then the reagent, then the patient.',
  bigIdeas: [
    'The PT starts with tissue factor (FVII, X, V, II, fibrinogen); the aPTT starts with a contact activator (XII, XI, IX, VIII, then the common pathway); the TT adds thrombin and tests only fibrinogen-to-fibrin.',
    'Clotting times are reagent- and analyser-specific: reference ranges, heparin response and factor sensitivity belong to the local system.',
    'The INR standardises the PT only for vitamin K antagonists; it is not a liver or DOAC scale.',
    'Fibrinogen is measured by Clauss (functional); PT-derived fibrinogen overestimates in exactly the patients who matter.',
    'D-dimer comes in two unit systems (FEU about twice DDU), and an age-adjusted cut-off (age x 10 ug/L FEU from 50 y) safely rules out PE in more older adults.',
    'A normal screen does not exclude VWD, platelet dysfunction, FXIII deficiency or a DOAC; a long aPTT without bleeding is usually LA or a contact factor.',
  ],
  tools: ['pattern-interpreter', 'inr-calc', 'clot-waveform', 'ddimer-units'],
  facts: [
    { title: 'Prothrombin time (PT): definition', body: 'Citrated platelet-poor plasma is recalcified with thromboplastin (tissue factor plus phospholipid) and timed to a fibrin clot, typically about 10-14 s. Sensitive to FVII, FX, FV, FII and fibrinogen (extrinsic and common pathways).', src: ['lb-winter-2017'] },
    { title: 'Activated partial thromboplastin time (aPTT): definition', body: 'Plasma is preincubated with phospholipid ("partial thromboplastin", no tissue factor) and a contact activator (silica, kaolin or ellagic acid), then recalcified. Sensitive to FXII, prekallikrein, HMWK, FXI, FIX, FVIII and the common pathway. Used to screen intrinsic factors and to monitor unfractionated heparin, although anti-Xa is now the preferred UFH measure.', src: ['lb-winter-2017'] },
    { title: 'Thrombin time (TT) and reptilase time', body: '- TT: a fixed amount of thrombin is added to plasma; it tests only fibrinogen conversion. Long with low or abnormal fibrinogen, heparin, direct thrombin inhibitors and high FDPs.\n- Reptilase (batroxobin) time: a snake-venom enzyme clots fibrinogen but is insensitive to heparins and direct thrombin inhibitors.\n- Long TT with normal reptilase time: heparin or dabigatran. Both long: a fibrinogen problem.', src: ['lb-bcsh-fib-2003', 'lb-breteau-2026'] },
    { title: 'Fibrinogen: Clauss vs PT-derived', body: 'Clauss: dilute plasma is clotted with a high concentration of thrombin and the time is read off a calibration curve (g/L). PT-derived fibrinogen reads higher than Clauss in DIC, liver disease, renal disease and dysfibrinogenemia and is not recommended for general use. Typical adult range about 1.5-4.0 g/L (150-400 mg/dL); each laboratory sets its own on at least 40 healthy subjects.', src: ['lb-winter-2017', 'lb-bcsh-fib-2003'] },
    { title: 'Dysfibrinogenemia: functional vs antigen', body: 'Run both a functional (Clauss) and an immunological fibrinogen assay. In dysfibrinogenemia the antigen is disproportionately higher than the Clauss activity; TT and reptilase time are usually long.', src: ['lb-bcsh-fib-2003'] },
    { title: 'D-dimer: definition and units', body: 'D-dimer is a degradation product of cross-linked (FXIIIa-stabilised) fibrin. Assays report in fibrinogen equivalent units (FEU) or D-dimer units (DDU); FEU is about 2 x DDU, and most published COVID-19 studies did not state which. Mass units: 500 ug/L = 500 ng/mL = 0.5 mg/L = 0.5 ug/mL.', src: ['lb-favaloro-ddimer-2020'] },
    { title: 'Age-adjusted D-dimer cut-off (ADJUST-PE)', body: 'In patients 50 years or older with non-high (or unlikely) clinical probability of PE, use age x 10 ug/L instead of 500 ug/L. The 3-month VTE failure rate between 500 ug/L and the age-adjusted cut-off was 1/331 (0.3%). At 75 years or older, PE was excluded by D-dimer in 29.7% instead of 6.4%.', src: ['lb-adjust-pe'] },
    { title: 'INR: definition and formula', body: 'INR = (patient PT / MNPT)^ISI.\n- MNPT: geometric mean PT of at least 20 fresh samples from healthy adults of both sexes, measured on the local system.\n- ISI: responsiveness of the thromboplastin-analyser system against the WHO international reference preparation, calibrated with plasmas from patients on VKA. Manual ISI 0.9-1.7 is acceptable; lower is better.', src: ['lb-who-inr-2013'] },
    { title: 'The INR is validated only for vitamin K antagonists', body: 'The ISI is calibrated on stable VKA patients and is accurate only in the INR range the calibration covers, about 1.5-4.5. In cirrhosis, INRs from different thromboplastins disagree; a liver-specific ISI (ISI-liver) removes the disagreement. The INR is not a valid scale for DOAC effect.', src: ['lb-who-inr-2013', 'lb-tripodi-2007', 'lb-volod-2022'] },
    { title: 'Reagent dependence', body: 'aPTT reagents differ in sensitivity to factor deficiencies, heparin and lupus anticoagulant (phospholipid content and activator). A mild FVIII or FIX deficiency, a weak LA or a therapeutic heparin level can give a normal aPTT with one reagent and a long one with another. Reference ranges are local; quote yours with every result.', src: ['lb-kumano-2019', 'lb-li-2016'] },
    { title: 'DOACs and the screens', body: '- PT is more responsive to rivaroxaban, aPTT to dabigatran; both vary with reagent and dose.\n- A normal PT or aPTT does not exclude a DOAC.\n- A normal TT excludes dabigatran; an undiluted TT is too sensitive to measure it.\n- Quantify with drug-calibrated anti-Xa or diluted TT/ecarin assays.', src: ['lb-volod-2022', 'lb-winter-2017'] },
    { title: 'Pattern table', body: '- PT long only: FVII deficiency, early vitamin K deficiency or VKA, early liver disease, rivaroxaban.\n- aPTT long only, bleeding: FVIII, FIX or FXI deficiency, VWD, acquired FVIII inhibitor.\n- aPTT long only, no bleeding: LA, FXII/prekallikrein/HMWK deficiency, heparin.\n- PT and aPTT long, TT normal: vitamin K deficiency or VKA, liver disease, FX/FV/FII deficiency, high DOAC level.\n- TT long: heparin, DTI, low or abnormal fibrinogen, DIC.\n- All normal with bleeding: VWD, platelet function disorder, FXIII deficiency, mild factor deficiency.', src: ['lb-winter-2017', 'lb-bcsh-fib-2003'] },
    { title: 'Clot waveform analysis', body: 'Photo-optical analysers record light transmittance during the PT or aPTT. A normal curve is a flat baseline, a sigmoid fall as fibrin forms, then a plateau. The biphasic aPTT waveform (an early fall before clotting) had 97.6% sensitivity and 98% specificity for DIC in a prospective study of 747 patients.', src: ['lb-downey-1998'] },
    { title: 'Biphasic waveform: mechanism and timing', body: 'On recalcification, C-reactive protein binds very-low-density lipoprotein in a calcium-dependent complex that precipitates and makes the plasma turbid. In 1187 ICU admissions the biphasic waveform preceded the diagnosis of DIC by 18 h on average in 56% of DIC patients and predicted DIC better than D-dimer.', src: ['lb-toh-2002'] },
    { title: 'Heparin and fibrinogen assays', body: 'The TT is very sensitive to heparin, so a long TT with a normal reptilase time in a line-drawn sample means heparin contamination until proven otherwise. Clauss methods with a mechanical endpoint are also affected by therapeutic heparin; avoid samples taken within 4 h of therapeutic UFH where possible.', src: ['lb-bcsh-fib-2003', 'lb-breteau-2026'] },
    { title: 'Children: when to screen', body: 'In healthy children before minor surgery, 96% of abnormal screens were a long aPTT, and persistent abnormalities were mostly mild factor deficiencies (25-38%) or LA. Screen selectively, when the bleeding or family history is positive. Pediatric reference ranges are age-dependent and laboratory-specific.', src: ['lb-song-2021', 'lb-martini-2024'] },
  ],
  traps: [
    'Using the INR to judge bleeding risk in cirrhosis or DOAC effect: the ISI is calibrated only on VKA plasmas.',
    'Reading a normal PT or aPTT as "no DOAC on board": only a normal TT excludes dabigatran, and the routine screen cannot exclude apixaban.',
    'Comparing D-dimer values without checking FEU vs DDU (a 2-fold difference) and the mass unit (ug/L vs mg/L, 1000-fold).',
    'Applying the age-adjusted D-dimer cut-off to a high-probability (PE likely) patient: it was validated only with non-high clinical probability.',
    'Treating a long aPTT in a non-bleeding child as hemophilia: LA and FXII deficiency are far more common and do not bleed.',
    'Trusting a PT-derived fibrinogen in DIC or liver disease: it overestimates; use Clauss.',
    'Calling a long TT "low fibrinogen" in a line-drawn sample without a reptilase time.',
  ],
};

const qScreening: Question[] = [
  { id: 'screening-1', topic: 'screening', stem: 'A 78-year-old woman presents with pleuritic chest pain. The two-level Wells score is "PE unlikely". D-dimer is 650 ug/L FEU (assay cut-off 500 ug/L FEU). What is the best next step?', choices: ['CT pulmonary angiography, because the D-dimer exceeds 500 ug/L', 'No imaging for PE; her age-adjusted cut-off is 780 ug/L', 'Repeat the D-dimer in DDU to see whether it falls below 500', 'Start therapeutic anticoagulation while awaiting imaging', 'Compression ultrasound of both legs before any decision'], answer: 1, why: 'ADJUST-PE validated an age x 10 ug/L cut-off for patients 50 years or older with non-high clinical probability; at 78 years the cut-off is 780 ug/L, and the 3-month failure rate below it was 0.3%. Imaging because the value exceeds 500 ignores the validated age adjustment, and re-expressing the result in DDU changes only the unit, not the clinical meaning (DDU is about half of FEU, so the cut-off would halve too).', src: ['lb-adjust-pe', 'lb-favaloro-ddimer-2020'] },
  { id: 'screening-2', topic: 'screening', stem: 'A 55-year-old man with alcohol-related cirrhosis has an INR of 2.1 before a large-volume paracentesis. A resident asks why the INR should not be read like a warfarin INR. Which statement is correct?', choices: ['Cirrhosis shortens the MNPT, so every INR is falsely high', 'The INR is accurate in liver disease only above 4.5', 'The thromboplastin ISI is unaffected by the plasma tested', 'The ISI is calibrated with plasmas from patients on vitamin K antagonists', 'The INR measures fibrinogen, which is low in cirrhosis'], answer: 3, why: 'WHO calibration assigns the ISI by testing plasmas from stable VKA patients, so the INR is standardised only for VKA therapy; in cirrhosis, INRs from different thromboplastins differ significantly, which a liver-specific ISI corrects. The MNPT comes from healthy donors and is not changed by the patient, and the ISI is not universal: it depends on which plasmas are used to calibrate it.', src: ['lb-who-inr-2013', 'lb-tripodi-2007'] },
  { id: 'screening-3', topic: 'screening', stem: 'A 74-year-old man is brought in after a fall with a subdural hematoma. His family says he takes "a blood thinner" but cannot name it. PT 12.8 s (normal), aPTT 35 s (normal), thrombin time 15 s (normal). Which conclusion is supported?', choices: ['A clinically relevant dabigatran level is excluded', 'No direct oral anticoagulant is present', 'Apixaban is excluded because the PT is normal', 'Rivaroxaban is excluded because the aPTT is normal', 'Warfarin is present at a therapeutic level'], answer: 0, why: 'The thrombin time is so sensitive to dabigatran that a normal TT excludes it. A normal PT or aPTT does not exclude any DOAC, and apixaban in particular often leaves both screens normal; a drug-calibrated anti-Xa level answers the question for the FXa inhibitors.', src: ['lb-volod-2022', 'lb-winter-2017'] },
  { id: 'screening-4', topic: 'screening', stem: 'A sample drawn from a central venous catheter on a surgical ward shows PT 13 s (normal), aPTT 112 s, thrombin time >120 s and reptilase time 18 s (normal). The patient is not prescribed heparin and is not bleeding. What is the best next step?', choices: ['Give cryoprecipitate for presumed hypofibrinogenemia', 'Order FVIII, FIX and FXI assays on the same sample', 'Redraw by clean venipuncture and repeat the tests', 'Start an LA panel with dRVVT on the same sample', 'Report acquired hemophilia and call hematology'], answer: 2, why: 'A long TT with a normal reptilase time means a thrombin inhibitor such as heparin, because batroxobin is insensitive to heparins; catheters are commonly locked or flushed with heparin. A clean venipuncture sample settles it. Fibrinogen is not the problem (the reptilase time is normal), and factor or LA tests on a heparin-contaminated sample would give falsely abnormal results.', src: ['lb-breteau-2026', 'lb-labcorp'] },
  { id: 'screening-5', topic: 'screening', stem: 'An outside laboratory reports a D-dimer of 0.8 mg/L DDU. Your local assay and decision cut-off are 500 ug/L FEU. How does this result compare with your cut-off?', choices: ['It is below the cut-off: 0.8 mg/L is less than 500', 'It equals the cut-off once converted', 'It cannot be compared, because DDU and FEU are unrelated', 'It is below the cut-off: 800 ug/L DDU is about 400 ug/L FEU', 'It is above the cut-off: about 1600 ug/L FEU'], answer: 4, why: '0.8 mg/L = 800 ug/L, and FEU is about twice DDU, so the value is about 1600 ug/L FEU, well above 500. Reading 0.8 against 500 ignores the 1000-fold mass unit, and halving the value reverses the FEU-DDU direction. The units are related (about 2-fold), though assays are not fully interchangeable, so use your own assay to decide when possible.', src: ['lb-favaloro-ddimer-2020'] },
  { id: 'screening-6', topic: 'screening', stem: 'A septic ICU patient has a platelet count of 140 x 10^9/L and a normal fibrinogen. The analyser flags a biphasic aPTT transmittance waveform. What causes the early fall in transmittance?', choices: ['A calcium-dependent CRP-VLDL complex precipitating on recalcification', 'Lipemia from parenteral nutrition scattering light', 'Free hemoglobin absorbing at the reading wavelength', 'Fibrin monomers polymerising before thrombin forms', 'Platelet microparticles left after poor centrifugation'], answer: 0, why: 'Toh and colleagues showed that the biphasic waveform comes from a precipitate of C-reactive protein with VLDL that forms when calcium is added; it preceded DIC by 18 h on average in 56% of DIC patients. Lipemia and hemolysis alter the baseline, not a pre-clot fall, and fibrin cannot form before thrombin is generated.', src: ['lb-toh-2002', 'lb-downey-1998'] },
  { id: 'screening-7', topic: 'screening', stem: 'A woman with placental abruption is bleeding. PT-derived fibrinogen is 2.4 g/L; a Clauss fibrinogen on the same sample is 0.8 g/L (80 mg/dL). Which statement is correct?', choices: ['The two results average to the true value of about 1.6 g/L', 'Trust the PT-derived value, because the PT is also prolonged', 'Act on the Clauss value; PT-derived fibrinogen overestimates in DIC', 'Both are invalid; only fibrinogen antigen is reliable in DIC', 'The gap proves dysfibrinogenemia and needs gene sequencing'], answer: 2, why: 'The BCSH guideline found that PT-derived fibrinogen reads higher than Clauss in DIC, liver disease, renal disease and dysfibrinogenemia, and does not recommend it for general use. Clauss measures clottable fibrinogen, which is what hemostasis needs. Antigen assays measure protein regardless of function and are used beside Clauss for dysfibrinogenemia, not as the acute measure.', src: ['lb-bcsh-fib-2003'] },
  { id: 'screening-8', topic: 'screening', stem: 'A 4-year-old boy is listed for adenotonsillectomy. He has no personal or family bleeding history. aPTT is 47 s (reference 26-36 s) and PT is normal; the result persists on a repeat sample. In pediatric series of persistent isolated aPTT prolongation, which cause is found most often?', choices: ['Hemophilia A', 'Lupus anticoagulant', 'Factor XI deficiency', 'Vitamin K deficiency', 'Type 3 von Willebrand disease'], answer: 1, why: 'In 161 children with a confirmed isolated long aPTT, 64 had LA, 31 FXII deficiency and 17 a bleeding-related factor deficiency. LA in children is often transient and does not cause bleeding by itself. Vitamin K deficiency lengthens the PT first, and type 3 VWD would come with a strong bleeding history.', src: ['lb-li-2016', 'lb-martini-2024'] },
  { id: 'screening-9', topic: 'screening', stem: 'A patient on warfarin has a PT of 26.0 s. The laboratory MNPT is 12.5 s and the ISI of the reagent is 1.3. What is the INR?', choices: ['2.1', '1.6', '3.4', '2.6', '2.7'], answer: 3, why: 'PT ratio = 26.0/12.5 = 2.08; INR = 2.08^1.3 = about 2.6. Reporting 2.1 uses the PT ratio without the ISI exponent; 2.7 multiplies the ratio by the ISI instead of raising it to that power.', src: ['lb-who-inr-2013'] },
  { id: 'screening-10', topic: 'screening', stem: 'A 26-year-old woman has a long thrombin time found before elective surgery. She has no bleeding. Clauss fibrinogen 0.9 g/L, fibrinogen antigen 3.0 g/L, reptilase time prolonged, PT and aPTT mildly prolonged. What is the most likely diagnosis?', choices: ['Unfractionated heparin contamination', 'Afibrinogenemia', 'Dabigatran effect', 'Acquired FVIII inhibitor', 'Dysfibrinogenemia'], answer: 4, why: 'A low functional (Clauss) fibrinogen with a disproportionately higher antigen is the signature of dysfibrinogenemia, and the long reptilase time shows the defect is in fibrinogen itself. Heparin and dabigatran prolong the TT but leave the reptilase time normal, and afibrinogenemia would have an unmeasurable antigen.', src: ['lb-bcsh-fib-2003', 'lb-breteau-2026'] },
];

const fcScreening: Flashcard[] = [
  { id: 'fc-screening-1', topic: 'screening', front: 'PT: what starts it and which factors does it test?', back: 'Tissue factor + phospholipid + calcium. FVII, FX, FV, FII, fibrinogen.' },
  { id: 'fc-screening-2', topic: 'screening', front: 'aPTT: what starts it and which factors does it test?', back: 'Contact activator (silica, kaolin, ellagic acid) + phospholipid, then calcium. FXII, prekallikrein, HMWK, FXI, FIX, FVIII, then FX, FV, FII, fibrinogen.' },
  { id: 'fc-screening-3', topic: 'screening', front: 'INR formula', back: 'INR = (PT / MNPT)^ISI.' },
  { id: 'fc-screening-4', topic: 'screening', front: 'MNPT', back: 'Mean normal PT: geometric mean PT of at least 20 fresh samples from healthy adults (both sexes) on the local system.' },
  { id: 'fc-screening-5', topic: 'screening', front: 'ISI', back: 'International Sensitivity Index: responsiveness of a thromboplastin system to the VKA-induced defect, against the WHO reference. Acceptable 0.9-1.7.' },
  { id: 'fc-screening-6', topic: 'screening', front: 'For which patients is the INR validated?', back: 'Stable patients on vitamin K antagonists (calibrated INR range about 1.5-4.5). Not liver disease, not DOACs.' },
  { id: 'fc-screening-7', topic: 'screening', front: 'Long TT, normal reptilase time', back: 'Heparin or a direct thrombin inhibitor (batroxobin is insensitive to both).' },
  { id: 'fc-screening-8', topic: 'screening', front: 'Long TT and long reptilase time', back: 'A fibrinogen problem: hypofibrinogenemia, dysfibrinogenemia, high FDPs, paraprotein.' },
  { id: 'fc-screening-9', topic: 'screening', front: 'Clauss fibrinogen principle', back: 'Dilute plasma + high-concentration thrombin; clotting time read off a calibration curve in g/L.' },
  { id: 'fc-screening-10', topic: 'screening', front: 'Why avoid PT-derived fibrinogen?', back: 'It overestimates in DIC, liver disease, renal disease and dysfibrinogenemia; BCSH does not recommend it for general use.' },
  { id: 'fc-screening-11', topic: 'screening', front: 'FEU vs DDU', back: 'Fibrinogen equivalent units are about 2 x D-dimer units. Always state the unit and the mass unit.' },
  { id: 'fc-screening-12', topic: 'screening', front: 'Age-adjusted D-dimer cut-off', back: 'Age x 10 ug/L (FEU) for patients 50 years or older with non-high clinical probability of PE (ADJUST-PE).' },
  { id: 'fc-screening-13', topic: 'screening', front: 'Which test excludes dabigatran when normal?', back: 'The thrombin time.' },
  { id: 'fc-screening-14', topic: 'screening', front: 'Biphasic aPTT waveform', back: 'Early pre-clot fall in transmittance from a Ca-dependent CRP-VLDL precipitate; marker of sepsis and impending DIC (sensitivity 97.6%, specificity 98% in one study).' },
];

const caseScreening: CaseFile[] = [
  {
    id: 'case-screening-1', topic: 'screening', title: 'A very long aPTT from a central line', setting: 'Surgical ward, adult, synthetic patient',
    steps: [
      { prompt: 'A 64-year-old man is day 2 after a colectomy. He is not bleeding and receives enoxaparin 40 mg daily. Routine bloods were drawn from his central line. What do you notice first?', data: [{ label: 'PT', value: '13.1 s (11-14)' }, { label: 'aPTT', value: '98 s (26-36)', flag: 'high' }, { label: 'Platelets', value: '214 x 10^9/L' }, { label: 'Hb', value: '112 g/L' }], choices: [
        { text: 'An isolated, very long aPTT with no bleeding', correct: true, feedback: 'Right. An isolated aPTT this long in a well patient points to an inhibitor in the tube (heparin, LA) or a contact factor, not to hemophilia.' },
        { text: 'A pattern typical of vitamin K deficiency', feedback: 'Vitamin K deficiency lengthens the PT first, because FVII has the shortest half-life. The PT is normal here.' },
        { text: 'Evidence of DIC after surgery', feedback: 'DIC lowers platelets and fibrinogen and usually lengthens the PT. Neither is present.' },
      ] },
      { prompt: 'Which single add-on test on the same sample best separates heparin from a fibrinogen problem?', choices: [
        { text: 'Factor VIII activity', feedback: 'Heparin in the tube would also depress a clot-based FVIII assay; it does not tell you why.' },
        { text: 'Thrombin time with a reptilase time', correct: true, feedback: 'Right. Heparin lengthens the TT but not the reptilase (batroxobin) time.' },
        { text: 'D-dimer', feedback: 'D-dimer is expected to be raised after surgery and does not identify an inhibitor.' },
      ] },
      { prompt: 'The add-on results return. Interpret them.', data: [{ label: 'Thrombin time', value: '>120 s (14-19)', flag: 'high' }, { label: 'Reptilase time', value: '17 s (15-20)' }, { label: 'Clauss fibrinogen', value: '3.9 g/L (390 mg/dL)' }], choices: [
        { text: 'Dysfibrinogenemia', feedback: 'Dysfibrinogenemia lengthens the reptilase time too; here it is normal and the Clauss value is normal.' },
        { text: 'Dabigatran effect', feedback: 'Dabigatran would fit the TT pattern, but he is not taking it. In a line sample, think of the heparin lock first.' },
        { text: 'Heparin in the sample, most likely from the line', correct: true, feedback: 'Right. Prophylactic enoxaparin barely touches the aPTT; unfractionated heparin from a flush or lock does.' },
      ] },
      { prompt: 'What do you do next?', choices: [
        { text: 'Give protamine and repeat the aPTT', feedback: 'There is no evidence of heparin in the patient. Treating a tube artefact exposes him to a drug for nothing.' },
        { text: 'Redraw by clean peripheral venipuncture', correct: true, feedback: 'Right. If a line must be used, stop infusions and discard 5 mL or 6 x the dead-space volume first.' },
        { text: 'Hold enoxaparin and order an LA panel', feedback: 'LA testing on a heparin-contaminated sample gives false-positive results. Fix the sample first.' },
      ] },
    ],
    takeaway: 'A long TT with a normal reptilase time is heparin until proven otherwise; redraw by venipuncture before ordering anything else.',
    src: ['lb-breteau-2026', 'lb-labcorp', 'lb-bcsh-fib-2003'],
  },
  {
    id: 'case-screening-2', topic: 'screening', title: 'D-dimer in an older adult: units and age', setting: 'Emergency department, synthetic patient',
    steps: [
      { prompt: 'An 81-year-old man has 2 days of dyspnea. The revised Geneva score puts him at non-high probability for PE. The D-dimer report reads "0.62". What must you know before you interpret it?', choices: [
        { text: 'Only the reference range printed on the report', feedback: 'The range helps, but you also need the unit system (FEU or DDU) and the mass unit to apply a published cut-off.' },
        { text: 'The unit system (FEU or DDU) and the mass unit', correct: true, feedback: 'Right. FEU is about 2 x DDU, and mg/L vs ug/L is 1000-fold.' },
        { text: 'Whether the sample was hemolysed', feedback: 'Hemolysis can raise D-dimer, but without the units you cannot read the number at all.' },
      ] },
      { prompt: 'The unit is mg/L FEU. What is his age-adjusted cut-off and how does 0.62 mg/L compare?', data: [{ label: 'D-dimer', value: '0.62 mg/L FEU = 620 ug/L FEU', flag: 'high' }, { label: 'Fixed cut-off', value: '500 ug/L FEU' }], choices: [
        { text: 'Cut-off 810 ug/L FEU; his value is below it', correct: true, feedback: 'Right: 81 x 10 = 810 ug/L. 620 is below it.' },
        { text: 'Cut-off 500 ug/L; his value is above it', feedback: 'That is the fixed cut-off. ADJUST-PE validated age x 10 for patients 50 years or older.' },
        { text: 'Cut-off 1620 ug/L because FEU doubles the cut-off', feedback: 'The age-adjusted cut-off is already in FEU; do not double it.' },
      ] },
      { prompt: 'What is the evidence that stopping here is safe?', choices: [
        { text: 'There is none; image him anyway', feedback: 'ADJUST-PE followed 331 untreated patients between 500 and the age-adjusted cut-off for 3 months.' },
        { text: 'ADJUST-PE: 3-month failure 1/331 (0.3%) between 500 ug/L and the age-adjusted cut-off', correct: true, feedback: 'Right. In patients 75 years or older, exclusion rose from 6.4% to 29.7% with no extra false negatives.' },
        { text: 'Low D-dimer rules out PE at any clinical probability', feedback: 'No. With high clinical probability, go straight to imaging; D-dimer is not used to rule out.' },
      ] },
      { prompt: 'A week later he returns with a swollen leg and the clinician now judges a high (likely) probability of DVT/PE. What is the role of D-dimer now?', choices: [
        { text: 'Use the age-adjusted cut-off again to rule out', feedback: 'The age-adjusted strategy was tested only in non-high probability patients.' },
        { text: 'Proceed to imaging; a negative D-dimer does not rule out at high probability', correct: true, feedback: 'Right. Clinical probability decides whether D-dimer can be used at all.' },
        { text: 'Convert to DDU to reduce false positives', feedback: 'Changing the unit does not change the result or its meaning.' },
      ] },
    ],
    takeaway: 'Check FEU vs DDU and the mass unit first; then, with non-high probability and age 50 or above, compare with age x 10 ug/L FEU.',
    src: ['lb-adjust-pe', 'lb-favaloro-ddimer-2020'],
  },
];

/* @@MORE@@ */

export const DOMAIN: Domain = {
  sources,
  topics: [screening],
  questions: [...qScreening],
  flashcards: [...fcScreening],
  cases: [...caseScreening],
  notConfirmed: [],
};
