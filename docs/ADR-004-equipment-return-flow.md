ADR-004: Equipment Return Flow
Status: Accepted 

Date: 08 December 2026


Context

GearTrack needs a dependable method for users to return borrowed equipment. To guarantee that the system shows correct information, the loan record and equipment availability must be updated when equipment is returned.


Decision

To handle the equipment return procedure, a returnLoan(loanId) method was added to dataService.js. The loan status changes from active to returned and the associated equipment status changes from loaned to available when a user selects the Mark Returned button on an active loan card.
Following the return process, the Active Loans section and equipment list are instantly updated. Only loans that are currently active are shown in the Active Loans screen after returned loans are eliminated.

Before modifiying the loan`s state, the returnLoan() method verifies that it is now active. This stops the processing of a loan that has already been returned.

Consequences

This implementation guarantees that returned equipment becomes available for future checkout and makes it simple for users to return equipment. Additionally, it synchronises loan and equipment statuses and instantly updates the user interface's visuals.

Testing 

An active equipment loan was returned in order to verify the return functionality. The related equipment status was confirmed to be available, and the loan status was confirmed to be returned. Additionally, it was verified that the Checkout option was once again accessible and that the returned loan had vanished from the Active Loans area.