# GearTrack — Department Equipment Loan Manager

GearTrack is an internal web application used by college department staff to manage the loaning of shared equipment (cameras, laptops, tripods, and tools) to students and faculty.

This repository serves as a starter pack inherited from a previous developer. Your task as a junior developer joining the team is to explore the existing architecture, maintain the established coding standards, and implement features from the documented project backlog.

## Repository Structure

```text
geartrack/
├── index.html
├── css/
│   ├── main.css
│   └── components.css
├── js/
│   ├── app.js
│   └── dataService.js
├── ADR/
│   ├── ADR-001-Local-Storage-for-Data-Persistence.md

│   ├── ADR-003-Safe-DOM-Manipulation-to-Prevent-XSS.md
│   ├── ADR-004-Equipment-Checkout-and-Return-Workflow.md
│   ├── ADR-005-Overdue-Loan-Tracking.md
│   
├── README.md
└── backlog.md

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

1. Open or clone the repository on your local machine.
2. **Launch via Local HTTP Server:** Because this project uses native ES modules (`import`/`export`), opening `index.html` directly via the file system (`file://`) will trigger CORS restrictions. Use a local development server such as the Live Server extension for VS Code.
3. **Inspect the Data:** On initial load, `dataService.js` seeds initial sample data into your browser's `localStorage`. You can clear your browser storage at any time to reset to the default state.

## Features Working Out-of-the-Box

* **Data Seeding & Persistence:** Automated initial data bootstrap into `localStorage` if empty.
* **Equipment List View:** Dynamic rendering of current department equipment with categories and availability status.
* **Active Loans View:** Dynamic rendering of current active gear loans, detailing borrower contact info and return due dates.
* **Overdue Loan Awareness:** Automatically detects past-due active loans, shows an overdue loan counter, and highlights past-due loan cards.

## Feature Backlog Overview

**Core:**

* **`GT-101` (Low)**: **Checkout Form Modal
* **`GT-102` (Low):** Equipment Category Filtering
* **`GT-103` (Medium):** DOM-based XSS Mitigation
* **`GT-104` (Medium):** Return Gear / Check-In Flow

**Stretch - choose 2:**

* **`GT-105` (Medium-High):** Overdue Loan Awareness
* **`GT-106` (Medium-High):** Live Inventory Search & Debouncing


 GT-101 through GT-106 the chosen features. For the complete approval, see `backlog.md`




## How to Use the Application
1-Use a local development server, like VS Code Live Server, to launch GearTrack.
2-Look over the equipment listed in the section titled "Available Equipment."
3-To show equipment from a particular category, use the category filter.
4-To locate equipment by name or ID, use the search field.
5-On an equipment card that is available, click the Checkout button.
6-In the checkout form, provide the borrower's name, email address, and anticipated return date.
7-To register the equipment loan, confirm the checkout.
8-Go to the Active Loans section to view current loans.
9-When the equipment is returned, choose Mark Returned.
10-To find equipment that is past its return date, look at the highlighted loan cards and the overdue summary.

## Testing Summary
To verify the implemented features and make sure the program functions as intended, manual testing was done.
- To ensure that potentially dangerous HTML inputs were presented as text rather than performed, GT-103 was tested.
- To verify that returned loans were updated and equipment was once again available, GT-104 was tested.
- In order to verify the overdue summary count and overdue loan highlighting ,GT-105 was tested.
- Equipment names, IDs, category filtering, empty search results, and ematying the search box were used to evaluate GT-106.



## Known Limitations
Instead of using a central database, the program uses browser local storage to record loan and equipment data. As result, individuals and computers do not automatically share data.

Role-based access control, user authentication, and a production API are not yet in place or add it.
When  saved data is deleted from browser storage, the initial sample data is seeded once more.


## Future Improvements

`The following improvements could be considered for future development:`
- Incorporate a backend database to facilitate loan records and shared equipment. 
- For department employees, implement role-based access control and user authentication. 
- Keyboard focus management and Escape-key support can enhance modal accessibility. 
- Include more thorough loan reporting and equipment usage. 
- To increase dependability and facilitate future maintenance, implement automated tests.



