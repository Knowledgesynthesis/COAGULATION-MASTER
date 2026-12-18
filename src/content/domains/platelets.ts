import type { CaseFile, Domain, Flashcard, Question, Source, Topic } from '../types';

/* Platelet domain: thrombocytopenia and ITP, thrombotic microangiopathies, heparin-induced thrombocytopenia.
   Every value is traced in /mnt/project-files/coagulation-work/verified-platelets.md.
   Platelet counts are x10^9/L, the same number as x10^3/µL. */

const sources: Source[] = [
  // ── thrombocytopenia and ITP
  { id: 'pl-ash-2026', label: 'Cuker et al. American Society of Hematology 2026 focused update of the 2019 guidelines for immune thrombocytopenia (adult first- and second-line therapy). Blood Adv 2026;10:7076-97', year: 2026, url: 'https://doi.org/10.1182/bloodadvances.2026021269' },
  { id: 'pl-ash-2019', label: 'Neunert et al. American Society of Hematology 2019 guidelines for immune thrombocytopenia. Blood Adv 2019;3:3829-66', year: 2019, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6963252/' },
  { id: 'pl-icr-2019', label: 'Provan et al. Updated international consensus report on the investigation and management of primary immune thrombocytopenia. Blood Adv 2019;3:3780-817', year: 2019, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6880896/', note: 'full text read; the pediatric and response sections were cut off in the copy read' },
  { id: 'pl-iwg-2009', label: 'Rodeghiero et al. Standardization of terminology, definitions and outcome criteria in immune thrombocytopenic purpura of adults and children: report from an international working group. Blood 2009;113:2386-93', year: 2009, url: 'https://doi.org/10.1182/blood-2008-07-162503', note: 'publisher page refused the fetch; definitions read in a secondary review (PMC5813736)' },
  { id: 'pl-rilza-fda-2025', label: 'US FDA. FDA approves drug to treat adults with persistent or chronic immune thrombocytopenia (rilzabrutinib, Wayrilz), 2025', year: 2025, url: 'https://www.fda.gov/drugs/news-events-human-drugs/fda-approves-drug-treat-adults-persistent-or-chronic-immune-thrombocytopenia' },
  { id: 'pl-avatrombopag-label', label: 'Doptelet (avatrombopag) US prescribing information, 2026', year: 2026, url: 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210238Orig1s010lbl.pdf' },
  { id: 'pl-romiplostim-label', label: 'Nplate (romiplostim) US prescribing information (DailyMed)', year: 2025, url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=c45f9a58-37c1-4f76-8e36-97d38c577037' },
  { id: 'pl-eltrombopag-label', label: 'Promacta (eltrombopag) US prescribing information (DailyMed)', year: 2025, url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=52ba8e06-aa7d-caa6-e063-6294a90a5ce5' },
  { id: 'pl-fostamatinib-label', label: 'Tavalisse (fostamatinib) US prescribing information, 2018', year: 2018, url: 'https://www.accessdata.fda.gov/drugsatfda_docs/nda/2018/209299Orig1s000Lbl.pdf' },
  { id: 'pl-ictmg-fnait-2019', label: 'Lieberman et al. Fetal and neonatal alloimmune thrombocytopenia: recommendations for evidence-based practice, an international approach (ICTMG). Br J Haematol 2019;185:549-62', year: 2019, url: 'https://doi.org/10.1111/bjh.15813', note: 'abstract only' },
  { id: 'pl-arnold-ditp-2013', label: 'Arnold et al. Approach to the diagnosis and management of drug-induced immune thrombocytopenia. Transfus Med Rev 2013;27:137-45', year: 2013, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3728035/', note: 'abstract only' },
  { id: 'pl-lardinois-2021', label: 'Lardinois et al. Pseudothrombocytopenia: a review on causes, occurrence and clinical implications. J Clin Med 2021;10:594', year: 2021, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7915523/' },
  // ── thrombotic microangiopathy
  { id: 'pl-isth-ttp-dx', label: 'Zheng et al. ISTH guidelines for the diagnosis of thrombotic thrombocytopenic purpura. J Thromb Haemost 2020;18:2486-95', year: 2020, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8146131/' },
  { id: 'pl-isth-ttp-tx', label: 'Zheng et al. ISTH guidelines for treatment of thrombotic thrombocytopenic purpura. J Thromb Haemost 2020;18:2496-502', year: 2020, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8091490/', note: 'recommendations read as restated in the 2025 focused update' },
  { id: 'pl-isth-ttp-2025', label: 'Zheng et al. 2025 focused update of the ISTH guidelines for the treatment of thrombotic thrombocytopenic purpura. J Thromb Haemost 2025;23:3711-32', year: 2025, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13470878/' },
  { id: 'pl-bendapudi-2017', label: 'Bendapudi et al. Derivation and external validation of the PLASMIC score for rapid assessment of adults with thrombotic microangiopathies. Lancet Haematol 2017;4:e157-64', year: 2017, url: 'https://doi.org/10.1016/S2352-3026(17)30026-1', note: 'abstract only; score items and bands from ISTH 2020 Table 1' },
  { id: 'pl-caplacizumab-label', label: 'Cablivi (caplacizumab-yhdp) US prescribing information, 2025', year: 2025, url: 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/761112s018lbl.pdf' },
  { id: 'pl-adzynma-label', label: 'Adzynma (ADAMTS13, recombinant-krhn) US prescribing information, 2023', year: 2023, url: 'https://www.fda.gov/media/173756/download' },
  { id: 'pl-icsh-2021', label: 'Zini et al. ICSH recommendations for identification, diagnostic value and quantitation of schistocytes: 2021 update. Int J Lab Hematol 2021;43:1264-71', year: 2021, url: 'https://doi.org/10.1111/ijlh.13682', note: 'abstract only' },
  { id: 'pl-eculizumab-label', label: 'Soliris (eculizumab) US prescribing information, 2026', year: 2026, url: 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/125166s454lbl.pdf' },
  { id: 'pl-ravulizumab-label', label: 'Ultomiris (ravulizumab-cwvz) US prescribing information, 2024', year: 2024, url: 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/761108s037lbl.pdf' },
  { id: 'pl-idsa-2017', label: 'Shane et al. 2017 Infectious Diseases Society of America clinical practice guidelines for the diagnosis and management of infectious diarrhea. Clin Infect Dis 2017;65:e45-80', year: 2017, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5850553/' },
  { id: 'pl-preg-tma-2021', label: 'Zununi Vahed et al. Thrombotic microangiopathy during pregnancy. Microvasc Res 2021', year: 2021, url: 'https://doi.org/10.1016/j.mvr.2021.104226', note: 'abstract only' },
  // ── heparin-induced thrombocytopenia
  { id: 'pl-ash-hit-2018', label: 'Cuker et al. American Society of Hematology 2018 guidelines for management of venous thromboembolism: heparin-induced thrombocytopenia. Blood Adv 2018;2:3360-92', year: 2018, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6258919/' },
  { id: 'pl-lo-2006', label: 'Lo et al. Evaluation of pretest clinical score (4 T’s) for the diagnosis of heparin-induced thrombocytopenia in two clinical settings. J Thromb Haemost 2006;4:759-65', year: 2006, url: 'https://doi.org/10.1111/j.1538-7836.2006.01787.x', note: 'abstract only; item wording from May and Cuker 2024' },
  { id: 'pl-may-cuker-2024', label: 'May and Cuker. Practical guide to the diagnosis and management of heparin-induced thrombocytopenia. Hematology Am Soc Hematol Educ Program 2024;2024:388-95', year: 2024, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11665626/' },
  { id: 'pl-chest-hit-2012', label: 'Linkins et al. Treatment and prevention of heparin-induced thrombocytopenia: antithrombotic therapy and prevention of thrombosis, 9th ed (ACCP). Chest 2012;141:e495S-530S', year: 2012, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3278058/' },
  { id: 'pl-argatroban-label', label: 'Argatroban injection US prescribing information, 2026', year: 2026, url: 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/020883s021lbl.pdf' },
  { id: 'pl-aats-hit-2026', label: 'Chatterjee et al. 2026 American Association for Thoracic Surgery expert consensus document: diagnosis and management of heparin-induced thrombocytopenia in patients who undergo cardiac surgery. J Thorac Cardiovasc Surg 2026;172:487-509', year: 2026, url: 'https://doi.org/10.1016/j.jtcvs.2026.03.619', note: 'abstract only' },
  { id: 'pl-isth-cpb-2026', label: 'Pishko et al. Management of anticoagulation in patients with HIT requiring cardiac surgery with cardiopulmonary bypass: guidance from the ISTH SSC. J Thromb Haemost 2026;24:3369-91', year: 2026, url: 'https://doi.org/10.1016/j.jtha.2026.05.029', note: 'abstract only' },
  { id: 'pl-vitt-2021', label: 'Zazzeron et al. Comparison of published guidelines for management of coronavirus disease 2019 vaccine-induced thrombotic thrombocytopenia. Crit Care Explor 2021;3:e0519', year: 2021, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8425820/', note: 'secondary comparison of ISTH, ASH, CDC and other guidance' },
  { id: 'pl-anti-pf4-2026', label: 'Warkentin and Greinacher. Platelet-activating anti-platelet factor 4 disorders. N Engl J Med 2026;395:478-91', year: 2026, url: 'https://doi.org/10.1056/NEJMra2502459', note: 'abstract only' },
];

/* ═══════════════════════════ 1. Thrombocytopenia and ITP */

const thr: Topic = {
  id: 'thrombocytopenia',
  name: 'Thrombocytopenia and ITP',
  short: 'ITP',
  pillar: 'platelets',
  hue: 280,
  icon: 'Droplets',
  oneLiner: 'Confirm the count is real, find the cause from the smear, the drugs and the setting, then treat ITP by bleeding and age, not by the number alone.',
  bigIdeas: [
    'First prove the low count: EDTA-dependent clumping gives a false low count in about 1 in 370 to 1 in 3300 people (0.03-0.27%); look at the smear or recount in citrate.',
    'Sort the cause by mechanism (less production, more destruction or consumption, pooling in the spleen, dilution) and by setting: a well child after a virus, a sick adult on new drugs, a pregnant woman, a newborn.',
    'ITP is a diagnosis of exclusion with a count <100 × 10⁹/L. Phases: newly diagnosed (<3 months), persistent (3-12 months), chronic (>12 months).',
    'Most children with ITP recover without treatment; observe a child with no or skin-only bleeding. Adults with a count <30 × 10⁹/L get treatment.',
    'ASH 2026: adults needing first-line therapy should get corticosteroids plus rituximab or plus a thrombopoietic agent; after steroids fail, a thrombopoietic agent is the strong choice; splenectomy waits at least a year.',
    'Life-threatening bleeding: IV corticosteroids plus IVIG at once, and platelet transfusion is not postponed.',
  ],
  tools: ['plt-differential', 'plt-trend', 'itp-pathway'],
  facts: [
    { title: 'Terms and units', body: '- Platelet counts: × 10⁹/L, the same number as × 10³/µL. Most laboratories set the lower limit near 150 × 10⁹/L; ranges are laboratory-specific.\n- ITP (immune thrombocytopenia): platelet count <100 × 10⁹/L with no other cause. The IWG chose 100 because counts of 100-150 are common in healthy people and rarely progress.\n- Primary ITP: no associated condition. Secondary ITP: with another disease or drug (for example lupus, HIV, HCV, H. pylori, CLL).', src: ['pl-iwg-2009'] },
    { title: 'ITP phases and severity (IWG 2009)', body: '- Newly diagnosed: <3 months from diagnosis.\n- Persistent: 3-12 months.\n- Chronic: >12 months.\n- Severe ITP: bleeding at presentation that needs treatment, or new bleeding needing more treatment or a dose increase.\n- Refractory: severe ITP after splenectomy (IWG 2009 wording).', src: ['pl-iwg-2009', 'pl-ash-2019'] },
    { title: 'Response criteria (IWG)', body: '- Complete response (CR): count ≥100 × 10⁹/L.\n- Response (R): count ≥30 × 10⁹/L and more than double the baseline.\n- Each measured on 2 occasions more than 7 days apart, with no bleeding.\n- Remission (ICR 2019): count ≥30 with no treatment.', src: ['pl-iwg-2009', 'pl-icr-2019'] },
    { title: 'Pseudothrombocytopenia', body: '- EDTA exposes hidden epitopes on GPIIb/IIIa; naturally occurring, cold-reacting (0-4 °C) antibodies then clump platelets in the tube. Prevalence 0.03-0.27%.\n- A clump is ≥5 platelets. Platelet satellitism (platelets ringing neutrophils) occurs in about 1 in 12,000 counts.\n- Fix: look at the smear; recount in citrate (multiply by about 1.1, though 1.17-1.25 has been reported) and analyse quickly. Amikacin additive works inconsistently.\n- It causes no bleeding and needs no treatment.', src: ['pl-lardinois-2021', 'pl-icr-2019'] },
    { title: 'Mechanisms and smear clues', body: '- Less production: marrow failure, infiltration, B12/folate lack, inherited thrombocytopenia (look for giant platelets or abnormal neutrophils).\n- More destruction or consumption: ITP (large platelets, otherwise normal smear), drug-induced immune thrombocytopenia, HIT, TMA (schistocytes), DIC.\n- Pooling: hypersplenism (portal hypertension).\n- Dilution: massive transfusion.\nThe smear separates these faster than any single test.', src: ['pl-icr-2019', 'pl-lardinois-2021'] },
    { title: 'ITP work-up (ICR 2019)', body: '- History, examination, full blood count and a smear reviewed by an expert; exclude EDTA pseudothrombocytopenia.\n- Test for H. pylori in typical adult ITP and treat if positive.\n- Look for secondary causes (viral infection, autoimmune disease, lymphoproliferative disease, drugs).\n- ITP stays a diagnosis of exclusion: a rise after corticosteroids or IVIG supports it.', src: ['pl-icr-2019'] },
    { title: 'Adults: who to treat and where (ASH 2019, retained)', body: '- Newly diagnosed, count <30 × 10⁹/L: corticosteroids rather than observation (conditional).\n- Count ≥30 with no or minor mucosal bleeding: observe (strong).\n- Newly diagnosed and count <20: admit (conditional); established ITP and count <20 without bleeding: outpatient care.\n- Count ≥20 with no or minor bleeding: outpatient.', src: ['pl-ash-2019'] },
    { title: 'Adult first line (ASH 2026)', updated: 'New 2026', body: '- Rituximab + corticosteroids, or a thrombopoietic agent + corticosteroids (± IVIG), rather than corticosteroids alone or MMF + corticosteroids (conditional, low certainty).\n- Neither available: corticosteroids alone rather than MMF.\n- A short (≤2 weeks) course of corticosteroids ± IVIG to raise diagnostic confidence first is reasonable.\n- Taper corticosteroids once the thrombopoietic agent works.', src: ['pl-ash-2026'] },
    { title: 'First-line doses (adult)', body: '- Dexamethasone 40 mg/day × 4 days, 1-3 cycles 2-4 weeks apart; or prednis(ol)one 0.5-2 mg/kg/day (ICR caps 1 mg/kg at 80 mg/day). Limit corticosteroids to ≤6 weeks including taper (strong).\n- IVIG 1 g/kg on 1-2 days (or 0.4 g/kg/day × 5 days).\n- Anti-D 50-75 µg/kg once.\n- Rituximab 375 mg/m² weekly × 4 (biosimilars acceptable).', src: ['pl-ash-2026', 'pl-ash-2019', 'pl-icr-2019'] },
    { title: 'Adult second line (ASH 2026)', updated: 'New 2026', body: '- After corticosteroid failure: a thrombopoietic agent (strong, moderate certainty) or rituximab (conditional).\n- If neither: a BTK inhibitor, MMF or a SYK inhibitor (conditional, very low certainty). Azathioprine is a lower-cost option and usable in pregnancy; MMF is contraindicated in pregnancy.\n- Thrombopoietic agents are treated as interchangeable; switching between them is acceptable.\n- Splenectomy: delay at least 1 year from diagnosis; vaccinate ≥2 weeks before; follow up at least yearly.', src: ['pl-ash-2026'] },
    { title: 'Thrombopoietin receptor agonists (US labels)', updated: 'Avatrombopag children 2025', body: '- Romiplostim: 1 µg/kg SC weekly; raise by 1 µg/kg weekly while count <50; max 10 µg/kg. Children ≥1 year with ITP ≥6 months.\n- Eltrombopag: 50 mg daily (25 mg in East/Southeast Asian ancestry or hepatic impairment; 25 mg at age 1-5 years); max 75 mg. Boxed warning: hepatotoxicity; hepatic decompensation with interferon in HCV.\n- Avatrombopag: 20 mg daily with food (adults and children ≥6 years); 10 mg sprinkle at 1 to <6 years; max 40 mg/day. Children ≥1 year approved in 2025. Target count ≥50.', src: ['pl-romiplostim-label', 'pl-eltrombopag-label', 'pl-avatrombopag-label'] },
    { title: 'SYK and BTK inhibitors', updated: 'Rilzabrutinib FDA 2025', body: '- Fostamatinib (SYK): adults with chronic ITP; 100 mg twice daily, 150 mg twice daily if count <50 after 4 weeks; stop at 12 weeks without response.\n- Rilzabrutinib (BTK): adults with persistent or chronic ITP and insufficient response to prior therapy; 400 mg orally twice daily. Durable response 23% vs 0% with placebo (n=202, 24 weeks).', src: ['pl-fostamatinib-label', 'pl-rilza-fda-2025', 'pl-ash-2026'] },
    { title: 'Children with ITP (ASH 2019)', body: '- No or skin-only bleeding: observe rather than give corticosteroids, IVIG (strong) or anti-D (strong); outpatient care.\n- If treating: corticosteroids ≤7 days (strong). Prednisone 2-4 mg/kg/day (max 120 mg/day) for 5-7 days rather than dexamethasone 0.6 mg/kg/day (max 40 mg) × 4 days. IVIG or anti-D are alternatives.\n- Second line: TPO-RA rather than rituximab or splenectomy; rituximab rather than splenectomy.\n- Remission by 1 year: 74% under age 1, 67% at 1-6 years, 62% at 10-20 years.', src: ['pl-ash-2019'] },
    { title: 'ITP emergencies (ICR 2019)', body: '- IV corticosteroids plus IVIG together.\n- Platelet transfusion must not be postponed in life-threatening bleeding.\n- Add a TPO-RA if there is no response.\n- Tranexamic acid 15-20 mg/kg every 8 hours by mouth for procedures or ongoing bleeding risk.\nASH 2019 did not address emergencies.', src: ['pl-icr-2019', 'pl-ash-2019'] },
    { title: 'Drug-induced immune thrombocytopenia', body: '- Nadir often <20 × 10⁹/L; onset 5-10 days after first exposure, or within hours of re-exposure, or of a first dose of a GPIIb/IIIa antagonist (fiban, abciximab).\n- Common drugs: quinine (including tonic water), quinidine, trimethoprim-sulfamethoxazole, vancomycin.\n- Mechanisms: drug-dependent antibodies, haptens, fiban-dependent antibodies, drug-induced autoantibodies, immune complexes (heparin).\n- Stop the drug; recovery usually follows within days. Confirm by a drug-dependent antibody test.', src: ['pl-arnold-ditp-2013'] },
    { title: 'Fetal and neonatal alloimmune thrombocytopenia (FNAIT)', body: '- Maternal antibodies against a paternal human platelet antigen (most often HPA-1a) cross the placenta and destroy fetal platelets; it can cause fetal or neonatal intracranial haemorrhage (ICH), even in a first pregnancy.\n- Next pregnancy (ICTMG 2019): fetal HPA typing; maternal IVIG, started as early as 12 weeks after a previous FNAIT-related ICH.\n- Neonate: HPA-selected platelets; unselected platelets if selected ones are not available at once.', src: ['pl-ictmg-fnait-2019'] },
    { title: 'Pregnancy', body: '- Gestational thrombocytopenia: about 10% of pregnancies; counts <100 in about 1% and <80 in about 0.1%. Mild, late, harmless to the baby; a count <80 points to another cause.\n- ITP in pregnancy: counts of 20-30 are safe for most of pregnancy; ≥50 is preferred for delivery.\n- Preeclampsia/HELLP, TTP and complement HUS overlap in late pregnancy and post partum (see TMA).', src: ['pl-icr-2019', 'pl-preg-tma-2021'] },
  ],
  traps: [
    'Treating EDTA clumping: look at the smear before any work-up or transfusion.',
    'Giving IVIG or steroids to a well child with skin bleeding only: observation is the recommendation, regardless of the count.',
    'Prolonging corticosteroids beyond 6 weeks in adults (or beyond 7 days in children) in the hope of a cure.',
    'Waiting for a count before transfusing platelets in intracranial bleeding: give platelets with IV steroids and IVIG at once.',
    'Starting eltrombopag at 50 mg in a patient of East or Southeast Asian ancestry or with liver disease: start at 25 mg.',
    'Splenectomy in the first year: ASH 2026 says delay at least 12 months, because many patients remit.',
    'Missing quinine in tonic water or bitter drinks as the cause of a sudden count of 3.',
    'Calling a count of 70 in late pregnancy "gestational": below 80, look for ITP, preeclampsia/HELLP or TMA.',
  ],
};

const thrQ: Question[] = [
  { id: 'thrombocytopenia-1', topic: 'thrombocytopenia', stem: 'A 45-year-old man has a pre-operative platelet count of 38 × 10⁹/L on an automated analyser. He has no bruising, no bleeding and normal counts 2 years ago. Haemoglobin and white count are normal. What is the next step?', choices: ['Bone marrow aspirate and trephine biopsy before surgery', 'Prednisone 1 mg/kg/day for 2 weeks', 'Review the blood smear and recount in citrate', 'Cancel surgery and refer for splenectomy'], answer: 2, why: 'An isolated low count with no bleeding is EDTA-dependent pseudothrombocytopenia until the smear shows otherwise; clumps of ≥5 platelets and a normal citrate count settle it. Steroids, marrow examination or splenectomy treat a disease he may not have.', src: ['pl-lardinois-2021', 'pl-icr-2019'] },
  { id: 'thrombocytopenia-2', topic: 'thrombocytopenia', stem: 'A 4-year-old girl has had petechiae and bruises for 2 days, 2 weeks after a cold. She is well, has no mucosal bleeding, no hepatosplenomegaly, and her smear shows only few, large platelets. Count 9 × 10⁹/L. What does ASH 2019 recommend?', choices: ['Observation as an outpatient, with follow-up', 'IVIG 1 g/kg to raise the count above 20', 'Prednisone 4 mg/kg/day for 4 weeks', 'Admission for platelet transfusion and daily counts'], answer: 0, why: 'For children with no or skin-only bleeding ASH 2019 recommends observation over corticosteroids, IVIG (strong) or anti-D, and outpatient care, whatever the count. Steroids, if used, are for ≤7 days, and platelet transfusion is for life-threatening bleeding.', src: ['pl-ash-2019'] },
  { id: 'thrombocytopenia-3', topic: 'thrombocytopenia', stem: 'A 32-year-old woman with newly diagnosed ITP has a count of 14 × 10⁹/L and gum bleeding. She has no contraindications and all agents are available. Which first-line regimen does the 2026 ASH focused update suggest?', choices: ['Dexamethasone 40 mg/day for 4 days alone', 'Mycophenolate mofetil plus corticosteroids from day 1', 'Prednisone for 3 months with a slow taper', 'Corticosteroids plus rituximab or a TPO-RA'], answer: 3, why: 'ASH 2026 suggests rituximab or a thrombopoietic agent added to corticosteroids (± IVIG) over corticosteroids alone or MMF plus corticosteroids. Steroids alone are the fallback only if neither add-on is available, and steroid courses should not exceed 6 weeks.', src: ['pl-ash-2026'] },
  { id: 'thrombocytopenia-4', topic: 'thrombocytopenia', stem: 'A 58-year-old man with ITP for 5 months relapsed to 12 × 10⁹/L after two dexamethasone cycles. Which next therapy has a strong recommendation in ASH 2026?', choices: ['Splenectomy after vaccination', 'A thrombopoietic agent', 'Mycophenolate mofetil', 'Azathioprine'], answer: 1, why: 'After corticosteroid failure, a thrombopoietic agent is the one strong recommendation (moderate certainty); rituximab is a conditional alternative. Splenectomy should wait at least a year from diagnosis, and MMF or azathioprine are later options when neither preferred agent is available.', src: ['pl-ash-2026'] },
  { id: 'thrombocytopenia-5', topic: 'thrombocytopenia', stem: 'A 70-year-old woman on a cardiac ward has a count fall from 220 to 6 × 10⁹/L on day 7 of IV vancomycin, with wet purpura. She has had no heparin. Which is the most likely cause and step?', choices: ['HIT; start argatroban now', 'Primary ITP; start rituximab', 'Drug-induced ITP; stop vancomycin', 'TTP; send ADAMTS13 and start plasma exchange'], answer: 2, why: 'A severe fall (nadir <20) 5-10 days after starting a known culprit such as vancomycin is typical of drug-induced immune thrombocytopenia; stopping the drug is the treatment. HIT needs heparin and rarely drops below 20; TTP needs schistocytes; primary ITP is a diagnosis made only once drugs are excluded.', src: ['pl-arnold-ditp-2013'] },
  { id: 'thrombocytopenia-6', topic: 'thrombocytopenia', stem: 'A term newborn has diffuse petechiae and a count of 12 × 10⁹/L on day 1. The mother’s count is normal and she has no history of ITP. Head ultrasound is normal. What is the most likely diagnosis?', choices: ['Maternal ITP with antibody transfer', 'Fetal and neonatal alloimmune thrombocytopenia', 'Congenital thrombotic thrombocytopenic purpura (Upshaw-Schulman)', 'Gestational thrombocytopenia'], answer: 1, why: 'A severely low count in a well term infant whose mother has a normal count points to FNAIT, caused by maternal antibody against a paternal HPA (most often HPA-1a). Maternal ITP would show a low maternal count or history, gestational thrombocytopenia affects the mother, and cTTP would bring haemolysis.', src: ['pl-ictmg-fnait-2019'] },
  { id: 'thrombocytopenia-7', topic: 'thrombocytopenia', stem: 'A 28-year-old woman at 35 weeks has a count of 112 × 10⁹/L; at booking it was 180. Blood pressure, liver enzymes and smear are normal. What is the most likely explanation?', choices: ['HELLP syndrome', 'Immune TTP', 'Primary ITP needing dexamethasone', 'Gestational thrombocytopenia'], answer: 3, why: 'Gestational thrombocytopenia affects about 10% of pregnancies, usually late and mild; only about 1% fall below 100 and 0.1% below 80. HELLP needs haemolysis, raised liver enzymes and usually hypertension; TTP needs schistocytes; a mild late fall without bleeding needs no treatment.', src: ['pl-icr-2019'] },
  { id: 'thrombocytopenia-8', topic: 'thrombocytopenia', stem: 'A 22-year-old with known ITP arrives with a sudden headache and a count of 4 × 10⁹/L; CT shows an acute subdural haematoma. Which management is right?', choices: ['Platelet transfusion with IV steroids and IVIG now', 'IVIG alone, then recount in 24 hours before deciding', 'Avoid platelets because they are destroyed', 'Romiplostim 10 µg/kg as a single dose'], answer: 0, why: 'In life-threatening bleeding the ICR says to give IV corticosteroids and IVIG together and not to postpone platelet transfusion; transfused platelets still help haemostasis despite a short survival. A TPO-RA acts over days and is added only if there is no response.', src: ['pl-icr-2019'] },
  { id: 'thrombocytopenia-9', topic: 'thrombocytopenia', stem: 'A 46-year-old man of Korean ancestry with chronic ITP and normal liver tests starts eltrombopag. What is the US label starting dose?', choices: ['50 mg once daily', '75 mg once daily', '12.5 mg once daily', '25 mg once daily'], answer: 3, why: 'The label starts eltrombopag at 25 mg daily in patients of East or Southeast Asian ancestry, as for hepatic impairment, because exposure is higher. 50 mg is the usual adult start, and 75 mg is the maximum dose, not a starting dose.', src: ['pl-eltrombopag-label'] },
  { id: 'thrombocytopenia-10', topic: 'thrombocytopenia', stem: 'A 9-year-old boy with ITP has epistaxis lasting 20 minutes and a count of 6 × 10⁹/L. The team decides to treat. Which first-line regimen and dose fit ASH 2019?', choices: ['Dexamethasone 40 mg/day for 4 days', 'Prednisone 2-4 mg/kg/day for 5-7 days', 'Rituximab 375 mg/m² weekly for 4 weeks', 'Prednisone 1 mg/kg/day for 6 weeks'], answer: 1, why: 'For children needing treatment, ASH 2019 suggests prednisone 2-4 mg/kg/day (max 120 mg/day) for 5-7 days rather than dexamethasone, and steroids for no more than 7 days. Rituximab is second line, after a TPO-RA, and 6 weeks is the adult limit.', src: ['pl-ash-2019'] },
];

const thrF: Flashcard[] = [
  { id: 'fc-thrombocytopenia-1', topic: 'thrombocytopenia', front: 'ITP platelet threshold (IWG)', back: '<100 × 10⁹/L, with no other cause.' },
  { id: 'fc-thrombocytopenia-2', topic: 'thrombocytopenia', front: 'ITP phases', back: 'Newly diagnosed <3 months; persistent 3-12 months; chronic >12 months.' },
  { id: 'fc-thrombocytopenia-3', topic: 'thrombocytopenia', front: 'IWG complete response vs response', back: 'CR ≥100; R ≥30 and >2 × baseline; on 2 counts >7 days apart, no bleeding.' },
  { id: 'fc-thrombocytopenia-4', topic: 'thrombocytopenia', front: 'Pseudothrombocytopenia cause and fix', back: 'EDTA-dependent cold antibodies to GPIIb/IIIa clump platelets; check the smear, recount in citrate.' },
  { id: 'fc-thrombocytopenia-5', topic: 'thrombocytopenia', front: 'Adult ITP: treat or observe?', back: 'Count <30: corticosteroids. ≥30 with no or minor bleeding: observe (strong).' },
  { id: 'fc-thrombocytopenia-6', topic: 'thrombocytopenia', front: 'Adult first line, ASH 2026', back: 'Corticosteroids + rituximab or + thrombopoietic agent (± IVIG); steroids alone only if neither available.' },
  { id: 'fc-thrombocytopenia-7', topic: 'thrombocytopenia', front: 'Dexamethasone in adult ITP', back: '40 mg/day × 4 days, 1-3 cycles 2-4 weeks apart.' },
  { id: 'fc-thrombocytopenia-8', topic: 'thrombocytopenia', front: 'IVIG dose in ITP', back: '1 g/kg on 1-2 days (or 0.4 g/kg/day × 5).' },
  { id: 'fc-thrombocytopenia-9', topic: 'thrombocytopenia', front: 'Child prednisone for ITP', back: '2-4 mg/kg/day, max 120 mg/day, for 5-7 days; steroids ≤7 days.' },
  { id: 'fc-thrombocytopenia-10', topic: 'thrombocytopenia', front: 'Splenectomy timing (ASH 2026)', back: 'Delay ≥1 year from diagnosis; vaccinate ≥2 weeks before.' },
  { id: 'fc-thrombocytopenia-11', topic: 'thrombocytopenia', front: 'Romiplostim dosing', back: '1 µg/kg SC weekly; +1 µg/kg weekly while <50; max 10 µg/kg.' },
  { id: 'fc-thrombocytopenia-12', topic: 'thrombocytopenia', front: 'Rilzabrutinib', back: 'Oral BTK inhibitor, FDA 2025 for adult persistent/chronic ITP; 400 mg twice daily.' },
  { id: 'fc-thrombocytopenia-13', topic: 'thrombocytopenia', front: 'FNAIT', back: 'Maternal anti-HPA (most often HPA-1a) antibodies destroy fetal platelets; risk of fetal ICH; maternal IVIG next pregnancy.' },
  { id: 'fc-thrombocytopenia-14', topic: 'thrombocytopenia', front: 'Gestational thrombocytopenia', back: '~10% of pregnancies; <100 in ~1%, <80 in ~0.1%; mild and late.' },
];

const thrC: CaseFile[] = [
  {
    id: 'case-thrombocytopenia-1', topic: 'thrombocytopenia', title: 'Bruises after a cold', setting: 'Pediatric clinic, 3-year-old boy (15 kg)',
    steps: [
      { prompt: 'Three weeks after a febrile cold, a 3-year-old has had bruises and petechiae for 2 days. He plays normally. Which finding would make you look beyond ITP?', data: [{ label: 'Platelets', value: '7 × 10⁹/L', flag: 'low' }, { label: 'Haemoglobin', value: '124 g/L (12.4 g/dL)' }, { label: 'White cells', value: '8.1 × 10⁹/L' }, { label: 'Smear', value: 'Few, large platelets; no blasts, no schistocytes' }],
        choices: [
          { text: 'Large platelets on the smear', feedback: 'Large platelets are expected in ITP: the marrow releases young platelets quickly.' },
          { text: 'Bone pain, lymph nodes or a big spleen', correct: true, feedback: 'Right: these suggest leukaemia or another marrow or systemic disease, which needs a marrow examination before steroids.' },
          { text: 'A viral illness with fever 3 weeks before the bruises', feedback: 'A preceding infection is the typical story of childhood ITP.' },
        ] },
      { prompt: 'Examination is normal apart from skin bleeding. No mucosal bleeding. What does ASH 2019 recommend?',
        choices: [
          { text: 'IVIG 1 g/kg to raise the count above 20', feedback: 'ASH 2019 recommends observation over IVIG (strong) for no or skin-only bleeding.' },
          { text: 'Admit for daily counts until the count is above 30', feedback: 'Outpatient care is suggested for children with no or skin-only bleeding.' },
          { text: 'Observe at home, with clear return advice', correct: true, feedback: 'Right: observation, whatever the count, with advice to return for mucosal or other bleeding.' },
          { text: 'Platelet transfusion now', feedback: 'Transfusion is for life-threatening bleeding; transfused platelets are destroyed quickly.' },
        ] },
      { prompt: 'On day 10 he has epistaxis that has lasted 30 minutes despite pressure. The team decides to treat. Which regimen?', data: [{ label: 'Platelets', value: '4 × 10⁹/L', flag: 'low' }],
        choices: [
          { text: 'Prednisone 30-60 mg/day for 5-7 days', correct: true, feedback: 'Right: 2-4 mg/kg/day × 15 kg = 30-60 mg/day (max 120), for no more than 7 days.' },
          { text: 'Dexamethasone 9 mg/day for 4 days', feedback: 'That is 0.6 mg/kg; ASH 2019 suggests prednisone over dexamethasone in children.' },
          { text: 'Prednisone 15 mg/day for 6 weeks, then a taper', feedback: 'Too low a dose for too long; steroid courses in children are ≤7 days.' },
          { text: 'Rituximab 375 mg/m² weekly × 4', feedback: 'Rituximab is a second-line option, after a TPO-RA.' },
        ] },
      { prompt: 'Eight months after diagnosis his count is 25 × 10⁹/L without bleeding. What phase is this?',
        choices: [
          { text: 'Newly diagnosed ITP', feedback: 'Newly diagnosed covers the first 3 months.' },
          { text: 'Chronic ITP', feedback: 'Chronic starts after 12 months.' },
          { text: 'Persistent ITP', correct: true, feedback: 'Right: 3-12 months from diagnosis.' },
        ] },
      { prompt: 'At 14 months (now 4 years old) he has repeated mucosal bleeding needing treatment. What second-line option does ASH 2019 suggest first?',
        choices: [
          { text: 'Splenectomy after the recommended vaccinations', feedback: 'ASH 2019 suggests a TPO-RA or rituximab over splenectomy in children.' },
          { text: 'A TPO-RA, such as eltrombopag 25 mg daily', correct: true, feedback: 'Right: a TPO-RA over rituximab and splenectomy; eltrombopag starts at 25 mg at age 1-5 years.' },
          { text: 'Rituximab', feedback: 'Rituximab is suggested after a TPO-RA, and over splenectomy.' },
        ] },
    ],
    takeaway: 'In a well child with ITP, treat bleeding, not the count: observe skin-only bleeding, give a short steroid course for real bleeding, and use a TPO-RA in chronic ITP that needs treatment.',
    src: ['pl-ash-2019', 'pl-eltrombopag-label', 'pl-iwg-2009'],
  },
  {
    id: 'case-thrombocytopenia-2', topic: 'thrombocytopenia', title: 'Wet purpura in a young woman', setting: 'Emergency department, 34-year-old woman (65 kg, 165 cm)',
    steps: [
      { prompt: 'She has gum bleeding and blood blisters in the mouth for 1 day. No drugs, no tonic water. The smear shows few large platelets and no clumps. Where should she be managed?', data: [{ label: 'Platelets', value: '12 × 10⁹/L', flag: 'low' }, { label: 'Haemoglobin', value: '128 g/L' }, { label: 'PT, aPTT, fibrinogen', value: 'Normal' }],
        choices: [
          { text: 'Outpatient, with a recount in a week', feedback: 'ASH 2019 suggests admission for newly diagnosed ITP with a count <20.' },
          { text: 'Admit to hospital', correct: true, feedback: 'Right: newly diagnosed and <20 × 10⁹/L.' },
          { text: 'ICU for platelet transfusion', feedback: 'There is no life-threatening bleeding; platelets are not first-line here.' },
        ] },
      { prompt: 'Which test does the ICR recommend in typical adult ITP?',
        choices: [
          { text: 'ADAMTS13 activity', feedback: 'There are no schistocytes or haemolysis, so TTP is not suspected.' },
          { text: 'Helicobacter pylori testing', correct: true, feedback: 'Right: test, and eradicate if positive; some patients respond.' },
          { text: 'Daily EDTA recounts before any treatment', feedback: 'The smear already shows no clumps; treatment should not wait.' },
        ] },
      { prompt: 'All agents are available. Which first-line treatment fits ASH 2026?',
        choices: [
          { text: 'Prednisone 65 mg/day for 3 months', feedback: 'Corticosteroids should be limited to ≤6 weeks, and alone are the fallback option.' },
          { text: 'Mycophenolate plus corticosteroids', feedback: 'ASH 2026 suggests against MMF plus corticosteroids in favour of rituximab or a thrombopoietic agent.' },
          { text: 'Dexamethasone plus rituximab 650 mg weekly × 4', correct: true, feedback: 'Right: dexamethasone 40 mg × 4 days plus rituximab 375 mg/m² × BSA 1.73 m² ≈ 650 mg weekly × 4. A TPO-RA instead of rituximab is the other suggested option.' },
          { text: 'Splenectomy this admission', feedback: 'Splenectomy should wait at least a year.' },
        ] },
      { prompt: 'On day 14 her count is 45 × 10⁹/L and she has no bleeding. Classify the response (IWG), assuming a confirming count a week later.', data: [{ label: 'Platelets', value: '45 × 10⁹/L', flag: 'low' }],
        choices: [
          { text: 'Response (R)', correct: true, feedback: 'Right: ≥30 and more than double the baseline of 12.' },
          { text: 'Complete response (CR)', feedback: 'CR needs ≥100 × 10⁹/L.' },
          { text: 'No response', feedback: '45 is more than double 12 and above 30.' },
        ] },
      { prompt: 'Eight months later she relapses to 15 × 10⁹/L. She hopes to become pregnant in 2 years. What next?',
        choices: [
          { text: 'Mycophenolate mofetil', feedback: 'MMF is a later option and is contraindicated in pregnancy.' },
          { text: 'Splenectomy now', feedback: 'Under a year from diagnosis; ASH 2026 says delay at least 12 months.' },
          { text: 'A thrombopoietic agent', correct: true, feedback: 'Right: the strong second-line recommendation after corticosteroid failure.' },
          { text: 'Continuous low-dose prednisone', feedback: 'Long-term corticosteroids cause harm and are not a recommended maintenance therapy.' },
        ] },
    ],
    takeaway: 'Newly diagnosed adult ITP with a count <20 and mucosal bleeding: admit, check H. pylori, give corticosteroids plus rituximab or a thrombopoietic agent, and move to a thrombopoietic agent at relapse.',
    src: ['pl-ash-2026', 'pl-ash-2019', 'pl-icr-2019', 'pl-iwg-2009'],
  },
];

/* ═══════════════════════════ 2. TTP, HUS and other TMAs */

const tma: Topic = {
  id: 'tma',
  name: 'TTP, HUS and other TMAs',
  short: 'TMA',
  pillar: 'platelets',
  hue: 300,
  icon: 'Microscope',
  oneLiner: 'Haemolysis with schistocytes plus low platelets is a thrombotic microangiopathy until proven otherwise; decide quickly whether it is TTP, because TTP kills within days without plasma exchange.',
  bigIdeas: [
    'TMA = microangiopathic haemolytic anaemia (MAHA, schistocytes, DAT-negative haemolysis) + thrombocytopenia + organ injury from platelet-rich microthrombi.',
    'TTP is defined by severe ADAMTS13 deficiency (<10 IU/dL): ultra-large VWF multimers are not cleaved and string platelets into thrombi. Over 95% of cases are immune (autoantibody); congenital TTP is rare but common among young children and in pregnancy.',
    'Draw ADAMTS13 before any plasma, then act on pretest probability: with a high PLASMIC (6-7) start plasma exchange and corticosteroids without waiting for the result.',
    'HUS is mainly a kidney TMA: in children usually Shiga toxin E. coli (STEC) after bloody diarrhoea, treated with support and no antibiotics; complement-mediated (atypical) HUS is treated with a C5 inhibitor.',
    'Look for the context: pregnancy (HELLP, preeclampsia), DIC, malignant hypertension, drugs, transplant, cancer. Coagulation times are normal in TTP unless DIC coexists.',
  ],
  tools: ['tma-sorter', 'plasmic', 'tma-workup'],
  facts: [
    { title: 'Terms', body: '- TMA: thrombotic microangiopathy, with MAHA, thrombocytopenia and organ injury.\n- MAHA: haemolysis from red cells sheared in small vessels; DAT negative.\n- Schistocytes: red-cell fragments (helmet cells, triangles, microspherocytes).\n- ADAMTS13: the plasma protease that cleaves VWF; activity reported in IU/dL or %.\n- iTTP: immune TTP (anti-ADAMTS13 autoantibodies). cTTP: congenital TTP (biallelic ADAMTS13 variants; Upshaw-Schulman syndrome).\n- HUS: haemolytic uraemic syndrome, TMA with kidney injury; STEC-HUS or complement-mediated (atypical) HUS.', src: ['pl-isth-ttp-dx', 'pl-icsh-2021'] },
    { title: 'Schistocytes (ICSH 2021)', body: '- Normal: ≤1% in adults and term neonates; up to 5% in preterm neonates.\n- >1% (as the main red-cell change) is suspicious for TMA in adults and term neonates.\n- The absence of fragmented red cells helps exclude TMA.\n- Report the percentage; count by the ICSH definition, not by eye estimate.', src: ['pl-icsh-2021'] },
    { title: 'TTP: numbers', body: '- Incidence 2-6 per million per year.\n- iTTP >95%; cTTP <5% overall but 25-50% of cases in young children and in pregnancy.\n- ADAMTS13 <10 IU/dL is the hallmark. 10-20 IU/dL is equivocal. >20 IU/dL: consider HUS or another TMA.\n- The classic pentad (fever, neurological signs, renal injury, anaemia, thrombocytopenia) is present in only about 40%.', src: ['pl-isth-ttp-dx', 'pl-isth-ttp-2025'] },
    { title: 'First tests', body: '- Smear (schistocytes), LDH, haptoglobin, bilirubin, reticulocytes, creatinine, DAT (negative), PT/aPTT/fibrinogen (normal unless DIC), troponin and ECG.\n- ADAMTS13 activity drawn before plasma exchange or any blood product; inhibitor or anti-ADAMTS13 IgG if activity is low.\n- Troponin >0.25 µg/L is associated with worse outcomes.\n- FRETS-type activity assays: sensitivity 94%, specificity 99%.', src: ['pl-isth-ttp-dx', 'pl-isth-ttp-2025'] },
    { title: 'PLASMIC score (1 point each)', body: '- Platelets <30 × 10⁹/L.\n- Haemolysis: reticulocytes >2.5%, undetectable haptoglobin, or indirect bilirubin >2 mg/dL (34 µmol/L).\n- No active cancer in the past year.\n- No solid-organ or stem-cell transplant.\n- MCV <90 fL.\n- INR <1.5.\n- Creatinine <2.0 mg/dL (177 µmol/L).\n0-4: 0-4% have severe ADAMTS13 deficiency; 5: 5-24%; 6-7: 62-82%. Derivation C statistic 0.96 (n=214), external validation 0.91.', src: ['pl-isth-ttp-dx', 'pl-bendapudi-2017'] },
    { title: 'French score and the limits of scores', body: '- Platelets <30 (+1) and creatinine <2.26 mg/dL (200 µmol/L) (+1): 0 points 2%, 1 point 70%, 2 points 94% with severe deficiency.\n- Scores were built in adults with platelets <100 and MAHA; they are not validated in children or in patients with major comorbidity.', src: ['pl-isth-ttp-dx'] },
    { title: 'ISTH diagnosis pathway', body: '- High pretest probability (≥90%): draw ADAMTS13, start plasma exchange and corticosteroids without waiting, consider caplacizumab early. Continue if ADAMTS13 <10; stop caplacizumab and reconsider if >20. Add rituximab.\n- Low or intermediate probability: consider plasma exchange and steroids; do not give caplacizumab until the result.\n- No access to ADAMTS13 testing: do not use caplacizumab. A relapse can be treated on clinical grounds.', src: ['pl-isth-ttp-dx'] },
    { title: 'Immune TTP treatment (ISTH 2020, unchanged 2025)', body: '- Plasma exchange plus corticosteroids (strong).\n- Add rituximab (conditional), for first episodes and relapses.\n- Caplacizumab (conditional, moderate certainty).\n- In remission with low ADAMTS13 activity: rituximab to prevent relapse.\n- No prophylactic platelet transfusion.', src: ['pl-isth-ttp-tx', 'pl-isth-ttp-2025'] },
    { title: 'Caplacizumab (US label)', updated: 'Label ≥12 years', body: '- Anti-VWF nanobody: blocks VWF A1 binding to platelet GPIb. With plasma exchange and immunosuppression, in adults and children ≥12 years.\n- Day 1: 11 mg IV ≥15 min before exchange, then 11 mg SC after. Then 11 mg SC daily during exchange and for 30 days after the last exchange; extend up to 28 days if ADAMTS13 stays suppressed.\n- Stop after more than 2 recurrences on drug. Hold 7 days before elective surgery. Bleeding risk.\n- HERCULES: recurrence 13% vs 38% with placebo.', src: ['pl-caplacizumab-label'] },
    { title: 'Supportive care in TTP (ISTH 2025 good practice)', body: '- Mechanical VTE prophylaxis while platelets <50 × 10⁹/L, then LMWH; VTE occurred in 5.5% of iTTP series.\n- No antiplatelet agents while platelets <50.\n- Platelet transfusion only for life-threatening bleeding or a procedure.\n- Follow-up: monthly for 3 months, every 3 months to 1 year, then every 6-12 months.', src: ['pl-isth-ttp-2025'] },
    { title: 'Caplacizumab without plasma exchange', updated: 'ISTH 2025', body: '- Case series of caplacizumab plus immunosuppression without plasma exchange ("double therapy") report similar outcomes, but with selection bias.\n- ISTH 2025: more study is needed before wide adoption; plasma exchange stays standard first-line care.', src: ['pl-isth-ttp-2025'] },
    { title: 'Congenital TTP', updated: 'Recombinant ADAMTS13 2023-2025', body: '- ISTH 2025: plasma prophylaxis over watch-and-wait (revised); recombinant ADAMTS13 over plasma (strong, moderate certainty).\n- Adzynma (FDA 2023), adults and children: prophylaxis 40 IU/kg every other week (weekly if needed); on demand 40 IU/kg day 1, 20 IU/kg day 2, then 15 IU/kg daily until 2 days after the episode resolves.\n- Pregnancy in cTTP: prophylaxis with plasma.', src: ['pl-isth-ttp-2025', 'pl-adzynma-label'] },
    { title: 'Relapse triggers and pregnancy', body: '- Triggers: infection, pregnancy, surgery, oestrogen-containing contraceptives, drugs (quinine, ticlopidine, clopidogrel, immune checkpoint inhibitors, ciclosporin, tacrolimus).\n- Pregnant woman with iTTP history and low ADAMTS13: prophylactic treatment (strong).\n- Pregnancy TMA: TTP, preeclampsia/HELLP and complement HUS overlap and can coexist; ADAMTS13 separates TTP.', src: ['pl-isth-ttp-2025', 'pl-preg-tma-2021'] },
    { title: 'STEC-HUS (IDSA 2017)', body: '- Bloody diarrhoea, then HUS about a week later, mostly in children under 5 (classic E. coli O157:H7 and other Shiga toxin 2 producers).\n- Do not give antibiotics for STEC O157 or other Stx2 producers (strong).\n- No antimotility drugs in anyone under 18.\n- Isotonic IV fluids; monitor haemoglobin, platelets, electrolytes, urea and creatinine; look at the smear for fragments.\n- Eculizumab is not for STEC-HUS (label).', src: ['pl-idsa-2017', 'pl-eculizumab-label'] },
    { title: 'Complement-mediated (atypical) HUS', body: '- Uncontrolled alternative-pathway activation (inherited or acquired, e.g. anti-factor H) injures endothelium; ADAMTS13 >10 IU/dL, STEC negative.\n- Treat with a C5 inhibitor: eculizumab or ravulizumab.\n- Meningococcal vaccination ≥2 weeks before the first dose (or antibiotic cover if urgent); REMS programme in the US.', src: ['pl-eculizumab-label', 'pl-ravulizumab-label'] },
    { title: 'C5 inhibitor doses (US labels)', body: '- Eculizumab adult: 900 mg weekly × 4, 1200 mg at week 5, then 1200 mg every 2 weeks.\n- Eculizumab child by weight: 5-<10 kg 300 mg weekly × 1 then 300 mg every 3 weeks; 10-<20 kg 600 mg × 1 then 300 mg every 2 weeks; 20-<30 kg 600 mg × 2 then 600 mg every 2 weeks; 30-<40 kg 600 mg × 2 then 900 mg every 2 weeks; ≥40 kg adult dosing.\n- Ravulizumab (aHUS from 1 month): weight-based load, maintenance from 2 weeks later every 8 weeks (every 4 weeks under 20 kg); e.g. 60-<100 kg 2700 mg then 3300 mg.', src: ['pl-eculizumab-label', 'pl-ravulizumab-label'] },
    { title: 'Other TMAs and mimics', body: '- DIC: prolonged PT/aPTT, low fibrinogen; schistocytes possible.\n- Malignant hypertension, scleroderma renal crisis.\n- Drug-induced TMA (immune: quinine; dose-related toxicity).\n- Transplant-associated TMA, cancer-associated TMA (PLASMIC loses a point for each).\n- Evans syndrome: DAT-positive haemolysis with ITP, no schistocytes.', src: ['pl-isth-ttp-dx', 'pl-preg-tma-2021'] },
  ],
  traps: [
    'Waiting for the ADAMTS13 result before plasma exchange when PLASMIC is 6-7: start now; draw the sample first.',
    'Transfusing platelets "prophylactically" in TTP: only for life-threatening bleeding or a procedure.',
    'Giving antibiotics or loperamide to a child with bloody diarrhoea and suspected STEC: both are advised against.',
    'Starting eculizumab without meningococcal vaccination or antibiotic cover.',
    'Reading a normal PT/aPTT as excluding TMA: coagulation is normal in TTP unless DIC coexists.',
    'Treating an ADAMTS13 of 35 IU/dL as TTP: >20 points to HUS or another TMA.',
    'Applying PLASMIC to children: the score was built and validated in adults.',
    'Missing congenital TTP in a first-pregnancy TMA: cTTP makes up 25-50% of TTP in pregnancy.',
  ],
};

const tmaQ: Question[] = [
  { id: 'tma-1', topic: 'tma', stem: 'A 38-year-old woman has confusion and petechiae. Platelets 11 × 10⁹/L, haemoglobin 78 g/L, schistocytes 6%, LDH 1450 U/L, haptoglobin undetectable, creatinine 1.1 mg/dL (97 µmol/L), INR 1.1, MCV 88 fL, DAT negative; no cancer or transplant. ADAMTS13 is sent. What now?', choices: ['Wait for ADAMTS13 and give platelets in the meantime', 'Start plasma exchange and corticosteroids now', 'Give eculizumab after meningococcal vaccine', 'Start IVIG 1 g/kg for Evans syndrome'], answer: 1, why: 'PLASMIC is 7 (62-82% probability of severe ADAMTS13 deficiency), so ISTH says start plasma exchange and corticosteroids without waiting, and consider caplacizumab. Platelet transfusion is avoided, a C5 inhibitor is for complement HUS, and a negative DAT argues against Evans syndrome.', src: ['pl-isth-ttp-dx', 'pl-bendapudi-2017'] },
  { id: 'tma-2', topic: 'tma', stem: 'A 64-year-old man with metastatic pancreatic cancer on chemotherapy has platelets 40 × 10⁹/L, schistocytes, raised LDH, undetectable haptoglobin, MCV 96 fL, INR 1.3 and creatinine 2.6 mg/dL (230 µmol/L). He has never had a transplant. What is his PLASMIC score?', choices: ['5', '3', '6', '2'], answer: 1, why: 'He scores for haemolysis, no transplant and INR <1.5: 3 points, a low-probability score (0-4% severe deficiency). Platelets are not <30, active cancer removes that point, MCV is ≥90 and creatinine is ≥2.0 mg/dL, so 5 or 6 overcounts; 2 forgets the transplant item.', src: ['pl-isth-ttp-dx'] },
  { id: 'tma-3', topic: 'tma', stem: 'A 3-year-old had bloody diarrhoea 6 days ago and now has pallor and low urine output. Haemoglobin 68 g/L, platelets 42 × 10⁹/L, schistocytes on smear, creatinine 2.1 mg/dL (186 µmol/L). Stool is positive for Shiga toxin 2. Which treatment is recommended?', choices: ['Isotonic IV fluids and supportive care', 'Azithromycin to clear the organism', 'Loperamide to reduce stool and fluid losses', 'Eculizumab after meningococcal vaccine'], answer: 0, why: 'This is STEC-HUS: IDSA advises against antibiotics for Stx2-producing STEC (strong) and against antimotility drugs under 18, and recommends isotonic fluids and close monitoring. The eculizumab label states it is not for STEC-HUS.', src: ['pl-idsa-2017', 'pl-eculizumab-label'] },
  { id: 'tma-4', topic: 'tma', stem: 'A 29-year-old man with suspected TTP has ADAMTS13 activity of 42 IU/dL drawn before any plasma. Platelets 35 × 10⁹/L, creatinine 4.8 mg/dL (424 µmol/L), stool STEC negative. What does this most suggest?', choices: ['Immune TTP; continue caplacizumab', 'Congenital TTP; start recombinant ADAMTS13', 'Complement-mediated HUS', 'Laboratory error; repeat after exchange'], answer: 2, why: 'ADAMTS13 above 20 IU/dL makes TTP unlikely and points to HUS or another TMA; with severe kidney injury and negative STEC tests, complement-mediated HUS is the leading diagnosis. Caplacizumab should stop, and a sample after plasma exchange cannot be interpreted.', src: ['pl-isth-ttp-dx'] },
  { id: 'tma-5', topic: 'tma', stem: 'A 45-year-old woman with immune TTP starts plasma exchange and steroids. The team adds caplacizumab. How is it given on day 1?', choices: ['11 mg SC once daily, starting after the exchange', '11 mg IV before exchange, 11 mg SC after', '10 mg/kg IV over 1 hour', '40 IU/kg IV then 20 IU/kg next day'], answer: 1, why: 'The label gives 11 mg IV at least 15 minutes before the first exchange, then 11 mg SC after it; daily SC doses follow during exchange and for 30 days after. 40 then 20 IU/kg is the on-demand dosing of recombinant ADAMTS13 for congenital TTP.', src: ['pl-caplacizumab-label', 'pl-adzynma-label'] },
  { id: 'tma-6', topic: 'tma', stem: 'A 6-year-old has recurrent episodes of thrombocytopenia with haemolysis after infections since infancy. ADAMTS13 activity is <5 IU/dL with no inhibitor. Which long-term treatment does ISTH 2025 favour?', choices: ['Recombinant ADAMTS13 prophylaxis', 'Rituximab every 6 months', 'Watch and wait, treating each episode with plasma', 'Caplacizumab daily'], answer: 0, why: 'This is congenital TTP (severe deficiency, no inhibitor). ISTH 2025 recommends prophylaxis over watch-and-wait and recombinant ADAMTS13 over plasma (strong). Rituximab and caplacizumab target the immune form.', src: ['pl-isth-ttp-2025', 'pl-adzynma-label'] },
  { id: 'tma-7', topic: 'tma', stem: 'A 52-year-old with immune TTP is on day 3 of plasma exchange; platelets 28 × 10⁹/L. He has no bleeding. A nurse asks about VTE prophylaxis and aspirin. What fits ISTH 2025 good practice?', choices: ['LMWH prophylaxis and aspirin now', 'Aspirin only, as LMWH is contraindicated in TTP', 'No VTE prophylaxis of any kind', 'Mechanical prophylaxis; LMWH once >50'], answer: 3, why: 'ISTH 2025 suggests mechanical prophylaxis while platelets are <50 × 10⁹/L, then LMWH, because VTE occurs in about 5.5% of iTTP. Antiplatelet agents should be avoided below 50.', src: ['pl-isth-ttp-2025'] },
  { id: 'tma-8', topic: 'tma', stem: 'A 24-year-old in her first pregnancy at 30 weeks has platelets 15 × 10⁹/L, schistocytes 8% and normal blood pressure; ADAMTS13 <5 IU/dL with no detectable inhibitor. Which diagnosis must be considered?', choices: ['HELLP syndrome', 'Gestational thrombocytopenia', 'Congenital TTP', 'STEC-HUS'], answer: 2, why: 'Severe ADAMTS13 deficiency without an inhibitor in a first pregnancy suggests congenital TTP, which accounts for 25-50% of TTP in pregnancy. HELLP and gestational thrombocytopenia do not cause severe ADAMTS13 deficiency, and STEC-HUS follows diarrhoea.', src: ['pl-isth-ttp-dx', 'pl-isth-ttp-2025'] },
  { id: 'tma-9', topic: 'tma', stem: 'An adult with complement-mediated HUS is to start eculizumab in 3 weeks once vaccinated. Which vaccine timing does the label require?', choices: ['Pneumococcal only, any time', 'Meningococcal at least 2 weeks before', 'Meningococcal 2 weeks after the first dose', 'Influenza at least 4 weeks before'], answer: 1, why: 'C5 blockade causes a high risk of meningococcal infection, so the label requires meningococcal vaccination at least 2 weeks before the first dose, or antibiotic cover if treatment cannot wait. Vaccinating after the first dose leaves the patient unprotected.', src: ['pl-eculizumab-label'] },
  { id: 'tma-10', topic: 'tma', stem: 'A haematology fellow asks which item does NOT belong to the PLASMIC score.', choices: ['MCV <90 fL', 'INR <1.5', 'No solid-organ or stem-cell transplant', 'LDH >2 × upper limit'], answer: 3, why: 'PLASMIC haemolysis is defined by reticulocytes >2.5%, undetectable haptoglobin or indirect bilirubin >2 mg/dL, not by LDH. MCV <90 fL, INR <1.5 and no transplant are all items.', src: ['pl-isth-ttp-dx'] },
];

const tmaF: Flashcard[] = [
  { id: 'fc-tma-1', topic: 'tma', front: 'TMA', back: 'MAHA (DAT-negative haemolysis with schistocytes) + thrombocytopenia + organ injury from microthrombi.' },
  { id: 'fc-tma-2', topic: 'tma', front: 'Normal schistocyte count (ICSH 2021)', back: '≤1% in adults and term neonates; ≤5% in preterm neonates. >1% is suspicious for TMA.' },
  { id: 'fc-tma-3', topic: 'tma', front: 'ADAMTS13 level that defines TTP', back: '<10 IU/dL (<10%). 10-20 equivocal; >20 think HUS or another TMA.' },
  { id: 'fc-tma-4', topic: 'tma', front: 'Share of immune vs congenital TTP', back: 'iTTP >95%; cTTP <5% overall, 25-50% in young children and pregnancy.' },
  { id: 'fc-tma-5', topic: 'tma', front: 'PLASMIC items', back: 'Plt <30; haemolysis; no active cancer; no transplant; MCV <90; INR <1.5; creatinine <2.0 mg/dL.' },
  { id: 'fc-tma-6', topic: 'tma', front: 'PLASMIC bands', back: '0-4: 0-4%; 5: 5-24%; 6-7: 62-82% with severe ADAMTS13 deficiency.' },
  { id: 'fc-tma-7', topic: 'tma', front: 'iTTP first-line treatment', back: 'Plasma exchange + corticosteroids (strong); add rituximab; consider caplacizumab.' },
  { id: 'fc-tma-8', topic: 'tma', front: 'Caplacizumab target and duration', back: 'Blocks VWF A1-GPIb binding; 11 mg daily during exchange and 30 days after the last exchange.' },
  { id: 'fc-tma-9', topic: 'tma', front: 'Congenital TTP prophylaxis (ISTH 2025)', back: 'Recombinant ADAMTS13 over plasma (strong); 40 IU/kg every other week.' },
  { id: 'fc-tma-10', topic: 'tma', front: 'STEC-HUS: two drugs to avoid', back: 'Antibiotics (for STEC O157/Stx2) and antimotility agents (under 18).' },
  { id: 'fc-tma-11', topic: 'tma', front: 'Complement HUS treatment', back: 'C5 inhibitor (eculizumab or ravulizumab) after meningococcal vaccination ≥2 weeks before.' },
  { id: 'fc-tma-12', topic: 'tma', front: 'Platelets in TTP', back: 'No prophylactic transfusion; no antiplatelets while <50; LMWH once >50.' },
  { id: 'fc-tma-13', topic: 'tma', front: 'Coagulation tests in TTP', back: 'Usually normal; abnormal PT/aPTT and low fibrinogen suggest DIC.' },
];

const tmaC: CaseFile[] = [
  {
    id: 'case-tma-1', topic: 'tma', title: 'Confusion, purpura and fragments', setting: 'Emergency department, 41-year-old woman',
    steps: [
      { prompt: 'She has 2 days of headache, word-finding difficulty and bruises. No cancer, no transplant, no drugs except a combined contraceptive pill. Calculate PLASMIC.', data: [{ label: 'Platelets', value: '9 × 10⁹/L', flag: 'low' }, { label: 'Haemoglobin', value: '74 g/L (7.4 g/dL)', flag: 'low' }, { label: 'Reticulocytes', value: '6.2%', flag: 'high' }, { label: 'Haptoglobin', value: 'Undetectable', flag: 'low' }, { label: 'MCV', value: '91 fL' }, { label: 'INR', value: '1.1' }, { label: 'Creatinine', value: '1.3 mg/dL (115 µmol/L)' }, { label: 'Schistocytes', value: '7%', flag: 'high' }],
        choices: [
          { text: '7, high', feedback: 'MCV is 91 fL, not <90, so that item scores 0.' },
          { text: '6, high', correct: true, feedback: 'Right: platelets, haemolysis, no cancer, no transplant, INR and creatinine score; MCV does not. 6-7 = 62-82% probability of severe ADAMTS13 deficiency.' },
          { text: '5, intermediate', feedback: 'Recount: six items score.' },
        ] },
      { prompt: 'What is the immediate plan?',
        choices: [
          { text: 'Platelet transfusion, then ADAMTS13 tomorrow', feedback: 'No prophylactic platelets, and treatment should not wait.' },
          { text: 'Draw ADAMTS13, then exchange and steroids now', correct: true, feedback: 'Right: the sample first, then plasma exchange and corticosteroids without waiting for the result; consider caplacizumab early.' },
          { text: 'Corticosteroids alone until the ADAMTS13 result is back', feedback: 'With high pretest probability ISTH starts plasma exchange at once.' },
          { text: 'Eculizumab for presumed atypical HUS', feedback: 'Creatinine is near normal and neurology dominates: TTP comes first.' },
        ] },
      { prompt: 'ADAMTS13 returns at <5 IU/dL with an inhibitor of 2.1 BU. Which agents complete first-line therapy?', data: [{ label: 'ADAMTS13 activity', value: '<5 IU/dL', flag: 'low' }, { label: 'Inhibitor', value: '2.1 BU', flag: 'high' }],
        choices: [
          { text: 'Rituximab and caplacizumab', correct: true, feedback: 'Right: rituximab targets the autoantibody; caplacizumab blocks VWF-platelet binding until ADAMTS13 recovers.' },
          { text: 'Recombinant ADAMTS13 prophylaxis', feedback: 'That is for congenital TTP; an inhibitor shows immune TTP.' },
          { text: 'Aspirin and LMWH at treatment dose', feedback: 'Antiplatelets are avoided while platelets are <50.' },
        ] },
      { prompt: 'On day 4 platelets are 38 × 10⁹/L. What about VTE prophylaxis?',
        choices: [
          { text: 'LMWH now at prophylactic dose', feedback: 'ISTH 2025 suggests waiting for platelets >50 before LMWH.' },
          { text: 'No prophylaxis of any kind until discharge home', feedback: 'VTE occurs in about 5.5% of iTTP; use mechanical prophylaxis now.' },
          { text: 'Mechanical now, LMWH once platelets >50', correct: true, feedback: 'Right: ISTH 2025 good practice.' },
        ] },
      { prompt: 'Three months later she is well with a normal count, but ADAMTS13 is 8 IU/dL. What next?', data: [{ label: 'ADAMTS13', value: '8 IU/dL', flag: 'low' }, { label: 'Platelets', value: '245 × 10⁹/L' }],
        choices: [
          { text: 'No action until platelets fall', feedback: 'Low ADAMTS13 in remission predicts relapse; ISTH recommends pre-emptive treatment.' },
          { text: 'Rituximab to prevent relapse; stop the pill', correct: true, feedback: 'Right: pre-emptive rituximab, and oestrogen-containing contraception is a relapse trigger.' },
          { text: 'Restart caplacizumab indefinitely', feedback: 'Caplacizumab does not fix the autoantibody and is not a maintenance drug.' },
        ] },
    ],
    takeaway: 'High PLASMIC: sample, then plasma exchange and steroids at once; rituximab and caplacizumab complete therapy; follow ADAMTS13 in remission and treat a low level before relapse.',
    src: ['pl-isth-ttp-dx', 'pl-isth-ttp-2025', 'pl-caplacizumab-label', 'pl-bendapudi-2017'],
  },
  {
    id: 'case-tma-2', topic: 'tma', title: 'Bloody diarrhoea, then pale and puffy', setting: 'Pediatric emergency department, 4-year-old girl (16 kg)',
    steps: [
      { prompt: 'She has had bloody diarrhoea for 2 days after a farm visit, with cramps and no fever. Her father asks for an antibiotic and something to stop the diarrhoea. What do you do?',
        choices: [
          { text: 'Azithromycin for 3 days', feedback: 'Antibiotics are advised against for STEC O157 and other Stx2 producers.' },
          { text: 'Loperamide to ease the cramps and frequency', feedback: 'Antimotility drugs are advised against in anyone under 18.' },
          { text: 'Stool STEC tests, fluids, no antibiotics', correct: true, feedback: 'Right: test for Shiga toxin and O157, keep her hydrated, and avoid both drugs.' },
        ] },
      { prompt: 'Five days later she is pale with little urine. What is the diagnosis?', data: [{ label: 'Haemoglobin', value: '71 g/L', flag: 'low' }, { label: 'Platelets', value: '38 × 10⁹/L', flag: 'low' }, { label: 'Creatinine', value: '1.9 mg/dL (168 µmol/L)', flag: 'high' }, { label: 'Smear', value: 'Schistocytes 4%', flag: 'high' }, { label: 'Stool', value: 'Shiga toxin 2 positive' }],
        choices: [
          { text: 'STEC-associated HUS', correct: true, feedback: 'Right: MAHA, low platelets and kidney injury after Stx2-positive diarrhoea.' },
          { text: 'Congenital TTP', feedback: 'cTTP does not follow toxin-positive diarrhoea; kidney injury here fits HUS.' },
          { text: 'Immune thrombocytopenia', feedback: 'ITP has no haemolysis or fragments.' },
        ] },
      { prompt: 'A resident proposes a PLASMIC score to decide on plasma exchange. Your view?',
        choices: [
          { text: 'Score 5: start exchange', feedback: 'PLASMIC is not validated in children, and the story is STEC-HUS.' },
          { text: 'Not validated in children; treat as STEC-HUS', correct: true, feedback: 'Right: the scores were derived in adults; the diagnosis here is clear from the history and stool.' },
          { text: 'Score 7: start caplacizumab', feedback: 'Caplacizumab is for immune TTP in patients ≥12 years.' },
        ] },
      { prompt: 'What is the core of her treatment?',
        choices: [
          { text: 'Eculizumab now', feedback: 'The label states eculizumab is not indicated for STEC-HUS.' },
          { text: 'Isotonic fluids, close monitoring, kidney support', correct: true, feedback: 'Right: supportive care, watching haemoglobin, platelets, electrolytes, urea and creatinine.' },
          { text: 'Platelet transfusion to above 50', feedback: 'Platelets are not given to correct a number in TMA.' },
          { text: 'High-dose steroids', feedback: 'No guideline read here supports steroids in STEC-HUS; care is supportive.' },
        ] },
    ],
    takeaway: 'Bloody diarrhoea in a young child: test for STEC and give neither antibiotics nor antimotility drugs; STEC-HUS is managed with fluids, monitoring and kidney support, not with TTP scores or C5 blockade.',
    src: ['pl-idsa-2017', 'pl-eculizumab-label', 'pl-isth-ttp-dx', 'pl-caplacizumab-label'],
  },
];

/* ═══════════════════════════ 3. Heparin-induced thrombocytopenia */

const hit: Topic = {
  id: 'hit',
  name: 'Heparin-induced thrombocytopenia',
  short: 'HIT',
  pillar: 'platelets',
  hue: 320,
  icon: 'Syringe',
  oneLiner: 'An antibody against PF4-heparin activates platelets, so the count falls and clots form; score the 4Ts, test only when the score is not low, and replace heparin before the result.',
  bigIdeas: [
    'HIT is prothrombotic, not a bleeding disorder: IgG against PF4-heparin complexes activates platelets through FcγRIIa and drives thrombin generation.',
    'Timing is the key clue: a fall starting on day 5-10 of heparin, or within a day if heparin was given in the last 30 days.',
    'The 4Ts score (0-3 low, 4-5 intermediate, 6-8 high) decides whether to test at all: a low score has a negative predictive value of 0.998, so stop there.',
    'Intermediate or high score: stop all heparin, start a non-heparin anticoagulant, send an immunoassay, and confirm a positive immunoassay with a functional assay.',
    'No warfarin until platelets recover (usually ≥150 × 10⁹/L), no routine platelet transfusion, and screen the legs with ultrasound.',
    'Anti-PF4 disorders now include autoimmune and spontaneous HIT and VITT-like disease after vaccines or adenovirus infection (NEJM 2026).',
  ],
  tools: ['four-ts', 'hit-timeline', 'hit-pathway'],
  facts: [
    { title: 'Terms', body: '- HIT: heparin-induced thrombocytopenia. HITT: HIT with thrombosis. Isolated HIT: without thrombosis.\n- PF4: platelet factor 4, a positively charged chemokine from platelet α-granules that binds heparin.\n- Immunoassay: detects anti-PF4/heparin antibodies (ELISA optical density, OD, or rapid assays); sensitive, not specific.\n- Functional assay: shows that the antibodies activate platelets (serotonin release assay, SRA; heparin-induced platelet activation, HIPA); specific.\n- UFH: unfractionated heparin. LMWH: low-molecular-weight heparin. DTI: direct thrombin inhibitor.', src: ['pl-ash-hit-2018', 'pl-may-cuker-2024'] },
    { title: 'Mechanism', body: 'IgG binds PF4-heparin complexes; the immune complexes cross-link platelet FcγRIIa receptors, activating platelets and monocytes and generating thrombin. Platelets are consumed, and venous and arterial thrombi form. Bleeding is uncommon.', src: ['pl-anti-pf4-2026', 'pl-may-cuker-2024'] },
    { title: 'How common', body: '- About 1 in 1500 hospital admissions.\n- UFH carries about 10 times the risk of LMWH; risk is higher after surgery than in medical or obstetric patients.\n- After cardiopulmonary bypass: HIT 0.5-2%, while 20-50% form anti-PF4/heparin antibodies.\n- Children: HIT is rare; most reports are from intensive care and cardiac surgery.', src: ['pl-may-cuker-2024', 'pl-chest-hit-2012'] },
    { title: 'Platelet monitoring (ASH 2018)', body: '- Risk >1% (UFH after surgery): count at least every other day from day 4 to day 14 or until heparin stops.\n- Risk 0.1-1% (UFH in medical/obstetric patients, LMWH after major surgery or trauma): every 2-3 days, days 4-14.\n- Risk <0.1% (LMWH in medical/obstetric patients or after minor surgery, fondaparinux): no monitoring.\n- Heparin in the prior 30 days: get a baseline count and start monitoring from day 0.', src: ['pl-ash-hit-2018'] },
    { title: 'Timing patterns', body: '- Typical onset: the fall begins 5-10 days after heparin starts (day 0 = first dose).\n- Rapid onset: within 24 hours when heparin was given in the previous 30 days (circulating antibodies).\n- Delayed onset: the fall begins or worsens after heparin is stopped.\n- After cardiac surgery: platelets fall in the first 2-3 days in everyone and recover; a second fall from day 5 (biphasic pattern) suggests HIT.', src: ['pl-may-cuker-2024', 'pl-ash-hit-2018'] },
    { title: '4Ts score items', body: '- Thrombocytopenia: 2 = fall >50% and nadir ≥20; 1 = fall 30-50% or nadir 10-19; 0 = fall <30% or nadir <10 (measure from the highest count after heparin started).\n- Timing: 2 = clear onset day 5-10, or ≤1 day with heparin in the prior 30 days; 1 = consistent with day 5-10 but unclear, onset after day 10, or ≤1 day with heparin 30-100 days before; 0 = fall before day 4 without recent heparin.\n- Thrombosis: 2 = new thrombosis, skin necrosis at injection sites, or acute systemic reaction after an IV bolus; 1 = progressive or recurrent thrombosis, non-necrotising skin lesions, or suspected thrombosis; 0 = none.\n- Other cause: 2 = none apparent; 1 = possible; 0 = definite.', src: ['pl-may-cuker-2024', 'pl-lo-2006'] },
    { title: '4Ts bands and accuracy', body: '- 0-3 low, 4-5 intermediate, 6-8 high.\n- A low score has a negative predictive value of 0.998.\n- Lo 2006: HIT antibodies were positive in 1 of 64 and 0 of 55 low scores; intermediate 28.6% and 7.9%; high 100% and 21.4%.\n- ASH 2018: use the 4Ts rather than gestalt (strong).', src: ['pl-may-cuker-2024', 'pl-lo-2006', 'pl-ash-hit-2018'] },
    { title: 'Low 4Ts score', body: 'No HIT testing and no empirical treatment (strong). Keep heparin if it is needed, and look for the other cause.', src: ['pl-ash-hit-2018'] },
    { title: 'Intermediate or high 4Ts score', body: '- Stop all heparin, including flushes and heparin-coated catheters (strong).\n- Start a non-heparin anticoagulant: therapeutic intensity; in the intermediate group with high bleeding risk, prophylactic intensity is acceptable.\n- Send an immunoassay.', src: ['pl-ash-hit-2018'] },
    { title: 'Reading the tests', body: '- Negative immunoassay: HIT is excluded; stop the alternative and resume heparin if needed.\n- Positive immunoassay: send a functional assay (SRA, about 95% sensitive and specific). With a high 4Ts score and OD >2.0, the functional assay may be unnecessary.\n- The higher the OD, the more likely HIT; IgG-specific assays are more specific than polyspecific ones. Rapid assays give a result in <30 minutes.', src: ['pl-ash-hit-2018', 'pl-may-cuker-2024'] },
    { title: 'Non-heparin anticoagulants', body: '- Argatroban, bivalirudin, danaparoid, fondaparinux or a DOAC (ASH 2018).\n- Rivaroxaban: HITT 15 mg twice daily × 3 weeks, then 20 mg daily; isolated HIT 15 mg twice daily until platelet recovery.\n- Apixaban: HITT 10 mg twice daily × 1 week, then 5 mg twice daily; isolated HIT 5 mg twice daily.\n- Dabigatran 150 mg twice daily after ≥5 days of a parenteral agent.\n- In subacute HIT A, a DOAC rather than a VKA.', src: ['pl-ash-hit-2018'] },
    { title: 'Argatroban dosing (US label; CHEST 2012)', body: '- Adult: 2 µg/kg/min, no bolus; check aPTT at 2 hours; target 1.5-3 × baseline, not above 100 s; max 10 µg/kg/min.\n- Moderate or severe hepatic impairment: 0.5 µg/kg/min (half-life 39-51 min, about 181 min with hepatic impairment). No renal adjustment.\n- CHEST 2012: 0.5-1.2 µg/kg/min in heart failure, multiorgan failure, severe anasarca or after cardiac surgery.\n- Children (safety and efficacy not established): 0.75 µg/kg/min, adjusted in 0.1-0.25 steps; hepatic impairment 0.2 µg/kg/min.\n- Rate (mL/h) = dose × weight × 60 ÷ concentration (µg/mL); 250 mg in 250 mL = 1000 µg/mL.', src: ['pl-argatroban-label', 'pl-chest-hit-2012'] },
    { title: 'Warfarin rules', body: '- Do not start a VKA until platelets recover, usually to ≥150 × 10⁹/L (VKA alone can cause venous limb gangrene).\n- Already on a VKA at diagnosis: stop it and give IV vitamin K.\n- CHEST 2012: start at ≤5 mg, overlap with the parenteral agent ≥5 days and until the INR is in range.\n- Argatroban raises the INR: on combined therapy, stop argatroban when INR >4 and recheck in 4-6 hours (reduce to 2 µg/kg/min first if higher).', src: ['pl-ash-hit-2018', 'pl-chest-hit-2012', 'pl-argatroban-label'] },
    { title: 'Transfusion, imaging and duration', body: '- No routine platelet transfusion (only for bleeding or a high-risk procedure).\n- Bilateral leg compression ultrasound in isolated HIT; upper-limb ultrasound in a limb with a central catheter.\n- Isolated HIT: anticoagulate at least until platelet recovery, not routinely for 3 months. HITT: a defined course for provoked thrombosis (typically 3-6 months; ASH 2018 did not address it).', src: ['pl-ash-hit-2018'] },
    { title: 'Phases and heparin re-exposure', body: '- Acute: thrombocytopenic, antibodies positive. Subacute A: platelets recovered, functional assay still positive. Subacute B: functional negative, immunoassay positive. Remote: immunoassay negative.\n- Cardiac surgery: delay if acute or subacute A, otherwise use bivalirudin; subacute B or remote: heparin during surgery only.\n- Kidney replacement therapy: argatroban, bivalirudin or danaparoid in acute HIT; regional citrate later.\n- Remote HIT needing VTE prophylaxis or treatment: a non-heparin agent.', src: ['pl-ash-hit-2018'] },
    { title: 'Cardiac surgery guidance 2026', updated: 'New 2026', body: '- AATS 2026 consensus: 32 recommendations on HIT in cardiac surgery, ECMO and temporary mechanical support.\n- ISTH SSC 2026: bivalirudin has the strongest data; UFH after plasma exchange (± IVIG) or with a potent antiplatelet agent case by case; limited intraoperative UFH re-exposure is low risk when the functional assay is negative.', src: ['pl-aats-hit-2026', 'pl-isth-cpb-2026'] },
    { title: 'Anti-PF4 disorders and VITT', updated: 'NEJM 2026', body: '- Autoimmune HIT and spontaneous HIT (without heparin, e.g. after knee replacement): antibodies activate platelets even without heparin.\n- VITT: anti-PF4 antibodies after adenoviral-vector vaccines; onset 4-28 days (ASH 4-30) after vaccination, thrombosis (often cerebral or splanchnic veins), D-dimer >4 × the upper limit, positive PF4 ELISA. A VITT-like disorder also follows adenovirus infection; a chronic VITT-like monoclonal gammopathy has been described.\n- Treatment: IVIG 1 g/kg/day × 2 days, a non-heparin anticoagulant, no platelet transfusion.\n- HIT and VITT antibodies bind different sites on PF4 and need different assays.', src: ['pl-anti-pf4-2026', 'pl-vitt-2021'] },
  ],
  traps: [
    'Testing a low 4Ts score: a positive immunoassay is then usually a false positive and leads to needless anticoagulant switches.',
    'Stopping heparin without starting another anticoagulant: the thrombosis risk persists after heparin stops.',
    'Starting warfarin early, or giving it alone, before platelets recover: venous limb gangrene.',
    'Transfusing platelets "to protect" a HIT patient who is not bleeding.',
    'Forgetting heparin flushes and heparin-coated lines.',
    'Calling the day-1 to day-3 fall after cardiac surgery HIT: watch for a second fall after day 5.',
    'Missing rapid-onset HIT in a patient re-exposed within 30 days: a fall within 24 hours still scores 2 for timing.',
    'Mistaking the argatroban-raised INR for warfarin effect and stopping argatroban at INR 2-3.',
  ],
};

const hitQ: Question[] = [
  { id: 'hit-1', topic: 'hit', stem: 'A 70-year-old woman on UFH prophylaxis after colectomy has platelets 260 × 10⁹/L on day 1 and 110 on day 8. She has a new swollen calf with DVT on ultrasound and no other cause for thrombocytopenia. What is her 4Ts score?', choices: ['5, intermediate', '4, intermediate', '6, high', '8, high'], answer: 3, why: 'A 58% fall with nadir ≥20 scores 2, a clear day 5-10 onset scores 2, new thrombosis scores 2 and no other cause scores 2, giving 8 (high). Scores of 4-6 come from underscoring one of the items.', src: ['pl-may-cuker-2024'] },
  { id: 'hit-2', topic: 'hit', stem: 'A 65-year-old man on day 2 of enoxaparin for pneumonia has platelets falling from 190 to 150 × 10⁹/L; he has sepsis and no thrombosis, and no heparin in the past year. The 4Ts score is 1. What should be done?', choices: ['Stop enoxaparin and start argatroban', 'Continue heparin; no HIT testing', 'Send PF4 immunoassay and continue enoxaparin', 'Send serotonin release assay only'], answer: 1, why: 'A low 4Ts score (0-3) has a negative predictive value of 0.998; ASH 2018 recommends against testing and against empirical treatment (strong). Testing a low score mostly yields false positives, and switching anticoagulants adds bleeding risk without benefit.', src: ['pl-ash-hit-2018', 'pl-may-cuker-2024'] },
  { id: 'hit-3', topic: 'hit', stem: 'A 72-year-old had UFH during a cardiac catheterisation 12 days ago. He is readmitted and given a UFH bolus for a new PE; 18 hours later platelets fall from 230 to 100 × 10⁹/L. How should timing be scored?', choices: ['2, because heparin was given within 30 days', '0, because the fall began before day 4 of this course', '1, because the onset is unclear', '1, because heparin was 30-100 days ago'], answer: 0, why: 'A fall within 1 day scores 2 when heparin was given in the prior 30 days: circulating antibodies cause rapid-onset HIT. Scoring 0 treats this as an early non-immune fall; the 30-100-day window applies to older exposures and scores 1.', src: ['pl-may-cuker-2024'] },
  { id: 'hit-4', topic: 'hit', stem: 'A 4Ts score is 5 in a 60-year-old on UFH. Bleeding risk is ordinary. What does ASH 2018 recommend while awaiting the immunoassay?', choices: ['Continue UFH until the immunoassay result returns', 'Stop UFH; give no anticoagulant', 'Stop UFH; start a non-heparin anticoagulant', 'Switch UFH to enoxaparin'], answer: 2, why: 'With an intermediate or high score ASH recommends stopping heparin and starting a non-heparin anticoagulant (therapeutic intensity unless bleeding risk is high). Stopping heparin alone leaves the thrombotic risk; LMWH cross-reacts with HIT antibodies.', src: ['pl-ash-hit-2018'] },
  { id: 'hit-5', topic: 'hit', stem: 'An 80-kg man with HIT and normal liver function starts argatroban; pharmacy supplies 250 mg in 250 mL. What starting infusion rate matches the US label?', choices: ['9.6 mL/h', '4.8 mL/h', '0.16 mL/h', '96 mL/h'], answer: 0, why: '2 µg/kg/min × 80 kg × 60 min = 9600 µg/h; at 1000 µg/mL that is 9.6 mL/h. 4.8 mL/h is half the dose, 96 mL/h confuses mg and µg, and 0.16 mL/h forgets the hours.', src: ['pl-argatroban-label'] },
  { id: 'hit-6', topic: 'hit', stem: 'A patient with HITT on argatroban starts warfarin once platelets reach 180 × 10⁹/L. On day 6 of overlap the INR is 3.2 on argatroban 2 µg/kg/min. What is the right step?', choices: ['Stop argatroban now', 'Increase argatroban to 3 µg/kg/min', 'Continue both; stop argatroban when INR >4, recheck 4-6 h', 'Stop warfarin; INR is too high'], answer: 2, why: 'Argatroban raises the INR, so the label stops it only when the combined INR exceeds 4 and rechecks in 4-6 hours to confirm the warfarin INR is in range. Stopping at 3.2 may leave a subtherapeutic warfarin INR; stopping warfarin abandons the transition.', src: ['pl-argatroban-label'] },
  { id: 'hit-7', topic: 'hit', stem: 'A 4Ts score is 7 and the IgG PF4/heparin immunoassay OD is 2.6 (cut-off 0.4). What does ASH 2018 say about the functional assay?', choices: ['It must be done before any treatment', 'It may be unnecessary given the high score and OD', 'Repeat the immunoassay in 7 days instead', 'It is required to stop heparin'], answer: 1, why: 'With a high 4Ts and OD >2.0 the probability of HIT is so high that ASH notes the functional assay may be unnecessary. Treatment never waits for it, and heparin is stopped on clinical grounds.', src: ['pl-ash-hit-2018'] },
  { id: 'hit-8', topic: 'hit', stem: 'A woman with acute isolated HIT has platelets 38 × 10⁹/L and no bleeding; she is on argatroban. The surgical team asks for platelet transfusion before a dental clean. What do you advise?', choices: ['Transfuse 1 adult dose before the procedure', 'Transfuse until platelets reach 100', 'Give IVIG, then transfuse', 'No platelets for this low-risk procedure'], answer: 3, why: 'ASH 2018 recommends against routine platelet transfusion in HIT; it is reserved for bleeding or high-risk procedures because it may add to thrombosis. A dental clean is low risk. IVIG is not standard first-line HIT care.', src: ['pl-ash-hit-2018'] },
  { id: 'hit-9', topic: 'hit', stem: 'A man with HIT 2 years ago now needs CABG. The immunoassay is negative and his platelets are normal. Which intraoperative plan fits ASH 2018?', choices: ['Delay surgery for 3 months', 'Heparin during surgery only', 'Bivalirudin is mandatory', 'Plasma exchange before any heparin'], answer: 1, why: 'Remote HIT (immunoassay negative) allows heparin during surgery, avoiding it before and after. Delaying surgery is for acute or subacute A HIT, bivalirudin for when surgery cannot wait in those phases, and plasma exchange is a case-by-case option in active antibody phases.', src: ['pl-ash-hit-2018', 'pl-isth-cpb-2026'] },
  { id: 'hit-10', topic: 'hit', stem: 'A 34-year-old woman has a headache 9 days after an adenoviral-vector vaccine. She has cerebral venous sinus thrombosis, platelets 45 × 10⁹/L, D-dimer 10 times the upper limit and has never had heparin. Which treatment is right?', choices: ['IVIG and a non-heparin anticoagulant', 'UFH infusion and platelet transfusion', 'Plasma exchange and caplacizumab', 'Warfarin and aspirin'], answer: 0, why: 'This is VITT: anti-PF4 antibodies with thrombosis 4-28 days after the vaccine. Guidance gives IVIG 1 g/kg/day for 2 days with a non-heparin anticoagulant and avoids platelet transfusion and heparin. Caplacizumab is for TTP; warfarin is unsafe while platelets are low.', src: ['pl-vitt-2021', 'pl-anti-pf4-2026'] },
];

const hitF: Flashcard[] = [
  { id: 'fc-hit-1', topic: 'hit', front: 'HIT antigen', back: 'PF4-heparin complex; IgG immune complexes activate platelets via FcγRIIa.' },
  { id: 'fc-hit-2', topic: 'hit', front: 'Typical HIT timing', back: 'Fall begins 5-10 days after heparin starts; within 24 h if heparin in the prior 30 days.' },
  { id: 'fc-hit-3', topic: 'hit', front: '4Ts items', back: 'Thrombocytopenia, Timing, Thrombosis, oTher causes; each 0-2.' },
  { id: 'fc-hit-4', topic: 'hit', front: '4Ts bands', back: '0-3 low; 4-5 intermediate; 6-8 high.' },
  { id: 'fc-hit-5', topic: 'hit', front: 'Low 4Ts score: action', back: 'No testing and no empirical treatment (NPV 0.998).' },
  { id: 'fc-hit-6', topic: 'hit', front: 'Immunoassay vs functional assay', back: 'Immunoassay: sensitive, detects antibodies. Functional (SRA, HIPA): specific, shows platelet activation.' },
  { id: 'fc-hit-7', topic: 'hit', front: 'Argatroban start (adult)', back: '2 µg/kg/min, no bolus; 0.5 in hepatic impairment; aPTT 1.5-3 × baseline, ≤100 s.' },
  { id: 'fc-hit-8', topic: 'hit', front: 'Argatroban rate formula', back: 'mL/h = µg/kg/min × kg × 60 ÷ µg/mL.' },
  { id: 'fc-hit-9', topic: 'hit', front: 'When to start warfarin in HIT', back: 'After platelet recovery (usually ≥150), ≤5 mg, overlap ≥5 days and until INR in range.' },
  { id: 'fc-hit-10', topic: 'hit', front: 'Argatroban to warfarin switch', back: 'Stop argatroban when combined INR >4; recheck INR in 4-6 h.' },
  { id: 'fc-hit-11', topic: 'hit', front: 'Rivaroxaban for HITT', back: '15 mg twice daily × 3 weeks, then 20 mg daily.' },
  { id: 'fc-hit-12', topic: 'hit', front: 'HIT phases', back: 'Acute; subacute A (functional +); subacute B (functional −, immunoassay +); remote (immunoassay −).' },
  { id: 'fc-hit-13', topic: 'hit', front: 'Monitoring in postoperative UFH', back: 'Count at least every other day, day 4 to day 14 (risk >1%).' },
  { id: 'fc-hit-14', topic: 'hit', front: 'VITT', back: 'Anti-PF4 antibodies 4-28 days after adenoviral-vector vaccine; thrombosis, low platelets, very high D-dimer; IVIG + non-heparin anticoagulant.' },
];

const hitC: CaseFile[] = [
  {
    id: 'case-hit-1', topic: 'hit', title: 'A swollen leg after hip surgery', setting: 'Orthopaedic ward, 67-year-old man (80 kg)',
    steps: [
      { prompt: 'He had hip replacement 8 days ago and has had UFH 5000 units SC every 12 hours since day 0. Today his left calf is swollen and ultrasound shows a popliteal DVT. No new drugs, no sepsis. What is the 4Ts score?', data: [{ label: 'Platelets day 1', value: '240 × 10⁹/L' }, { label: 'Platelets day 4', value: '230 × 10⁹/L' }, { label: 'Platelets day 8', value: '95 × 10⁹/L', flag: 'low' }],
        choices: [
          { text: '6: high', feedback: 'Recount: fall 60% (2), day 5-10 onset (2), new DVT (2), no other cause (2).' },
          { text: '8: high', correct: true, feedback: 'Right: every item scores 2.' },
          { text: '4: intermediate', feedback: 'A nadir of 95 still scores 2 because the fall is >50% and the nadir ≥20.' },
        ] },
      { prompt: 'What now, before any result?',
        choices: [
          { text: 'Switch UFH to therapeutic enoxaparin', feedback: 'LMWH cross-reacts with HIT antibodies; all heparin must stop.' },
          { text: 'Stop heparin, start argatroban, send immunoassay', correct: true, feedback: 'Right: high score, so stop heparin, start a non-heparin anticoagulant at therapeutic intensity and test.' },
          { text: 'Stop heparin and wait for the immunoassay result first', feedback: 'Thrombosis risk continues after heparin stops; start an alternative now.' },
          { text: 'Platelet transfusion and warfarin', feedback: 'Neither: no routine platelets, and no VKA until platelets recover.' },
        ] },
      { prompt: 'Liver function is normal. Argatroban is 250 mg in 250 mL. What rate do you prescribe?',
        choices: [
          { text: '9.6 mL/h (2 µg/kg/min)', correct: true, feedback: 'Right: 2 × 80 × 60 = 9600 µg/h ÷ 1000 µg/mL = 9.6 mL/h; aPTT at 2 hours, target 1.5-3 × baseline and ≤100 s.' },
          { text: '2.4 mL/h (0.5 µg/kg/min)', feedback: 'The reduced dose is for hepatic impairment or critical illness; he has neither.' },
          { text: '9.6 mL/h with a 100 µg/kg bolus', feedback: 'No bolus is used for HIT.' },
        ] },
      { prompt: 'The IgG immunoassay OD is 2.4. Do you need a functional assay?', data: [{ label: 'PF4/heparin IgG OD', value: '2.4 (cut-off 0.4)', flag: 'high' }],
        choices: [
          { text: 'Yes, and hold argatroban until the functional assay returns', feedback: 'Treatment continues regardless of the functional assay.' },
          { text: 'Repeat the immunoassay in a week instead', feedback: 'Repeating adds nothing here.' },
          { text: 'It may be unnecessary: high 4Ts and OD >2', correct: true, feedback: 'Right: ASH 2018 notes the functional assay may be unnecessary in this situation.' },
        ] },
      { prompt: 'On day 6 of argatroban platelets are 190 × 10⁹/L. How do you finish treatment for this HIT-associated DVT?', data: [{ label: 'Platelets', value: '190 × 10⁹/L' }, { label: 'Creatinine clearance', value: '85 mL/min' }],
        choices: [
          { text: 'Rivaroxaban 15 mg twice daily × 3 weeks, then 20 mg daily', correct: true, feedback: 'Right: ASH 2018 Table 2 HITT dosing; a DOAC rather than a VKA once platelets recover; a 3-month course for a provoked DVT is typical.' },
          { text: 'Warfarin 10 mg alone, stop argatroban today', feedback: 'Warfarin needs ≤5 mg, ≥5 days of overlap and an INR in range; stopping argatroban now leaves no protection.' },
          { text: 'Stop anticoagulation now that platelets recovered', feedback: 'He has thrombosis; anticoagulation continues for a defined course.' },
        ] },
    ],
    takeaway: 'High 4Ts: stop every heparin, start argatroban at 2 µg/kg/min without waiting for tests, let a strongly positive immunoassay confirm, and finish with a DOAC once platelets recover.',
    src: ['pl-ash-hit-2018', 'pl-may-cuker-2024', 'pl-argatroban-label'],
  },
  {
    id: 'case-hit-2', topic: 'hit', title: 'Two falls after bypass surgery', setting: 'Cardiac surgical ICU, 58-year-old man (90 kg)',
    steps: [
      { prompt: 'Day 2 after CABG on cardiopulmonary bypass, his platelets have fallen from 210 (before surgery) to 95 × 10⁹/L. He is on UFH prophylaxis and has no thrombosis or heparin in the past year. A resident wants to send a HIT test. Your view?', data: [{ label: 'Platelets', value: '95 × 10⁹/L', flag: 'low' }],
        choices: [
          { text: '4Ts 2, low: no test, keep heparin', correct: true, feedback: 'Right: fall >50% (2), but onset before day 4 without recent heparin (0), no thrombosis (0), definite other cause, bypass (0). Low score: no testing.' },
          { text: 'Send the PF4 immunoassay now, just to be safe', feedback: 'Antibodies form in 20-50% after bypass; testing a low score yields false positives.' },
          { text: 'Switch to argatroban now', feedback: 'A low score needs no empirical treatment.' },
        ] },
      { prompt: 'Platelets recover to 180 on day 5, then fall to 70 on day 8. His right arm, which holds a central line, swells: ultrasound shows a subclavian DVT. He also has a new fever. What is the 4Ts score now?', data: [{ label: 'Platelets day 5', value: '180 × 10⁹/L' }, { label: 'Platelets day 8', value: '70 × 10⁹/L', flag: 'low' }],
        choices: [
          { text: '4: intermediate', feedback: 'Timing scores 2: a second fall starting day 5-10 after bypass is the classic biphasic pattern.' },
          { text: '7: high', correct: true, feedback: 'Right: 61% fall (2), clear day 5-10 onset (2), new thrombosis (2), possible other cause, fever (1).' },
          { text: '5: intermediate', feedback: 'The new DVT scores 2, not 1.' },
        ] },
      { prompt: 'He has heart failure (ejection fraction 25%), anasarca and a congested liver. Heparin is stopped. How do you start argatroban?',
        choices: [
          { text: '2 µg/kg/min, the standard adult start', feedback: 'With heart failure and anasarca after cardiac surgery, CHEST 2012 advises 0.5-1.2 µg/kg/min.' },
          { text: '0.5 µg/kg/min, titrated to the aPTT', correct: true, feedback: 'Right: 0.5 × 90 × 60 ÷ 1000 = 2.7 mL/h at 1 mg/mL; check aPTT at 2 hours.' },
          { text: '10 µg/kg/min to reach target fast', feedback: '10 µg/kg/min is the maximum, not a start; it risks bleeding.' },
        ] },
      { prompt: 'The immunoassay OD is 0.9 (cut-off 0.4). What next?', data: [{ label: 'PF4/heparin OD', value: '0.9', flag: 'high' }],
        choices: [
          { text: 'HIT confirmed; no more tests', feedback: 'A moderate OD has a lower probability of HIT; confirm with a functional assay.' },
          { text: 'HIT excluded; restart the heparin prophylaxis', feedback: 'A positive immunoassay does not exclude HIT.' },
          { text: 'Send a serotonin release assay', correct: true, feedback: 'Right: a positive immunoassay goes to a functional assay; keep argatroban meanwhile.' },
        ] },
      { prompt: 'The SRA is positive. Platelets recover to 200 by day 14 and the SRA is still positive. He needs to finish DVT treatment. What fits ASH 2018?', data: [{ label: 'Creatinine clearance', value: '70 mL/min' }],
        choices: [
          { text: 'Apixaban 10 mg twice daily × 1 week, then 5 mg twice daily', correct: true, feedback: 'Right: subacute HIT A, a DOAC rather than a VKA; ASH Table 2 HITT dosing.' },
          { text: 'Therapeutic enoxaparin', feedback: 'All heparins remain contraindicated with a positive functional assay.' },
          { text: 'No anticoagulation once platelets recovered', feedback: 'He has a DVT; treat it for a defined course.' },
        ] },
      { prompt: 'Eight months later he needs aortic valve surgery. The immunoassay is now negative. What is the anticoagulation plan for bypass?', data: [{ label: 'PF4/heparin OD', value: '0.15 (negative)' }],
        choices: [
          { text: 'Delay surgery a further year', feedback: 'Delay is for acute or subacute A HIT.' },
          { text: 'UFH during surgery only', correct: true, feedback: 'Right: remote HIT; heparin for bypass, none before or after.' },
          { text: 'Bivalirudin, as heparin is banned for life', feedback: 'Heparin is not banned for life; bivalirudin is for surgery that cannot wait in acute or subacute A HIT.' },
        ] },
    ],
    takeaway: 'After bypass an early fall is expected; a second fall from day 5 is HIT until proven otherwise. Reduce argatroban in heart failure, confirm with a functional assay, and allow heparin again for surgery once antibodies are gone.',
    src: ['pl-ash-hit-2018', 'pl-may-cuker-2024', 'pl-chest-hit-2012', 'pl-argatroban-label'],
  },
];

const notConfirmed: string[] = [
  'The IWG 2009 definitions (Rodeghiero) were read in a secondary review because the publisher page refused the fetch.',
  'The lower limit of about 150 × 10⁹/L for platelet counts, the mechanism groups of thrombocytopenia and the smear clues are standard teaching, not checked against a primary text here.',
  'The secondary causes of ITP listed in the work-up fact (viral infection, autoimmune and lymphoproliferative disease) are standard teaching; only H. pylori testing was confirmed in the ICR.',
  'ICTMG 2019 FNAIT recommendations, Arnold 2013 on drug-induced thrombocytopenia, the PLASMIC derivation (Bendapudi 2017), the ICSH 2021 schistocyte update and the 4Ts derivation (Lo 2006) were read in abstract only.',
  'The ICR 2019 pediatric and response sections were cut off in the copy read; pediatric ITP doses come from ASH 2019.',
  'The 2020 ISTH TTP treatment guideline was read as restated in the 2025 focused update, not separately.',
  'The list of other TMAs (DIC, malignant hypertension, scleroderma renal crisis, drug, transplant and cancer TMA, Evans syndrome) is standard teaching; no primary source was opened for each.',
  'Avoiding steroids and platelet transfusion in STEC-HUS is standard practice; IDSA 2017 was checked only for antibiotics, antimotility agents, fluids and monitoring.',
  'Pediatric HIT incidence: HIT in children is described as rare, mostly in intensive care and cardiac surgery, but no primary figure was confirmed.',
  'Venous limb gangrene with warfarin in HIT, and stopping heparin flushes and heparin-coated catheters, are stated from standard teaching.',
  'The typical 3-6-month duration for HIT with thrombosis is standard practice; ASH 2018 did not address it.',
  'The 2026 AATS cardiac-surgery consensus, the 2026 ISTH SSC bypass guidance and the 2026 NEJM review of anti-PF4 disorders were read in abstract only.',
  'VITT criteria come from a 2021 comparison of ISTH, ASH and CDC guidance, not from each guidance document in full.',
  'The platelet curves in the timeline tools are teaching shapes drawn to match the described timing, not patient data.',
  'The neonatal and obstetric branches of the differential tool (transplacental maternal ITP antibodies, sepsis or DIC in sick neonates, delivery as the treatment of HELLP) and the speed of response to IVIG and corticosteroids shown in the timeline tool are standard teaching, not checked against a primary text.',
];

export const DOMAIN: Domain = {
  sources,
  topics: [thr, tma, hit],
  questions: [...thrQ, ...tmaQ, ...hitQ],
  flashcards: [...thrF, ...tmaF, ...hitF],
  cases: [...thrC, ...tmaC, ...hitC],
  notConfirmed,
};
