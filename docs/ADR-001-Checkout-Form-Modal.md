
ADR-001: Implement Checkout Form Modal

Status: Accepted

Date: 06 December 2026

Context
GearTrack required a means for users to view the equipment that was available.
In the past, there was no checkout form to record new loans,but users could inspect equipment and active loans.

Decision
A Checkout modal made to allow users to borrow available equipment.

The modal includes the following fields: Borrower Email, Borrower Name and 
Return Date.
Loan details are saved to localStorage using the current dataService.saveLoan() function. 
The equipment list and active loans are updated without requiring a page reload once the modal closes.
The form was shown as a centred popup with a backdrop overlay thanks to the addition of CSS styling.

Consequences:
1- Users or Borrower can check out available equipment.
2- Borrower details and return date are recorded.
3- Equipment status updates to loaned.
4-Active loans refresh  automatically.
5- The check out form can closed and opend without leaving the dashboard.
6- User are prevented from submitting invalid or incomplete form detials during the checkout process.

Alternatives Considered
Because a modal offers a neater interface and only appears when the user chooses
the check out equipment, keeping the displayed on the dashboard was not chosen.