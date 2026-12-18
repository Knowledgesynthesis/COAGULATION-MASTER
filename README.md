# Coagulation Master

An interactive course in hemostasis and thrombosis: 24 topics in 8 domains, 71 interactive tools, 240 questions, 48 cases and 350 flashcards. Live at https://coagulation-master.vercel.app.

## What it covers

- **Physiology:** the cell-based model, natural anticoagulants, fibrinolysis, developmental hemostasis and pregnancy.
- **Laboratory:** PT, aPTT, INR, pre-analytical errors, mixing studies, lupus anticoagulant, Bethesda assay, factor assays, viscoelastic testing and platelet function tests.
- **Bleeding:** the bleeding workup, hemophilia, VWD and rare factor deficiencies.
- **Acquired coagulopathy:** DIC, liver disease, vitamin K deficiency, massive bleeding and blood components.
- **Platelets:** thrombocytopenia, ITP, TTP and other TMAs, HIT.
- **Thrombosis and therapy:** VTE diagnosis and treatment, thrombophilia and APS, anticoagulants, reversal and periprocedural management.

Every fact links to its source. The Sources page lists the values that could only be checked in an abstract or a secondary source.

## Develop

```
npm ci
npm run dev
npm run build   # tsc, the content check, then vite build
```

`npm run check` verifies sources, tool placement, question counts and the clinical self-tests in `src/lib/clinical`.
