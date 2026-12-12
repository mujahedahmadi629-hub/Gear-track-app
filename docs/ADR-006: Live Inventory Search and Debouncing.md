ADR-006: Live Inventory Search and Debouncing
date: 11 December 2026
feature: Live Inventory Search and Debouncing 

Context
Employees must be able to quickly find particular equipment in the GearTrack inventory. As the inventory increases, manually searching the equipment list becomes ineffective. To enable users to locate equipment by name or ID without having to reload the page, a live search function is required.

Decision
JavaScript was used to provide a live inventory search function. Above the equipment list, a search input form was added. The program uses case-insensitive matching to filter equipment by name or ID. To cut down on pointless filtering while users input, a reusable debounce function adds a 300 ms delay. Additionally, the search is compatible with the current category filter. An inline message notifies the user that no equipment was discovered when the search term does not match any equipment. The current dataService module is still used to retrieve equipment data.


Consequences

Staff members may find equipment faster without having to reload the website thanks to the new search tool. While debouncing minimises needless filtering operations, searching by equipment name or ID makes the inventory easier to navigate. When no matching equipment is accessible, the empty-state message gives clear feedback, and the current category filter is still compatible with the search function.

One drawback is that JavaScript is needed for the search feature to function. Additionally, there is a brief lag before the results are updated due to the 300 ms debounce.



Implementation

The js/app.js file contains the implementation of the feature. The equipment filtering function's frequency of execution is managed via a reusable debounce() auxiliary. Changes to the search box are detected by an input event listener, and the equipment list is filtered by ID and name. When no matching equipment is identified, the implementation additionally shows an empty-state message.