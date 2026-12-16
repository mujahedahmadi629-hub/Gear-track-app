ADR-003: DOM- BASED XSS Mitigation
Status: accepted 
Date: 07 December 2026

Context
GearTrack initially rendered equipment and active loan information in app.js using innerHTML and template literals. Because the browser might perceive user-provided data as HTML, this posed a security issue. A DOM-based Cross-Site Scripting (XSS) vulnerability could result from malicious input running JavaScript within the program.

Decision
In order to use the document, the equipment and active loan rendering functions were redesigned.Instead of using innerHTML to inject dynamic content, use createElement(), textContent, and appendChild().

This method guarantees that user-supplied data, like equipment names and borrower information, is shown as plain text instead of being interpreted as HTML. Additionally, dynamically generated buttons have event listeners directly attached to them.

When presenting equipment and loan information, the program now manages user-provided content more securely. 
The program directly generate DOM element and uses textContent for text entered by the user. By doing this, rendering is prevented from interpreting user-provided text as HTML.


Consequences
When presenting equipment and loan information, the program now manages user-provided content more securely. Instead of being performed by the browser, malicious HTML and script input is shown as text.

Because HTML components are explicitly produced and changed using DOM techniques, the rendering code is also simpler to maintain.

Alternatives considered
Because unprocessed user input could result in an XSS vulnerability, the idea of continuing to use innerHTML with template literals was rejected.

Another option was to use a sanitisation library. However, as the program just needs to show user-provided data as text, it was not required for this task. A safer and easier solution is to use textContent.