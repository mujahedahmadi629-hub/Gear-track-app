# GearTrack — Department Equipment Loan Manager

GearTrack is an internal web application used by college department staff to manage the loaning of shared equipment (cameras, laptops, tripods, and tools) to students and faculty.

This repository serves as a starter pack inherited from a previous developer. Your task as a junior developer joining the team is to explore the existing architecture, maintain the established coding standards, and implement features from the documented project backlog.

## Repository Structure

```text
geartrack/
├── index.html          # Application entry point & HTML skeleton
├── css/
│   ├── main.css        # Global CSS reset, variables, & responsive dashboard layout
│   └── components.css  # Component-specific styles (cards, badges, buttons)
├── js/
│   ├── app.js          # Main UI controller & DOM rendering logic
│   └── dataService.js  # Data abstraction layer (localStorage engine)
├── README.md           # Project documentation & onboarding guide
└── backlog.md          # Prioritised task backlog

```

## Architecture & Style Guide

### 1. Data Access Architectural Rule

**All data retrieval and persistence must go through `js/dataService.js`.**
UI components and controller files (`app.js`) must **never** access `localStorage` directly. All data access functions return Promises/async responses to emulate a real asynchronous backend API.

```javascript
// Correct usage in components/controllers:
import { dataService } from './dataService.js';

const equipment = await dataService.getEquipment();
```

### 2. JavaScript Style Standards

* **ES Modules:** Use native ES6 module imports/exports (`type="module"` in HTML).
* **Variable Declaration:** Default to `const`. Use `let` only when reassignment is required. Do not use `var`.
* **Naming Conventions:**
* `camelCase` for variable, property, and function names (e.g., `getActiveLoans`).
* `PascalCase` for constructor functions or component files (e.g., `EquipmentList.js`).
* `kebab-case` for CSS class names and IDs (e.g., `.equipment-card`, `#active-loans-list`).


* **DOM & Security:** When rendering dynamic content into the DOM, ensure user-provided input is sanitised to prevent DOM-based XSS vulnerability vectors.

## Getting Started

1. **Download** this repository to your local machine.
2. **Launch via Local HTTP Server:** Because this project uses native ES modules (`import`/`export`), opening `index.html` directly via the file system (`file://`) will trigger CORS restrictions. Use a local development server such as the Live Server extension fo r VS Code.
3. **Inspect the Data:** On initial load, `dataService.js` seeds initial sample data into your browser's `localStorage`. You can clear your browser storage at any time to reset to the default state.

## Features Working Out-of-the-Box

* **Data Seeding & Persistence:** Automated initial data bootstrap into `localStorage` if empty.
* **Equipment List View:** Dynamic rendering of current department equipment with categories and availability status.
* **Active Loans View:** Dynamic rendering of current active gear loans, detailing borrower contact info and return due dates.
* **Overdue Loan Awareness:** automatically detects past-due active loans, shows an overdue loan counter, and highlights past-due loan cards.

## Feature Backlog Overview

**Core:**

* **`GT-101` (Low)**: **Checkout Form Modal
* **`GT-102` (Low):** Equipment Category Filtering
* **`GT-103` (Medium):** DOM-based XSS Mitigation
* **`GT-104` (Medium):** Return Gear / Check-In Flow

**Stretch - choose 2:**

* **`GT-105` (Medium-High):** Overdue Loan Awareness
* **`GT-106` (Medium-High):** Live Inventory Search & Debouncing
* **`GT-107` (High):** Department Usage Stats Dashboard
* **`GT-108` (High):** Client-Side CSV Data Export

Refer to `backlog.md` for full acceptance criteria. Core tickets are mandatory; complete 2 of the 4 Stretch tickets.

GT-103: DOM-Based XSS Mitigation

Originally, the program rendered equipment and active loan information using innerHTML with template literals. Because the browser might read user-provided input as HTML, potentially enabling the execution of malicious scripts, this posed a security risk. This is called Cross-Site Scripting (XSS) based on the DOM.

The rendering routines in app.js were redesigned to use document in order to fix this vulnerability.Instead of using innerHTML to inject unsanitized user input, use createElement(), textContent, and appendChild().

By using textContent, user-provided data is guarantyd to be shown as plain text instead than being interpreted as HTML. This stops harmful event-handler characteristics and inserted script tags from running.
The changes  were tested using the following inputs:
<script>alert('xss')</script>

<img src="x" onerror="alert(1)">
The test inputs were handled as text and did not execute JavaScript.

GT-104: Return Equipment Flow
Overview
The ability for users to designate borrowed equipment as returned and have it immediately made available for checkout again has been implemented.


Features Implemented
DataService.js now has a returnLoan(loanId) method.
Every active loan card now has a Mark Returned button.
When the return button is pressed, the loan status is changed from active to returned.
The corresponding equipment status was changed from loaned to available.
As soon as the equipment was returned, the equipment list and active loans display were refreshed.
The Active Loans area is cleared of returned loans.



Testing 
1-found a current equipment loan by opening GearTrack.
2-The Mark Returned button was clicked.
3-confirmed that the loan's status was changed to returned.
4-confirmed that the status of the item had changed to available.
5-confirmed that the loan that was repaid had vanished from the Active Loans area.
6-confirmed that the returned equipment's Checkout button was once again accessible.

Result
The equipment return flow functions as it should. Only active loans are shown in the Active Loans section, and returned equipment is made available for future checkout.

GT- 105: Overdue Loan Awareness

Overview
Active equipment loans that are past their return deadline are now identified by the application. Equipment that has not been returned on time is easily identified by department staff thanks to the visual highlighting of overdue loans.

Features Implemented 

renderActiveLoans() function.
An extra overdue CSS class is applied to loan cards that are past due.
To make them simple to spot, the past-due cards have a red border and background hue.
The number of past-due active loans is shown at the top of the Active Loans list in an overdue summary pill.
Every time an active loan is made, the overdue count is adjusted.


Testing
1-GearTrack was launched in the web browser.
2-I looked for an active loan with a 2026-08-15 due date.
3-verified that there was a red border and backdrop on the past-due loan card.
4-verified that there was one outstanding loan included in the overdue summary.


Result 

The overdue debt awareness tool functions as it should. The overdue counter shows the accurate number of past-due loans, and active loans with due dates earlier than the current date are highlighted.

GT-106: Live Inventory Search & Debouncing

Overview

Department workers may now easily find specific equipment by name or ID without having to reload the website thanks to a live inventory search tool.
The equipment list is situated beneath the search input. The equipment list is automatically filtered by the search word as the user types.

Features Implemented 

-In index.html, an equipment search input area has been added above -the equipment list.
-In app.js, a reusable debounce() utility method was implemented.
-To stop the filtering mechanism from operating excessively as users -input, a 300 ms debounce delay was added.
-You can search equipment by ID or name.
-Case is not a factor in search matching.
-The current equipment category filter is integrated with the search.
-When no equipment matches the search query, an inline "No equipment found" notice is added.
-You don't need to restart the page to see the updated search results.

Testing
1-The web browser was used to launch GearTrack.
2-entered the name of an item of equipment into the search field and verified that the equipment matched.
3-verified that the matching item displayed after conducting a search using an equipment ID.
4-tested both the search field and the category filter.
5-confirmed that no equipment was discovered after entering a search keyword that did not match any equipment. A message showed up.
6-verified that the equipment list reappeared after clearing the search field.
7-After examining the equipment, the search was tested.
8-used the Mark Returned button to return the equipment and verified that the search was still active.

Result

The live inventory search function works as it should. The search updates the equipment list without requiring a page reload, and staff may easily find equipment by name or ID. The empty-state message gives explicit feedback when no matching equipment is identified, and the 300 ms debounce minimises pointless filtering actions.