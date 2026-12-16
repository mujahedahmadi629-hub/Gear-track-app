ADR-005: Overdue Loan Awareness
date: 10 December 2026

Context
Equipment loans that have passed their anticipated return date must be easily identified by department employees. In the past, the Active Loans section showed due dates but did not visually differentiate between loans that were past due and those that were still within their return term.


Decision

By comparing each active loan's due date with the current date when the Active debts section is presented, the program finds past-due debts.
An extra overdue CSS class is applied to loans whose due date is sooner than the current date. This class visually distinguishes past-due loan cards with a red border and backdrop hue.
Additionally, an overdue summary pill appears at the top of the list of active loans. It displays the total number of past-due active loans.
In order to ensure that the shown number accurately represents the current loan data, the overdue count is computed during rendering rather than being saved separately.
The program uses the DD-MM-YYYY date format to compare loan due dates with the current date. Overdue loans are only those that are currently in effect and have due dates earlier than today.


Consequences 

Without having to check each due date separately, department workers may more easily discover equipment that is past due. An instant summary of all outstanding past-due loans is given by the summary counter.
The implementation makes advantage of the current CSS style structure and loan data. There is no need to modify the data service or add new storage fields.