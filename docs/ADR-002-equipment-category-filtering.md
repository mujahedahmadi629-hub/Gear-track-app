ADR-002: Equipment Category Filtering
Status: Accepted
Date: 06 December 2026

Context
GearTrack staff needed a way to find more easily the equipment by category. Previously, all equipment display togther it makes hard for staff to locate specific types of equipment.

Decision
The Available Equipment section now has a category dropdown. Employees can choose from All, Cameras, Laptops, or Accessories. Instead of being hardcoded in HTML, the category selections are produced dynamically from the available equipment data.

The equipment list instantly refreshes without requiring a page reload when a staff member chooses a category. This speeds up and simplifies the screening process.

Consequences

By choosing a category, employees may now locate equipment more quickly. If new categories are added, it will be simpler to manage because the system automatically creates category options from the equipment data. When the equipment list is updated, the chosen category is also maintained.

Alternative Considered

It was considered to hardcode the category options directly in HTML. However, because dynamically creating categories from the equipment data is more adaptable and simpler to maintain, this method was not chosen. 
