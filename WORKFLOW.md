# Walkthrough: Drafts & Confirmed Workflow

I've fully implemented the requested workflow to properly separate **Drafted** and **Created** question papers across your dashboard, along with the ability to pause and resume work.

## What Changed?

### 1. Dashboard Enhancements
Both the `Dashboard` and the `SyllabusManagerPage` (your main view) have been entirely updated:
- **Drafted Question Papers**: Any paper saved as a draft now correctly appears here. Each card features a `Continue` button (which resumes exactly where you left off) and a `Delete` button.
- **Created Question Papers**: Papers that have been fully generated and explicitly confirmed now appear in this section. Each card features a `View Paper` button (to read the finalized content) and a `Delete` button.

### 2. Intelligent Resumption ("Continue Editing")
- When you click `Continue` on a draft, the app fetches the saved data from the database and intelligently decides where to place you:
  - If the draft has generated questions (i.e. you were reviewing text), it drops you directly into **Review Mode**.
  - If the draft is just a blueprint with marks/rules, it drops you back into the **Builder Mode**.

### 3. Builder Flow Updates
- **Save Draft Buttons**: Added a "Save Draft" button to both the Question Paper Builder and the Question Review screens. This allows you to pause work and safely exit at any time without locking the paper as "Final".
- **Confirm Finalization**: When you click the final `Confirm Question Set` button at the end of the review step, it now properly marks the paper as `CONFIRMED` in the database, automatically moving it into the "Created" section on your dashboard.

## Verification
You can verify this by going to the Dashboard or Syllabus Manager. Create a new paper, click "Save Draft" immediately. See it appear in the Drafts section. Click "Continue" to jump back in, finish generation, and click "Confirm Question Set" to see it graduate to the "Created Question Papers" section!
