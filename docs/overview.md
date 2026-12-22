# **Project Overview**

## **Problem**

The Physical Fitness Test (PFT) results at the Cavite State University are recorded and scoured by hand. For each student, they convert units, compute BMI, then look up up to 13 norm tables split by sex and age, convert each rating into points, and average those into a final grade. A class of 40 means hundreds of lookups per testing period, and each one can be misread.

The results also stop at the paper score card. Students take the PFT at the start and end of every FITT subject, but there is no easy way to compare those results over time. Students can’t see whether they improved, let alone how to.

Finally, the CSPEAR PFT Standard (as of September 2024\) has gaps and inconsistencies, such as missing age brackets, overlapping ranges, and conflicting values for the same test. Instructors and/or students currently resolve these case by case, so two instances can grade the same result differently.

## **Objectives**

1. **Automate scoring:** Convert results into classifications, points, and a final grade exactly as the CSPEAR PFT Standard defines them, with no manual lookups.  
2. **Keep a lasting record:** Store every student’s results across semesters so pre-tests and post-tests can be compared.  
3. **Give instructors visibility:** Show each class’s progress and results at a glance, and let instructors take the data out for their own records.  
4. **Protect student data:** Limit access to CvSU accounts and to the people who need each record, in line with the Data Privacy Act (RA 10173).  
5. **Make the standard consistent:** Produce one verified, unambiguous version of the PFT norms, plus a list of issues in the manual that still need looking into.

## **Technical components**

The app is a SvelteKit single-page app backed by Firebase. All scoring is done on the client-side so it runs on Firebase’s free plan.

| Component | Choice | Role |
| :---- | :---- | :---- |
| Frontend | SvelteKit (@sveltejs/adapter-vercel) | Pages, components, and file-based routing; readable for anyone who knows HTML, CSS, and JS |
| Language | TypeScript | Catch mistakes where math is; keep components approachable |
| Styling | Cascading Style Sheets | Consistent, mobile-first look |
| Authentication | Firebase Authentication, Google sign-in | Only CvSU accounts can sign in |
| Database | Cloud Firestore (NoSQL) | Store students, sections, test sessions, and results; security rules limit who reads and writes each record |
| Scoring engine | TypeScript | Unit conversion, BMI, classification, points, and final grade. |
| Norms data | JavaScript Object Notation | The source of every norm table and grading scales |
| Testing | Vitest | Checks the engine against hand-computed expected results |
| Export | SheetJS | Excel and CSV downloads for instructors |
| Hosting | Vercel | Serves the built app |
| Version control  | Git and GitHub | Code, issues, and the bug tracker |

