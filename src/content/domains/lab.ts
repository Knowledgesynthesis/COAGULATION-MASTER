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
  { id: 'lb-duncan-2013', label: 'Duncan, Collecutt, Street. Nijmegen-Bethesda assay to measure factor VIII inhibitors. Methods Mol Biol 2013;992:321-33', year: 2013, url: 'https://pubmed.ncbi.nlm.nih.gov/23546724/', note: 'abstract only' },
  { id: 'lb-miller-2013', label: 'Miller et al. Comparison of clot-based, chromogenic and fluorescence assays for measurement of factor VIII inhibitors in the US Hemophilia Inhibitor Research Study. J Thromb Haemost 2013;11:1300-9', year: 2013, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4477744/' },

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
    { title: 'Prothrombin time (PT): definition', body: 'Citrated platelet-poor plasma is recalcified with thromboplastin (tissue factor plus phospholipid) and timed to a fibrin clot (reference range set locally for each reagent and analyser). Sensitive to FVII, FX, FV, FII and fibrinogen (extrinsic and common pathways).', src: ['lb-winter-2017'] },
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
    { title: 'Heparin and fibrinogen assays', body: 'The TT is very sensitive to heparin, so a long TT with a normal reptilase time in a line-drawn sample means heparin contamination until proven otherwise. Clauss reagents differ in heparin and FDP inhibitors; mechanical-endpoint Clauss methods are particularly affected by heparin. BCSH advises avoiding samples taken within 4 h of therapeutic UFH or from heparinised lines; high FDPs lower the Clauss result in a dose-dependent way.', src: ['lb-bcsh-fib-2003', 'lb-breteau-2026'] },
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
        { text: 'A very long isolated aPTT, no bleeding', correct: true, feedback: 'Right. An isolated aPTT this long in a well patient points to an inhibitor in the tube (heparin, LA) or a contact factor, not to hemophilia.' },
        { text: 'A pattern typical of vitamin K deficiency', feedback: 'Vitamin K deficiency lengthens the PT first, because FVII has the shortest half-life. The PT is normal here.' },
        { text: 'Evidence of DIC after surgery', feedback: 'DIC lowers platelets and fibrinogen and usually lengthens the PT. Neither is present.' },
      ] },
      { prompt: 'Which single add-on test on the same sample best separates heparin from a fibrinogen problem?', choices: [
        { text: 'Factor VIII, IX and XI activity assays', feedback: 'Heparin in the tube would also depress a clot-based FVIII assay; it does not tell you why.' },
        { text: 'Thrombin time with a reptilase time', correct: true, feedback: 'Right. Heparin lengthens the TT but not the reptilase (batroxobin) time.' },
        { text: 'D-dimer', feedback: 'D-dimer is expected to be raised after surgery and does not identify an inhibitor.' },
      ] },
      { prompt: 'The add-on results return. Interpret them.', data: [{ label: 'Thrombin time', value: '>120 s (14-19)', flag: 'high' }, { label: 'Reptilase time', value: '17 s (15-20)' }, { label: 'Clauss fibrinogen', value: '3.9 g/L (390 mg/dL)' }], choices: [
        { text: 'Inherited dysfibrinogenemia', feedback: 'Dysfibrinogenemia lengthens the reptilase time too; here it is normal and the Clauss value is normal.' },
        { text: 'Dabigatran effect', feedback: 'Dabigatran would fit the TT pattern, but he is not taking it. In a line sample, think of the heparin lock first.' },
        { text: 'Heparin from the line', correct: true, feedback: 'Right. Prophylactic enoxaparin barely touches the aPTT; unfractionated heparin from a flush or lock does.' },
      ] },
      { prompt: 'What do you do next?', choices: [
        { text: 'Give protamine and repeat the aPTT', feedback: 'There is no evidence of heparin in the patient. Treating a tube artefact exposes him to a drug for nothing.' },
        { text: 'Redraw by clean venipuncture', correct: true, feedback: 'Right. If a line must be used, stop infusions and discard 5 mL or 6 x the dead-space volume first.' },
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
        { text: 'The FEU/DDU unit and the mass unit', correct: true, feedback: 'Right. FEU is about 2 x DDU, and mg/L vs ug/L is 1000-fold.' },
        { text: 'Whether the sample was hemolysed', feedback: 'Hemolysis can raise D-dimer, but without the units you cannot read the number at all.' },
      ] },
      { prompt: 'The unit is mg/L FEU. What is his age-adjusted cut-off and how does 0.62 mg/L compare?', data: [{ label: 'D-dimer', value: '0.62 mg/L FEU = 620 ug/L FEU', flag: 'high' }, { label: 'Fixed cut-off', value: '500 ug/L FEU' }], choices: [
        { text: 'Cut-off 810 ug/L FEU; his value is below it', correct: true, feedback: 'Right: 81 x 10 = 810 ug/L. 620 is below it.' },
        { text: 'Cut-off 500 ug/L; his value is above it', feedback: 'That is the fixed cut-off. ADJUST-PE validated age x 10 for patients 50 years or older.' },
        { text: 'Cut-off 1620 ug/L because FEU doubles the cut-off', feedback: 'The age-adjusted cut-off is already in FEU; do not double it.' },
      ] },
      { prompt: 'What is the evidence that stopping here is safe?', choices: [
        { text: 'There is none; he should have CT angiography anyway', feedback: 'ADJUST-PE followed 331 untreated patients between 500 and the age-adjusted cut-off for 3 months.' },
        { text: 'ADJUST-PE: 3-month failure 0.3% (1/331)', correct: true, feedback: 'Right. In patients 75 years or older, exclusion rose from 6.4% to 29.7% with no extra false negatives.' },
        { text: 'Low D-dimer rules out PE at any clinical probability', feedback: 'No. With high clinical probability, go straight to imaging; D-dimer is not used to rule out.' },
      ] },
      { prompt: 'A week later he returns with a swollen leg and the clinician now judges a high (likely) probability of DVT/PE. What is the role of D-dimer now?', choices: [
        { text: 'Use the age-adjusted cut-off again to rule out PE', feedback: 'The age-adjusted strategy was tested only in non-high probability patients.' },
        { text: 'Go to imaging; D-dimer cannot rule out here', correct: true, feedback: 'Right. Clinical probability decides whether D-dimer can be used at all.' },
        { text: 'Convert to DDU to reduce false positives', feedback: 'Changing the unit does not change the result or its meaning.' },
      ] },
    ],
    takeaway: 'Check FEU vs DDU and the mass unit first; then, with non-high probability and age 50 or above, compare with age x 10 ug/L FEU.',
    src: ['lb-adjust-pe', 'lb-favaloro-ddimer-2020'],
  },
];

/* ═══════════════════════════ Topic 2: preanalytic */

const preanalytic: Topic = {
  id: 'preanalytic',
  name: 'Specimen, pre-analytic errors and QC',
  short: 'Specimen',
  pillar: 'lab',
  hue: 215,
  icon: 'Syringe',
  oneLiner: 'Most wrong coagulation results are made at the bedside: the tube, the fill, the line and the clock decide the number before the analyser does.',
  bigIdeas: [
    'Citrate works by binding calcium in a fixed 9:1 blood-to-citrate ratio; anything that raises the citrate-to-plasma ratio (underfilling, a high hematocrit) prolongs clot-based tests.',
    'How the tube is filled matters: a winged set needs a discard tube, a heparinised line needs a large discard or (better) a venipuncture, and additive tubes come after citrate.',
    'Time, temperature and centrifugation decide stability: PT tolerates a day, aPTT a few hours, a heparin aPTT one hour; never refrigerate whole blood.',
    'Plasma must be platelet-poor (<10 x 10^9/L), double-spun for lupus anticoagulant testing, and frozen properly if not tested at once.',
    'Hemolysis, lipemia and icterus interfere unpredictably with optical analysers; a clot in the tube means reject.',
    'Analytical quality is shown by two control levels on Levey-Jennings charts read with Westgard multirules, and by verifying the INR system with certified plasmas.',
  ],
  tools: ['specimen-lab', 'order-of-draw', 'westgard-qc'],
  facts: [
    { title: 'Anticoagulant: 3.2% sodium citrate', body: 'Coagulation tubes contain 105-109 mmol/L (3.2%) trisodium citrate at 9 parts blood to 1 part citrate. Citrate chelates calcium; the analyser adds calcium back to start clotting. 3.8% (129 mmol/L) citrate gives longer PT and aPTT than the 3.2% reference ranges.', src: ['lb-magnette-2016'] },
    { title: 'Fill volume', body: 'Fill citrate tubes to at least 90% of the nominal volume. An underfilled tube has too much citrate for the plasma, which binds part of the recalcifying calcium and falsely prolongs the PT and especially the aPTT. Reject and redraw.', src: ['lb-magnette-2016', 'lb-labcorp'] },
    { title: 'High hematocrit: adjust the citrate', body: 'With Hct above 55% there is less plasma for the same citrate, so clotting times lengthen falsely. Reduce the citrate: C (mL) = 1.85 x 10^-3 x (100 - Hct%) x V (mL of blood).\n- Example: Hct 65%, 2.7 mL blood: C = 1.85 x 10^-3 x 35 x 2.7 = 0.17 mL instead of 0.3 mL.\n- Matters in polycythemic newborns, cyanotic congenital heart disease and polycythemia vera.', src: ['lb-labcorp', 'lb-clsi-h21'] },
    { title: 'Discard tube: only with winged sets', body: 'With a winged ("butterfly") set, the air in the tubing partly fills the first vacuum tube and underfills it. Draw a discard tube (a plain or citrate tube) first so the citrate tube fills correctly. A straight-needle venipuncture for routine PT and aPTT needs no discard tube.', src: ['lb-labcorp', 'lb-magnette-2016'] },
    { title: 'Order of draw (CLSI)', body: '- 1 Blood culture\n- 2 Sodium citrate (light blue)\n- 3 Serum tubes, with or without clot activator or gel\n- 4 Heparin (green)\n- 5 EDTA (lavender)\n- 6 Fluoride/oxalate (grey)\nOnly blood culture, glass non-additive serum tubes or plastic serum tubes without clot activator may come before citrate. Additive carry-over into a citrate tube gives erroneous results and needs a re-collection.', src: ['lb-clsi-order', 'lb-magnette-2016'] },
    { title: 'Order of draw: the standard was renamed', body: 'CLSI GP41-Ed7 (2017) was replaced on 13 February 2025 by CLSI PRE02-Ed8, "Collection of Diagnostic Venous Blood Specimens". The order of draw is unchanged in the publicly available summaries.', src: ['lb-clsi-pre02', 'lb-clsi-order'], updated: 'Updated 2025' },
    { title: 'Venipuncture technique', body: 'Apply the tourniquet for less than 1 minute: prolonged stasis raises fibrinogen, FVII, FVIII and FXII. Mix the tube at once with 3-6 gentle end-over-end inversions. A slow, difficult draw lets clots form in the tube.', src: ['lb-magnette-2016'] },
    { title: 'Drawing from a line', body: 'Avoid heparinised lines for coagulation samples. If a line must be used, flush and discard the first 5 mL of blood or 6 times the dead-space volume. A very long aPTT and TT with a normal reptilase time in a line sample means heparin contamination until proven otherwise.', src: ['lb-labcorp', 'lb-breteau-2026'] },
    { title: 'Stability before testing', body: '- PT/INR: 24 h at room temperature.\n- aPTT (no heparin): within 4 h, room temperature.\n- aPTT for UFH monitoring: centrifuge within 1 h of collection in citrate (4 h in CTAD).\n- FV and FVIII assays: within 3 h.\nThe 2024 CLSI H21 edition updated plasma stability and added whole-blood room-temperature guidance; check your laboratory\'s current limits.', src: ['lb-magnette-2016', 'lb-clsi-h21'] },
    { title: 'Temperature', body: 'Keep whole blood at room temperature. Refrigeration (2-8 C) cold-activates FVII, which can shorten the PT, and loses FVIII and VWF, which can mimic hemophilia A or VWD. Cold storage of whole blood is no longer recommended.', src: ['lb-magnette-2016'] },
    { title: 'Platelet-poor plasma', body: 'Centrifuge at 1500 g for at least 15 minutes to reach platelet-poor plasma (platelet count <=10 x 10^9/L). For lupus anticoagulant testing, double-centrifuge: residual platelets supply phospholipid that neutralises a weak LA, and platelet fragments after freezing do the same.', src: ['lb-magnette-2016', 'lb-labcorp'] },
    { title: 'Freezing and thawing', body: 'If testing is delayed beyond the stability limits, separate and freeze the plasma. At -20 C most coagulation parameters are stable for about 2 weeks; at -80 C for 6-18 months. Thaw rapidly at 37 C, mix, and test at once.', src: ['lb-magnette-2016'] },
    { title: 'Hemolysis, lipemia, icterus (HIL)', body: '- Hemolysis: the commonest reason to reject a specimen. Its effect is variable (PT and D-dimer may rise; the aPTT can lengthen or shorten). Reject according to the assay.\n- Lipemia and icterus interfere with optical clot detection; use a mechanical or electromechanical endpoint when possible.', src: ['lb-magnette-2016', 'lb-clsi-h21'] },
    { title: 'Reject and redraw', body: '- Under- or overfilled tube (outside 90% fill or the tube manufacturer\'s range).\n- Visible clot in the tube.\n- Wrong anticoagulant or wrong order of draw (carry-over).\n- Hemolysis beyond the assay\'s limit.\n- Sample from a heparinised line without adequate discard.\n- Outside the time or temperature limits.', src: ['lb-magnette-2016', 'lb-labcorp'] },
    { title: 'Transport', body: 'Pneumatic tube transport is problematic for coagulation and especially for platelet function: do not base platelet-function or aspirin-response decisions on tube-transported samples unless the system is validated.', src: ['lb-magnette-2016'] },
    { title: 'Internal QC: Levey-Jennings and Westgard rules', body: 'Run at least two control levels each run and plot them as z-scores (SD from the target mean).\n- 1-2s: one control beyond 2 SD: warning, check with the other rules.\n- 1-3s: one beyond 3 SD: reject.\n- 2-2s: two consecutive beyond the same 2 SD limit: reject.\n- R-4s: within one run, one above +2 SD and one below -2 SD: reject.\n- 4-1s: four consecutive beyond the same 1 SD limit: reject.\n- 10x: ten consecutive on one side of the mean: reject.', src: ['lb-westgard-multirule'] },
    { title: 'Which error each rule detects', body: '1-3s and R-4s mostly detect random error (imprecision: a bubble, a clot, a pipetting fault). 2-2s, 4-1s and 10x detect systematic error (bias: a new reagent lot, a calibration shift, reagent deterioration, a temperature drift).', src: ['lb-westgard-faq'] },
    { title: 'INR system verification', body: 'Each laboratory determines its MNPT on its own PT system. WHO allows local calibration with certified plasmas; quality assessment with certified plasmas should be repeated at least every 6 months and after a change of reagent lot or instrument. If routine and certified INRs differ by more than 15%, recalibrate the ISI or correct the INR.', src: ['lb-who-inr-2013'] },
  ],
  traps: [
    'Accepting a 70%-full citrate tube because "there is enough plasma": the excess citrate prolongs the aPTT; reject.',
    'Forgetting the citrate adjustment in a polycythemic newborn or a child with cyanotic heart disease (Hct >55%): the long PT and aPTT may be an artefact.',
    'Drawing the citrate tube after an EDTA or heparin tube: carry-over invalidates the result; citrate comes straight after blood cultures.',
    'Using a butterfly set without a discard tube: the tubing air underfills the citrate tube.',
    'Refrigerating a whole-blood sample for VWF or FVIII: cold loss of FVIII and VWF can mimic VWD or hemophilia A.',
    'Testing LA on single-spun or poorly frozen plasma: residual platelets neutralise a weak LA and give a false negative.',
    'Reading a single control beyond 2 SD as a reason to reject the run: 1-2s is a warning; reject only on a rejection rule.',
    'Assuming hemolysis always shortens the PT and aPTT: the effect is variable; reject according to the assay instead of correcting.',
  ],
};

const qPreanalytic: Question[] = [
  { id: 'preanalytic-1', topic: 'preanalytic', stem: 'A 2.7 mL light-blue tube arrives about 70% full from a 45-year-old woman with no bleeding history. aPTT is 41 s (reference 26-36 s) and PT 13.6 s (reference 11-14 s). What explains the result, and what should the laboratory do?', choices: ['Hemolysis from the slow draw; report with a comment', 'A mild FVIII deficiency; add an FVIII assay to the tube', 'Excess citrate binding added calcium; reject and redraw', 'Lupus anticoagulant; add a dRVVT to the same tube', 'Tourniquet stasis raising FVIII; repeat in 24 h'], answer: 2, why: 'Citrate tubes must be filled to at least 90%; an underfilled tube has too much citrate for the plasma, and the excess binds the calcium added by the analyser, lengthening the aPTT more than the PT. The sample is rejected, so add-on factor or LA tests on it would also be invalid. Stasis raises FVIII, which shortens rather than lengthens the aPTT.', src: ['lb-magnette-2016', 'lb-labcorp'] },
  { id: 'preanalytic-2', topic: 'preanalytic', stem: 'A 3-year-old with unrepaired tetralogy of Fallot (hematocrit 65%) needs a PT and aPTT before cardiac catheterisation. The tube will hold 2.7 mL of blood. How much 3.2% citrate should the tube contain?', choices: ['0.30 mL, the standard volume', '0.17 mL', '0.24 mL', '0.45 mL, to prevent clotting', '0.09 mL'], answer: 1, why: 'The CLSI H21 equation is C = 1.85 x 10^-3 x (100 - Hct) x V = 1.85 x 10^-3 x 35 x 2.7 = 0.17 mL. The standard 0.3 mL suits a normal hematocrit (about 45%) and would leave too much citrate for the small plasma volume, prolonging both tests; adding citrate makes the error worse.', src: ['lb-labcorp', 'lb-clsi-h21'] },
  { id: 'preanalytic-3', topic: 'preanalytic', stem: 'A phlebotomist uses a winged (butterfly) set to draw a PT/INR as the only test for a patient on warfarin. What should be done?', choices: ['Draw a discard tube first, then the citrate tube', 'Draw the citrate tube first; discard tubes are obsolete', 'Draw an EDTA tube first to prime the tubing', 'Use a 3.8% citrate tube to offset the underfill', 'Collect into a syringe and transfer by needle'], answer: 0, why: 'The air in the tubing of a winged set partly fills the first vacuum tube, so a citrate tube drawn first is underfilled; a discard tube primes the line. An EDTA tube before citrate risks additive carry-over, and 3.8% citrate changes the reference ranges rather than correcting the fill.', src: ['lb-labcorp', 'lb-magnette-2016'] },
  { id: 'preanalytic-4', topic: 'preanalytic', stem: 'A nurse drawing blood cultures, a coagulation screen, a CBC (EDTA), a lithium-heparin chemistry tube and a gold serum (clot activator, gel) tube asks for the order. Which order follows CLSI?', choices: ['EDTA, citrate, serum, heparin, culture', 'Culture, serum, citrate, EDTA, heparin', 'Citrate, culture, heparin, serum, EDTA', 'Culture, citrate, heparin, serum, EDTA', 'Culture, citrate, serum, heparin, EDTA'], answer: 4, why: 'CLSI order: blood culture, citrate, serum tubes (with or without activator or gel), heparin, EDTA, then fluoride/oxalate. A serum tube with clot activator must not precede citrate, because activator carry-over affects clotting tests; EDTA comes late because it chelates calcium and contaminates other tubes.', src: ['lb-clsi-order'] },
  { id: 'preanalytic-5', topic: 'preanalytic', stem: 'An aPTT to monitor an unfractionated heparin infusion is drawn into citrate at 06:00 but sits uncentrifuged at room temperature until 09:00. What is the correct handling?', choices: ['Test it; aPTT is stable for 4 h at room temperature', 'Test it and add 10% to correct for heparin loss', 'Refrigerate it and test it the same afternoon', 'Reject it; heparin aPTT needs centrifugation within 1 h', 'Freeze the whole blood at -20 C and batch it'], answer: 3, why: 'The aPTT of a patient on UFH has shorter stability: centrifuge within 1 h when collected in citrate (4 h in CTAD). The 4 h limit applies to aPTT samples without heparin. No correction factor exists, refrigeration of whole blood is not recommended, and whole blood is never frozen for coagulation testing.', src: ['lb-magnette-2016'] },
  { id: 'preanalytic-6', topic: 'preanalytic', stem: 'Blood for VWF studies is drawn at a satellite clinic, kept in the refrigerator overnight and centrifuged the next morning. VWF antigen is 0.38 IU/mL and FVIII 0.35 IU/mL. Which statement is correct?', choices: ['Cold storage can lower FVIII and VWF; repeat on a properly handled sample', 'The values confirm low VWF; no repeat is needed', 'Refrigeration raises VWF, so true levels are even lower', 'The PT will be prolonged by cold activation of FVII', 'Only the FVIII is affected; the VWF antigen is valid'], answer: 0, why: 'Refrigerated whole blood loses FVIII and VWF, which can mimic VWD or hemophilia A, and cold activation of FVII tends to shorten (not prolong) the PT. Cold storage of whole blood is no longer recommended, so the low results cannot be trusted and the test is repeated on a sample kept at room temperature and processed promptly.', src: ['lb-magnette-2016'] },
  { id: 'preanalytic-7', topic: 'preanalytic', stem: 'The morning PT run has two controls. Level 1 is at +2.3 SD; level 2 is at +0.4 SD. The previous runs were all within 1 SD. What should the technologist do?', choices: ['Reject the run under the 1-3s rule', 'Treat it as a 1-2s warning and check the other rules', 'Reject the run under the 2-2s rule', 'Recalibrate the analyser before any patient result', 'Reject the run under the R-4s rule'], answer: 1, why: 'One control beyond 2 SD is the 1-2s warning; it triggers inspection with the other rules, none of which is violated here (no control beyond 3 SD, no second control beyond +2 SD, no range of 4 SD). Rejecting on 1-2s alone gives a high false-rejection rate, and recalibration is not indicated by a lone warning.', src: ['lb-westgard-multirule'] },
  { id: 'preanalytic-8', topic: 'preanalytic', stem: 'After a new aPTT reagent lot is loaded, the low control reads +2.2 SD in run 1 and +2.4 SD in run 2. Which rule is violated and what kind of error does it suggest?', choices: ['1-3s: random error', 'R-4s: random error', '2-2s: systematic error', '10x: random error', 'No rule; two 1-2s warnings are acceptable'], answer: 2, why: 'Two consecutive controls beyond the same 2 SD limit violate 2-2s, which detects systematic error such as a new reagent lot with a different response. 1-3s needs a value beyond 3 SD, R-4s needs values on opposite sides within one run, and 10x needs ten consecutive values on one side of the mean.', src: ['lb-westgard-multirule', 'lb-westgard-faq'] },
  { id: 'preanalytic-9', topic: 'preanalytic', stem: 'A grossly lipemic plasma from a patient with hypertriglyceridemia gives "no clot detected" for the PT on an optical analyser. What is the best next step?', choices: ['Report the PT as greater than the upper measuring limit', 'Report a calculated PT from the fibrinogen', 'Dilute the plasma 1:2 in saline and multiply by 2', 'Reject and request a fasting sample in 1 week', 'Repeat on an analyser with a mechanical clot endpoint'], answer: 4, why: 'Lipemia and icterus interfere with optical absorbance; mechanical or electromechanical clot detection should be used for these plasmas. Reporting an unmeasurable PT as very long would suggest a coagulopathy that may not exist, and diluting plasma changes factor concentrations and the clotting time.', src: ['lb-magnette-2016'] },
  { id: 'preanalytic-10', topic: 'preanalytic', stem: 'A 29-year-old woman with two pregnancy losses is referred for lupus anticoagulant testing. Which plasma preparation best avoids a false-negative LA result?', choices: ['Single centrifugation, plasma left on the cells', 'Double centrifugation to platelet-poor plasma', 'Whole blood refrigerated overnight before spinning', 'Plasma from a serum gel tube spun once', 'Plasma filtered through a 0.8 um syringe filter'], answer: 1, why: 'Residual platelets and platelet fragments supply phospholipid that can neutralise an LA, so PPP for LA testing is prepared by double centrifugation (platelets <10 x 10^9/L). Refrigeration of whole blood is not recommended, and serum lacks the clotting factors the tests need.', src: ['lb-labcorp', 'lb-magnette-2016'] },
];

const fcPreanalytic: Flashcard[] = [
  { id: 'fc-preanalytic-1', topic: 'preanalytic', front: 'Coagulation tube anticoagulant and ratio', back: '3.2% (105-109 mmol/L) trisodium citrate; 9 parts blood to 1 part citrate.' },
  { id: 'fc-preanalytic-2', topic: 'preanalytic', front: 'Minimum fill of a citrate tube', back: '90% of the nominal volume.' },
  { id: 'fc-preanalytic-3', topic: 'preanalytic', front: 'Citrate adjustment for high hematocrit', back: 'When Hct >55%: C (mL) = 1.85 x 10^-3 x (100 - Hct) x V (mL blood).' },
  { id: 'fc-preanalytic-4', topic: 'preanalytic', front: 'When is a discard tube needed for PT/aPTT?', back: 'With a winged (butterfly) set, because tubing air underfills the first tube.' },
  { id: 'fc-preanalytic-5', topic: 'preanalytic', front: 'CLSI order of draw', back: 'Blood culture, citrate, serum (with or without activator/gel), heparin, EDTA, fluoride/oxalate.' },
  { id: 'fc-preanalytic-6', topic: 'preanalytic', front: 'Drawing coagulation tests from a heparinised line', back: 'Avoid; if unavoidable, discard 5 mL or 6 x the dead-space volume.' },
  { id: 'fc-preanalytic-7', topic: 'preanalytic', front: 'Stability: PT, aPTT, heparin aPTT, FV/FVIII', back: 'PT 24 h; aPTT 4 h; UFH aPTT centrifuged within 1 h (citrate); FV and FVIII within 3 h. All at room temperature.' },
  { id: 'fc-preanalytic-8', topic: 'preanalytic', front: 'Why not refrigerate whole blood?', back: 'FVII cold activation (short PT) and loss of FVIII and VWF (false VWD or hemophilia A).' },
  { id: 'fc-preanalytic-9', topic: 'preanalytic', front: 'Platelet-poor plasma', back: 'Platelets <=10 x 10^9/L; 1500 g for at least 15 min; double-spin for LA testing.' },
  { id: 'fc-preanalytic-10', topic: 'preanalytic', front: 'Frozen plasma stability', back: 'About 2 weeks at -20 C; 6-18 months at -80 C; thaw at 37 C.' },
  { id: 'fc-preanalytic-11', topic: 'preanalytic', front: 'Lipemic or icteric plasma', back: 'Interferes with optical detection; use a mechanical or electromechanical endpoint.' },
  { id: 'fc-preanalytic-12', topic: 'preanalytic', front: 'Westgard rejection rules for random error', back: '1-3s and R-4s.' },
  { id: 'fc-preanalytic-13', topic: 'preanalytic', front: 'Westgard rejection rules for systematic error', back: '2-2s, 4-1s, 10x.' },
  { id: 'fc-preanalytic-14', topic: 'preanalytic', front: 'Tourniquet time', back: 'Less than 1 minute; stasis raises fibrinogen, FVII, FVIII and FXII.' },
];

const casePreanalytic: CaseFile[] = [
  {
    id: 'case-preanalytic-1', topic: 'preanalytic', title: 'A newborn with a "coagulopathy" that is in the tube', setting: 'Neonatal unit, synthetic patient',
    steps: [
      { prompt: 'A 2-day-old term boy has a plethoric look and a hematocrit of 68%. He is not bleeding. A screen was sent before a central line. What do you notice?', data: [{ label: 'PT', value: '19.5 s (illustrative local newborn range 10-16)', flag: 'high' }, { label: 'aPTT', value: '62 s (illustrative local newborn range 31-54)', flag: 'high' }, { label: 'Hct', value: '68%', flag: 'high' }, { label: 'Platelets', value: '232 x 10^9/L' }], choices: [
        { text: 'Both screens long, hematocrit above 55%', correct: true, feedback: 'Right. A high hematocrit leaves less plasma for the fixed citrate, so both tests lengthen falsely.' },
        { text: 'Vitamin K deficiency bleeding must be treated at once', feedback: 'Vitamin K deficiency is possible in a newborn, but he is not bleeding and the hematocrit offers a simpler explanation to check first.' },
        { text: 'The pattern proves DIC', feedback: 'DIC needs consumption: low platelets and fibrinogen. His platelets are normal.' },
      ] },
      { prompt: 'The tube held 1.8 mL of blood and the usual 0.2 mL of citrate. How much citrate should it hold for his hematocrit?', choices: [
        { text: '0.20 mL, unchanged', feedback: 'That suits a normal hematocrit. At 68% it leaves too much citrate.' },
        { text: 'About 0.11 mL', correct: true, feedback: 'Right: 1.85 x 10^-3 x (100 - 68) x 1.8 = 0.107 mL.' },
        { text: 'About 0.40 mL, to stop the thick blood clotting', feedback: 'More citrate binds more of the recalcifying calcium and makes the artefact worse.' },
      ] },
      { prompt: 'The laboratory prepares an adjusted tube and the sample is redrawn by clean venipuncture. Interpret the new results.', data: [{ label: 'PT', value: '14.8 s (10-16)' }, { label: 'aPTT', value: '47 s (31-54)' }, { label: 'Fibrinogen (Clauss)', value: '2.1 g/L (210 mg/dL)' }], choices: [
        { text: 'Still abnormal; start fresh frozen plasma at 15 mL/kg', feedback: 'All values are within the age-specific ranges; plasma would add volume and risk for no benefit.' },
        { text: 'Normal for age: it was a citrate artefact', correct: true, feedback: 'Right. Compare with age-specific ranges from your own laboratory.' },
        { text: 'The aPTT is borderline; test for hemophilia now', feedback: 'The aPTT is within the newborn range. Newborn aPTTs are longer than adult values.' },
      ] },
      { prompt: 'Which other patients need the same adjustment?', choices: [
        { text: 'Patients with marked anemia (hematocrit below 30%)', feedback: 'The CLSI adjustment is described for hematocrit above 55%.' },
        { text: 'Any patient with a long aPTT', feedback: 'Only a high hematocrit changes the plasma-to-citrate ratio this way.' },
        { text: 'Cyanotic heart disease or polycythemia, Hct >55%', correct: true, feedback: 'Right. Ask the laboratory for a tube with reduced citrate.' },
      ] },
    ],
    takeaway: 'With Hct above 55%, reduce the citrate by C = 1.85 x 10^-3 x (100 - Hct) x V before calling a coagulopathy; compare newborn results with age-specific ranges.',
    src: ['lb-labcorp', 'lb-clsi-h21', 'lb-magnette-2016'],
  },
  {
    id: 'case-preanalytic-2', topic: 'preanalytic', title: 'Monday morning QC after a new reagent lot', setting: 'Hospital coagulation laboratory, synthetic data',
    steps: [
      { prompt: 'A new aPTT reagent lot was loaded on Friday. Monday run 1: normal control +1.4 SD, abnormal control +1.6 SD. Run 2: +1.3 SD and +1.8 SD. Which rule do you check?', data: [{ label: 'Run 1', value: '+1.4 SD / +1.6 SD', flag: 'high' }, { label: 'Run 2', value: '+1.3 SD / +1.8 SD', flag: 'high' }], choices: [
        { text: 'No rule can fire without a value beyond 2 SD', feedback: 'The 4-1s rule uses the 1 SD limit and catches shifts before any value reaches 2 SD.' },
        { text: '4-1s: four in a row beyond +1 SD', correct: true, feedback: 'Right. Across both levels and two runs, four consecutive controls sit beyond +1 SD.' },
        { text: 'R-4s, because the run is out of range', feedback: 'R-4s needs one control above +2 SD and another below -2 SD in the same run.' },
      ] },
      { prompt: 'What kind of error does 4-1s point to?', choices: [
        { text: 'Systematic error, such as a lot-to-lot shift', correct: true, feedback: 'Right. 2-2s, 4-1s and 10x detect bias; 1-3s and R-4s detect imprecision.' },
        { text: 'Random error, such as a bubble in one cuvette', feedback: 'A bubble affects one measurement, not four in a row in the same direction.' },
        { text: 'No error; controls drift after every weekend', feedback: 'A consistent shift after a lot change is the textbook systematic error.' },
      ] },
      { prompt: 'Which action follows?', choices: [
        { text: 'Release patient results and watch the next run closely', feedback: '4-1s is a rejection rule: hold patient results from the affected runs.' },
        { text: 'Widen the control limits to fit the new lot', feedback: 'Changing limits to hide a shift defeats QC.' },
        { text: 'Reject, investigate the lot, reset targets if real', correct: true, feedback: 'Right. A new lot may need new control targets, and the heparin and factor responses checked again.' },
      ] },
      { prompt: 'The PT reagent lot also changed. What else must be checked before releasing INRs?', choices: [
        { text: 'ISI and MNPT of the new lot', correct: true, feedback: 'Right. The INR depends on both; WHO advises repeating certified-plasma checks after a change of reagent batch.' },
        { text: 'Nothing; the INR corrects for reagent changes by itself', feedback: 'It corrects only if the ISI and MNPT entered match the lot in use.' },
        { text: 'Only the fibrinogen calibration', feedback: 'Fibrinogen has its own calibration, but INR accuracy rests on ISI and MNPT.' },
      ] },
    ],
    takeaway: 'Reagent lot changes cause systematic error: watch the 2-2s, 4-1s and 10x rules, and update ISI and MNPT before reporting INRs.',
    src: ['lb-westgard-multirule', 'lb-westgard-faq', 'lb-who-inr-2013'],
  },
];

/* ═══════════════════════════ Topic 3: mixing */

const mixing: Topic = {
  id: 'mixing',
  name: 'Mixing studies, inhibitors and lupus anticoagulant',
  short: 'Mixing',
  pillar: 'lab',
  hue: 190,
  icon: 'Waves',
  oneLiner: 'Mix the patient with normal plasma: a missing factor is replaced, an inhibitor keeps working. Then decide which inhibitor, and how much.',
  bigIdeas: [
    'A 1:1 mix with normal pooled plasma restores every factor to at least about 50%, enough to normalise the aPTT; persistent prolongation means an inhibitor.',
    'Read the mix against a validated cut-off (mixing test-specific cut-off, reference interval or ICA), not against a "50% toward normal" rule, which has no standard behind it.',
    'Run the mix immediately and after 2 h at 37 C: acquired FVIII inhibitors are time- and temperature-dependent and can look corrected at first.',
    'Lupus anticoagulant (ISTH 2020): two test systems (dRVVT and an LA-sensitive aPTT), each with screen, mix and confirm, as normalised ratios against local 99th-percentile cut-offs; one positive system is enough.',
    'Anticoagulants and acute-phase CRP create false LA positives; repeat a positive result after 12 weeks.',
    'The Bethesda assay converts residual FVIII after 2 h at 37 C into units: 1 BU leaves 50% residual activity; only dilutions with 25-75% residual are read.',
  ],
  tools: ['mixing-sim', 'la-testing', 'bethesda-calc'],
  facts: [
    { title: 'Mixing study: definition', body: 'Patient plasma is mixed 1:1 with normal pooled plasma (NPP) and the PT or aPTT repeated. NPP supplies at least about 50% of every factor, which is enough to normalise the clotting time, so a deficiency "corrects". An inhibitor (an antibody against a factor, a lupus anticoagulant or a drug) also acts on the normal plasma, so the mix stays prolonged.', src: ['lb-icsh-mix-2024', 'lb-farhan-2026'] },
    { title: 'Immediate and incubated mixes', body: 'ICSH 2024 recommends both an immediate 1:1 mix and one incubated for 2 h at 37 C (with patient and NPP also incubated separately as controls). Incubated mixing tests are essential when diagnosing a FVIII inhibitor.', src: ['lb-icsh-mix-2024', 'lb-kamali-2025'], updated: 'Updated 2024' },
    { title: 'How to call "corrected"', body: '- Mixing test-specific cut-off (MTC): the mix is compared with a cut-off derived from mixes of normal plasmas, or with the reference interval.\n- Percent correction = (patient - mix) / (patient - NPP) x 100.\n- Index of circulating anticoagulant (ICA, Rosner index) = (mix - NPP) / patient x 100.\nICSH 2024 cut-offs, as applied in a 2026 study: correction at >=70% correction or ICA <=15. Validate cut-offs locally for each reagent.', src: ['lb-farhan-2026', 'lb-icsh-mix-2024', 'lb-kumano-2019'], updated: 'Updated 2024' },
    { title: 'No "50% toward normal" rule', body: 'There is no standard that calls a mix "corrected" when it moves 50% of the way to normal. The ISTH 2020 LA guidance reads the mix as a normalised ratio against a local cut-off; ICA and percent correction use reagent-specific, locally validated cut-offs.', src: ['lb-devreese-2021', 'lb-kumano-2019'] },
    { title: 'MTC vs ICA', body: 'In a study of LA, factor-deficient, warfarin and other inhibitor samples, the mixing test-specific cut-off tended to call factor-deficient and warfarin samples "not corrected" (more sensitive), while the ICA was more specific. Reagent-specific ICA cut-offs ranged about 10-14.', src: ['lb-kumano-2019'] },
    { title: 'Lupus anticoagulant: definition', body: 'Antiphospholipid antibodies that prolong phospholipid-dependent clotting tests in vitro. Despite the long aPTT, LA is associated with thrombosis and pregnancy morbidity, not bleeding. Triple positivity (LA, anticardiolipin and anti-beta2-glycoprotein I together) carries a high risk of a first event and of recurrence.', src: ['lb-devreese-2021'] },
    { title: 'ISTH 2020 LA algorithm', body: '- Two test systems: dRVVT and an LA-sensitive aPTT (low phospholipid; silica activator preferred, ellagic acid not excluded).\n- Three steps in each: screen, mix (1:1 patient:NPP, no pre-incubation), confirm (same test with high phospholipid, bilayer or hexagonal phase).\n- Run mix and confirm simultaneously on every sample with a prolonged screen.\n- LA is positive if one of the two systems is positive.', src: ['lb-isth-la-2020', 'lb-devreese-2021'] },
    { title: 'Normalised ratios and cut-offs', body: 'Express every result as patient / NPP clotting time run in parallel. Cut-offs are the 99th percentile of at least 120 normal samples with outlier removal, set in-house or transferred from the manufacturer. Confirm results: screen/confirm ratio of the normalised ratios, or percent correction = (screen - confirm) / screen x 100.', src: ['lb-isth-la-2020', 'lb-devreese-2021'] },
    { title: 'Old error: "dRVVT and SCT" as the confirm pair', body: 'The ISTH pair is dRVVT plus an LA-sensitive aPTT, each confirmed with its own high-phospholipid version. The silica clotting time is one possible LA-sensitive aPTT-type reagent, not a separate required test.', src: ['lb-isth-la-2020'] },
    { title: 'Timing and persistence', body: 'Repeat a positive LA after at least 12 weeks; classification needs persistence. Elevated CRP in acute illness can prolong phospholipid-dependent tests and give a false-positive LA. Triple-positive patients usually stay positive at 12 weeks.', src: ['lb-devreese-2021'] },
    { title: 'Anticoagulants and LA testing', body: '- Test off anticoagulation whenever possible.\n- VKA: diluting the patient plasma into NPP is not reliable; Taipan/ecarin venom tests are less affected.\n- DOAC: test at least 48 h after the last dose (longer with renal impairment), or remove the drug with an adsorbent.\n- UFH: false-positive screens and mixes, especially aPTT-based.\n- Anti-FXa DOACs falsely prolong FXa-based tests such as the dRVVT.', src: ['lb-la-anticoag-2022', 'lb-siriez-2021'] },
    { title: '2023 classification and 2025 ISTH aPL update', body: 'The 2025 ISTH SSC guidance aligns aPL testing with the 2023 ACR/EULAR APS classification criteria: LA, aCL and anti-beta2GPI remain the laboratory criteria; for solid-phase assays, moderate and high titres are 40 and 80 units, and the 99th-percentile cut-off is abandoned for classification.', src: ['lb-isth-apl-2025'], updated: 'Updated 2025' },
    { title: 'Children with an isolated long aPTT', body: 'In 161 children with a confirmed isolated long aPTT before surgery, 64 had LA, 31 FXII deficiency and 17 a bleeding-related factor deficiency. LA in children is often transient and post-infectious and rarely causes bleeding. Rarely, LA with acquired prothrombin deficiency (LA-hypoprothrombinemia) causes bleeding after a viral infection; the PT is long and FII low.', src: ['lb-li-2016', 'lb-martini-2024', 'lb-lahps-2008'] },
    { title: 'Bethesda assay', body: 'Patient plasma (neat and in serial dilutions) is incubated 1:1 with NPP for 2 h at 37 C beside a control mix, and residual FVIII is measured. One Bethesda unit (BU) is the amount of inhibitor that leaves 50% residual FVIII activity. BU = log(residual fraction) / log(0.5) x dilution factor. Read only dilutions with 25-75% residual activity (0.4-2.0 BU before the dilution factor).', src: ['lb-duncan-2013', 'lb-miller-2013', 'lb-miller-2017', 'lb-kasper-1975'] },
    { title: 'Nijmegen modification and heat inactivation', body: 'Nijmegen buffers the NPP with 0.1 M imidazole to pH 7.4 and uses FVIII-deficient plasma in the control mix, which improves specificity at low titres. The CDC modification heats patient plasma at 56 C for 30 min to destroy residual FVIII and free bound antibody, allowing testing during replacement therapy.', src: ['lb-verbruggen-1995', 'lb-miller-2013', 'lb-wfh-inhib'] },
    { title: 'Inhibitor thresholds', body: '- WFH: positive FVIII inhibitor >0.6 BU; FIX inhibitor >=0.3 BU.\n- CDC Nijmegen-Bethesda: positive >=0.5 NBU; limit of detection 0.2 NBU. Thresholds are method-specific.\n- Low-responding <5 BU; high-responding >=5 BU.', src: ['lb-wfh-inhib', 'lb-miller-2017'] },
    { title: 'Emicizumab and inhibitor testing', body: 'Emicizumab interferes with one-stage FVIII and clot-based Bethesda assays. WFH recommends a chromogenic assay with bovine FX (bovine reagents) to measure FVIII inhibitors in patients on emicizumab.', src: ['lb-wfh-inhib'] },
  ],
  traps: [
    'Calling a mix "corrected" because it moved halfway to normal: use a validated mixing cut-off, the reference interval or the ICA.',
    'Reading only an immediate mix in a bleeding older adult: an acquired FVIII inhibitor can correct immediately and prolong after 2 h at 37 C.',
    'Ordering LA tests on a patient on apixaban or rivaroxaban: the dRVVT is falsely positive; test >=48 h after the last dose or after DOAC adsorption.',
    'Requiring both dRVVT and aPTT to be positive: one positive test system is enough for LA.',
    'Labelling APS from one positive LA during an acute thrombosis with high CRP: repeat after 12 weeks.',
    'Cancelling a child\'s tonsillectomy for an isolated long aPTT with a negative bleeding history before checking for LA and FXII deficiency.',
    'Calculating BU from a dilution with 90% or 10% residual activity: only 25-75% residual is valid.',
    'Using a human-reagent chromogenic or one-stage Bethesda assay in a patient on emicizumab: use bovine chromogenic reagents.',
  ],
};

const qMixing: Question[] = [
  { id: 'mixing-1', topic: 'mixing', stem: 'A 79-year-old man with no previous bleeding presents with large bruises on both arms. PT 12.9 s (normal), aPTT 71 s (reference 26-36 s). The 1:1 mix gives 35 s immediately and 54 s after 2 h at 37 C (incubated NPP control 33 s). What is the most likely cause?', choices: ['Lupus anticoagulant', 'FXII deficiency unmasked by age', 'Heparin contamination of the sample', 'An acquired FVIII inhibitor', 'Hemophilia B carrier state'], answer: 3, why: 'A mix that corrects at first and prolongs after incubation at 37 C is the time- and temperature-dependent pattern of an acquired FVIII inhibitor, and new bleeding in an older adult fits acquired hemophilia A. LA and heparin inhibit immediately, so the immediate mix would stay long; FXII deficiency would correct both mixes and does not bleed.', src: ['lb-icsh-mix-2024', 'lb-kamali-2025'] },
  { id: 'mixing-2', topic: 'mixing', stem: 'Patient aPTT 60 s, normal pooled plasma 30 s, immediate 1:1 mix 38 s. What is the index of circulating anticoagulant (Rosner index)?', choices: ['13.3', '26.7', '73.3', '80.0', '6.7'], answer: 0, why: 'ICA = (mix - NPP) / patient x 100 = (38 - 30) / 60 x 100 = 13.3. Dividing by the NPP instead of the patient gives 26.7, and 73.3 is the percent correction ((60 - 38) / (60 - 30) x 100), a different index read against a different cut-off. Compare the ICA with the locally validated cut-off for the reagent (about 10-15).', src: ['lb-kumano-2019', 'lb-rosner-1987'] },
  { id: 'mixing-3', topic: 'mixing', stem: 'A laboratory is rewriting its lupus anticoagulant protocol to follow the 2020 ISTH SSC guidance. Which pair of test systems should it use?', choices: ['dRVVT and silica clotting time only', 'Kaolin clotting time and dilute PT', 'dRVVT and an LA-sensitive aPTT', 'aPTT and thrombin time', 'Taipan venom time and ecarin time'], answer: 2, why: 'ISTH 2020 kept two test systems: dRVVT and an LA-sensitive aPTT (silica preferred), each with screen, mix and confirm. Kaolin clotting time and dilute PT are not the recommended pair, and Taipan/ecarin tests are mentioned only as less affected options in patients on VKA.', src: ['lb-isth-la-2020', 'lb-devreese-2021'] },
  { id: 'mixing-4', topic: 'mixing', stem: 'A 34-year-old woman taking apixaban for an unprovoked DVT has a dRVVT screen ratio of 1.62 and a confirm ratio of 1.18. What is the best interpretation?', choices: ['LA is confirmed; anticoagulate lifelong', 'LA is excluded because the confirm corrected', 'The dRVVT is unaffected by anti-FXa drugs', 'Repeat the dRVVT on the same day after mixing', 'Possible false positive; retest off the drug or after DOAC removal'], answer: 4, why: 'Anti-FXa DOACs prolong FXa-based tests such as the dRVVT and can create a false-positive LA. Guidance advises testing at least 48 h after the last dose (longer with renal impairment) or using a DOAC adsorbent. Mixing does not solve the problem because it only halves the drug level.', src: ['lb-la-anticoag-2022', 'lb-siriez-2021'] },
  { id: 'mixing-5', topic: 'mixing', stem: 'In a Nijmegen-Bethesda assay, the patient plasma diluted 1:8 gives 40% residual FVIII activity against the control mix. What is the titre?', choices: ['3.2 BU', '10.6 BU', '5.3 BU', '1.3 BU', '20.0 BU'], answer: 1, why: 'BU = log(0.40) / log(0.5) x 8 = 1.32 x 8 = 10.6 BU, a high-responding titre (>=5 BU). 1.3 forgets the dilution factor, and 3.2 multiplies the residual fraction by the dilution instead of using the log relation.', src: ['lb-duncan-2013', 'lb-miller-2017', 'lb-wfh-inhib'] },
  { id: 'mixing-6', topic: 'mixing', stem: 'In a Bethesda assay, the 1:2 dilution of patient plasma leaves 8% residual FVIII activity. What should the laboratory do?', choices: ['Test further dilutions until residual activity is 25-75%', 'Report the titre from the 1:2 dilution as calculated', 'Report ">2 BU" and stop', 'Repeat neat plasma without dilution', 'Switch to a one-stage aPTT mix and report the ICA'], answer: 0, why: 'Only dilutions with 25-75% residual activity are used to calculate the titre, because the log relationship is reliable there; 8% means the inhibitor is too concentrated at 1:2, so further dilutions are needed. Neat plasma would leave even less activity, and a mixing index does not quantify an inhibitor.', src: ['lb-miller-2017', 'lb-kasper-1975'] },
  { id: 'mixing-7', topic: 'mixing', stem: 'A 41-year-old woman with a stroke has: dRVVT screen, mix and confirm all positive against local cut-offs; LA-sensitive aPTT screen normal. How should the LA be reported?', choices: ['Negative, because both systems must be positive', 'Indeterminate; repeat both tests in 1 week', 'Negative, because the aPTT screen is normal', 'Positive, because one test system is positive', 'Positive only if the anticardiolipin is also positive'], answer: 3, why: 'ISTH guidance considers LA positive if one of the two test systems is positive through screen, mix and confirm. A normal aPTT-based result does not cancel a positive dRVVT system, and the LA result is reported on its own, separately from solid-phase antibodies. Persistence is checked after 12 weeks, not 1 week.', src: ['lb-devreese-2021', 'lb-isth-la-2020'] },
  { id: 'mixing-8', topic: 'mixing', stem: 'A previously well 6-year-old girl has nosebleeds and bruising 2 weeks after a viral illness. PT 19 s (reference 11-14 s), aPTT 58 s (reference 26-36 s). The dRVVT LA tests are positive, and the prothrombin (FII) activity is 12%. What is the most likely diagnosis?', choices: ['Hemophilia A in a girl', 'Vitamin K deficiency from poor dietary intake', 'Lupus anticoagulant-hypoprothrombinemia', 'Acquired FVIII inhibitor', 'Afibrinogenemia'], answer: 2, why: 'LA-hypoprothrombinemia combines an LA with antibodies that clear prothrombin, giving a long PT, low FII and bleeding; it occurs in healthy children after viral infections. Vitamin K deficiency lowers FII, VII, IX and X but does not produce a positive LA, and an FVIII inhibitor would leave the PT normal.', src: ['lb-lahps-2008'] },
  { id: 'mixing-9', topic: 'mixing', stem: 'A 9-year-old boy with severe hemophilia A on emicizumab prophylaxis has poor response to FVIII given for a joint bleed. The team wants an inhibitor titre. Which assay is appropriate?', choices: ['One-stage FVIII Bethesda assay', 'aPTT 1:1 mixing study with ICA', 'Bethesda assay with human-reagent chromogenic FVIII', 'dRVVT screen and confirm', 'Bethesda assay with a bovine chromogenic FVIII assay'], answer: 4, why: 'Emicizumab interferes with clot-based FVIII and Bethesda assays; WFH recommends chromogenic assays using bovine reagents (bovine FX) to measure FVIII inhibitors in these patients, because emicizumab does not act on bovine proteins. A mixing study cannot quantify the inhibitor, and the dRVVT is an LA test.', src: ['lb-wfh-inhib'] },
  { id: 'mixing-10', topic: 'mixing', stem: 'A 52-year-old man admitted with pneumonia (CRP 210 mg/L) and a new DVT has a positive LA by the LA-sensitive aPTT before heparin was started. What is the next step for the LA result?', choices: ['Diagnose APS and plan lifelong warfarin', 'Repeat LA testing after at least 12 weeks', 'Repeat LA testing tomorrow on heparin', 'Disregard it, because LA is never present in men', 'Confirm it with a thrombin time'], answer: 1, why: 'A single positive LA does not establish persistence: repeat after at least 12 weeks. A high CRP can prolong phospholipid-dependent tests and give a false positive, and testing on UFH adds false-positive screens and mixes. The thrombin time does not detect LA.', src: ['lb-devreese-2021', 'lb-la-anticoag-2022'] },
];

const fcMixing: Flashcard[] = [
  { id: 'fc-mixing-1', topic: 'mixing', front: 'Mixing study', back: 'Patient plasma 1:1 with normal pooled plasma; repeat the PT or aPTT. Corrects with deficiency, stays long with an inhibitor.' },
  { id: 'fc-mixing-2', topic: 'mixing', front: 'Index of circulating anticoagulant (Rosner)', back: 'ICA = (mix - NPP) / patient x 100; correction if at or below the local cut-off (ICSH: <=15).' },
  { id: 'fc-mixing-3', topic: 'mixing', front: 'Percent correction', back: '(patient - mix) / (patient - NPP) x 100; ICSH: >=70% suggests correction.' },
  { id: 'fc-mixing-4', topic: 'mixing', front: 'Incubated mix conditions', back: '2 h at 37 C, with patient and NPP incubated separately as controls.' },
  { id: 'fc-mixing-5', topic: 'mixing', front: 'Pattern of an acquired FVIII inhibitor', back: 'Immediate mix corrects or nearly corrects; incubated mix prolongs (time- and temperature-dependent).' },
  { id: 'fc-mixing-6', topic: 'mixing', front: 'ISTH 2020 LA test systems', back: 'dRVVT and an LA-sensitive aPTT (silica preferred), each with screen, mix and confirm.' },
  { id: 'fc-mixing-7', topic: 'mixing', front: 'LA confirm step', back: 'Same test with high phospholipid (bilayer or hexagonal phase); shortening confirms phospholipid dependence.' },
  { id: 'fc-mixing-8', topic: 'mixing', front: 'LA cut-offs', back: '99th percentile of at least 120 normals, as normalised ratios (patient / NPP).' },
  { id: 'fc-mixing-9', topic: 'mixing', front: 'When is LA positive?', back: 'When one of the two test systems is positive through screen, mix and confirm.' },
  { id: 'fc-mixing-10', topic: 'mixing', front: 'LA testing on a DOAC', back: 'At least 48 h after the last dose (longer in renal impairment) or after DOAC adsorption.' },
  { id: 'fc-mixing-11', topic: 'mixing', front: 'Bethesda unit', back: 'Amount of inhibitor that leaves 50% residual FVIII after 2 h at 37 C. BU = log(RA) / log(0.5) x dilution.' },
  { id: 'fc-mixing-12', topic: 'mixing', front: 'Valid residual activity range in the Bethesda assay', back: '25-75% (0.4-2.0 BU before the dilution factor).' },
  { id: 'fc-mixing-13', topic: 'mixing', front: 'Nijmegen modification', back: 'NPP buffered with 0.1 M imidazole to pH 7.4; FVIII-deficient plasma in the control mix.' },
  { id: 'fc-mixing-14', topic: 'mixing', front: 'Low- vs high-responding inhibitor', back: 'Low <5 BU; high >=5 BU. Positive FVIII inhibitor >0.6 BU (WFH).' },
  { id: 'fc-mixing-15', topic: 'mixing', front: 'Triple positivity', back: 'LA + anticardiolipin + anti-beta2GPI; high risk of first thrombosis and recurrence.' },
];

const caseMixing: CaseFile[] = [
  {
    id: 'case-mixing-1', topic: 'mixing', title: 'A long aPTT before tonsillectomy', setting: 'Pediatric ENT pre-assessment, synthetic patient',
    steps: [
      { prompt: 'A 5-year-old girl with obstructive sleep apnea is listed for adenotonsillectomy. She has had a dental extraction and many falls with no unusual bleeding; no family history. A screen was sent anyway. What is the key question?', data: [{ label: 'PT', value: '12.4 s (11-14)' }, { label: 'aPTT', value: '49 s (26-36)', flag: 'high' }, { label: 'Platelets', value: '298 x 10^9/L' }, { label: 'Recent illness', value: 'Upper respiratory infection 2 weeks ago' }], choices: [
        { text: 'Whether this is hemophilia A, so FVIII can be given before surgery', feedback: 'With a negative bleeding history after real hemostatic challenges, hemophilia is unlikely; treating before testing would be wrong.' },
        { text: 'Deficiency or inhibitor, with a negative history?', correct: true, feedback: 'Right. Confirm on a fresh sample, then mix. In children, LA and FXII deficiency are the commonest causes.' },
        { text: 'Whether surgery should be cancelled for a year', feedback: 'Most isolated long aPTTs in children are LA or FXII deficiency and do not raise bleeding risk.' },
      ] },
      { prompt: 'The repeat aPTT is 48 s. A 1:1 mix with NPP (30 s) gives 39 s immediately. Calculate the ICA and interpret it against a local cut-off of 15.', data: [{ label: 'Patient aPTT', value: '48 s', flag: 'high' }, { label: 'NPP', value: '30 s' }, { label: 'Immediate mix', value: '39 s', flag: 'high' }], choices: [
        { text: 'ICA 30: corrected, so a factor deficiency', feedback: 'Check the formula: (39 - 30) / 48 x 100 = 18.8, not 30.' },
        { text: 'The mix moved halfway back to normal, so call it corrected', feedback: 'There is no "50% toward normal" standard; use a validated cut-off.' },
        { text: 'ICA 18.8: not corrected, so an inhibitor', correct: true, feedback: 'Right. A non-correcting mix without bleeding points to lupus anticoagulant.' },
      ] },
      { prompt: 'Which tests follow, per ISTH 2020?', choices: [
        { text: 'dRVVT and LA-sensitive aPTT: screen, mix, confirm', correct: true, feedback: 'Right. Run mix and confirm simultaneously on a prolonged screen; one positive system is enough.' },
        { text: 'Bethesda assay for an FVIII inhibitor, then factor assays', feedback: 'Children without bleeding rarely have FVIII inhibitors; the Bethesda assay quantifies, it does not screen for LA.' },
        { text: 'Thrombin time and reptilase time only', feedback: 'They detect heparin and fibrinogen problems, not LA.' },
      ] },
      { prompt: 'Results return. Interpret them.', data: [{ label: 'dRVVT screen ratio', value: '1.42 (cut-off 1.20)', flag: 'high' }, { label: 'dRVVT mix ratio', value: '1.28 (cut-off 1.15)', flag: 'high' }, { label: 'dRVVT screen/confirm', value: '1.36 (cut-off 1.13)', flag: 'high' }, { label: 'FVIII, FIX, FXI', value: '92%, 88%, 81%' }, { label: 'FXII', value: '76%' }], choices: [
        { text: 'LA positive, factors normal', correct: true, feedback: 'Right. Screen, mix and confirm are all positive in the dRVVT system.' },
        { text: 'LA negative because the aPTT system was not reported', feedback: 'One positive system is enough.' },
        { text: 'FXII deficiency', feedback: 'FXII is 76%, which does not explain the aPTT.' },
      ] },
      { prompt: 'What do you advise the surgeon?', choices: [
        { text: 'Cancel surgery until the LA disappears', feedback: 'LA without a bleeding history does not raise surgical bleeding risk; delay is not needed.' },
        { text: 'Proceed with surgery as planned', correct: true, feedback: 'Right. Post-infectious LA in children is often transient. Check FII (and the PT) if there is any bleeding, to catch LA-hypoprothrombinemia.' },
        { text: 'Give fresh frozen plasma to normalise the aPTT before surgery', feedback: 'Plasma does not neutralise LA and exposes her to transfusion risk.' },
      ] },
    ],
    takeaway: 'In a child with a negative bleeding history, an isolated long aPTT is usually LA or FXII deficiency: mix, run the ISTH LA tests, and proceed with surgery when no bleeding disorder is found.',
    src: ['lb-li-2016', 'lb-martini-2024', 'lb-song-2021', 'lb-isth-la-2020', 'lb-kumano-2019'],
  },
  {
    id: 'case-mixing-2', topic: 'mixing', title: 'Bruising in an older woman: the incubated mix', setting: 'Emergency department, synthetic patient',
    steps: [
      { prompt: 'A 76-year-old woman with rheumatoid arthritis has had spreading bruises on her arms and thigh for a week. Hb 84 g/L. She takes no anticoagulant. Interpret the screen.', data: [{ label: 'PT', value: '12.6 s (11-14)' }, { label: 'aPTT', value: '74 s (26-36)', flag: 'high' }, { label: 'Fibrinogen (Clauss)', value: '4.2 g/L (420 mg/dL)' }, { label: 'Platelets', value: '305 x 10^9/L' }, { label: 'Hb', value: '84 g/L', flag: 'low' }], choices: [
        { text: 'Lupus anticoagulant explains the bleeding', feedback: 'LA prolongs the aPTT but is linked to thrombosis, not bleeding.' },
        { text: 'Possible acquired hemophilia A', correct: true, feedback: 'Right. New bleeding in an older adult with autoimmune disease is the classic setting.' },
        { text: 'Vitamin K deficiency from poor dietary intake', feedback: 'Vitamin K deficiency lengthens the PT first; her PT is normal.' },
      ] },
      { prompt: 'The mixing study returns. What does it show?', data: [{ label: 'Immediate mix', value: '37 s (mixing cut-off 37 s)' }, { label: 'Incubated mix, 2 h 37 C', value: '58 s', flag: 'high' }, { label: 'Incubated NPP control', value: '33 s' }], choices: [
        { text: 'Correction: a factor deficiency', feedback: 'The immediate mix corrects, but the incubated mix lengthens sharply: that is not a deficiency.' },
        { text: 'An immediate-acting inhibitor such as heparin', feedback: 'Heparin would keep the immediate mix long.' },
        { text: 'A time- and temperature-dependent inhibitor', correct: true, feedback: 'Right. Incubated mixing is essential when diagnosing a FVIII inhibitor.' },
      ] },
      { prompt: 'FVIII activity is 2%. In the Nijmegen-Bethesda assay, the 1:16 dilution leaves 30% residual FVIII. What is the titre?', data: [{ label: 'FVIII:C', value: '2%', flag: 'low' }, { label: 'Residual FVIII at 1:16', value: '30%' }], choices: [
        { text: 'About 1.7 BU', feedback: 'That is log(0.3)/log(0.5) without multiplying by the dilution factor of 16.' },
        { text: 'About 11 BU', feedback: 'That multiplies the inhibited fraction (0.70) by 16. Use the log relation: log(0.30)/log(0.5) x 16.' },
        { text: 'About 28 BU', correct: true, feedback: 'Right: log(0.30)/log(0.5) = 1.74; x 16 = 27.8 BU.' },
      ] },
      { prompt: 'Is the 1:16 result acceptable for calculation?', choices: [
        { text: 'Yes: 30% is inside 25-75%', correct: true, feedback: 'Right. Outside 25-75%, test another dilution.' },
        { text: 'No: only 50% residual is acceptable', feedback: '50% defines 1 BU, but the assay accepts 25-75% residual.' },
        { text: 'No: titres above 5 BU cannot be measured', feedback: 'High titres are measured by diluting further; above 5 BU is called high-responding.' },
      ] },
    ],
    takeaway: 'New bleeding with an isolated long aPTT in an older adult needs an incubated mix: correction at first and prolongation after 2 h at 37 C means an FVIII inhibitor; quantify it from a 25-75% residual dilution.',
    src: ['lb-icsh-mix-2024', 'lb-kamali-2025', 'lb-duncan-2013', 'lb-miller-2017', 'lb-wfh-inhib'],
  },
];



export const DOMAIN: Domain = {
  sources,
  topics: [screening, preanalytic, mixing],
  questions: [...qScreening, ...qPreanalytic, ...qMixing],
  flashcards: [...fcScreening, ...fcPreanalytic, ...fcMixing],
  cases: [...caseScreening, ...casePreanalytic, ...caseMixing],
  notConfirmed: [
    'CLSI H21 6th edition (2024) full text was not opened; the stability limits (PT 24 h, aPTT 4 h, UFH aPTT 1 h, FV/FVIII 3 h) come from a 2016 review based on the earlier edition and may differ in the current standard.',
    'CLSI PRE02 (2025, replacing GP41) was read only as a publisher summary; the order of draw is taken from the CLSI GP41 summary and assumed unchanged.',
    'The hematocrit citrate formula and the heparinised-line discard rule (5 mL or 6 x dead space) were read on a reference laboratory web page citing CLSI H21, not in the standard itself.',
    'The ISTH 2020 lupus anticoagulant guidance full text could not be opened (publisher refused the fetch); its details come from the abstract and from two secondary sources, one by the same first author.',
    'The ICSH 2024 mixing-test cut-offs (>=70% correction or Rosner index <=15) come from a 2026 study that applied them, not from the ICSH full text.',
    'Kasper 1975 (Bethesda assay) was not read; the unit definition and 2 h at 37 C incubation come from a 2013 methods chapter abstract and a 2013 CDC study.',
    'Double centrifugation for LA testing is confirmed; the reason given (residual platelets neutralise a weak LA) was not quoted from a primary text.',
    'That pediatric LA is often transient and post-infectious, and that LA-hypoprothrombinemia is caused by clearing anti-prothrombin antibodies, rest on abstracts and standard teaching rather than full-text guideline wording.',
    'The pattern interpreter notes on prekallikrein deficiency (aPTT shortens with longer preincubation) and on FV/FVIII in liver disease are standard teaching, not quoted from a checked source.',
    'The 2025 ISTH SSC antiphospholipid antibody guidance was read as an abstract only.',
    'The mixing-study, clot-waveform and Westgard simulators use teaching models; their numbers illustrate patterns and are not measured data.',
  ],
};
