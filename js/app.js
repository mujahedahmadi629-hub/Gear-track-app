/**
 * Application entry point for rendering equipment and loan data.
 * @module app
 */

import { dataService } from "./dataService.js";
// Starts the application once the HTML document has finished loading.
window.addEventListener("DOMContentLoaded", start);

/**
 * Delays execution of a function until the user stops triggering it.
 *  * This prevents unnecessary filtering while the user is typing.
 * @param {function} callback - Function to execute after the delay.
 * @param {number} - Delay in milliseconds.
 * @returns {function} A debounced version of the callback.
 */
function debounce(callback, delay) {
  let timeoutId;

  return (...args) => {
    // Clears the previous timer whenever the function is called again.
    clearTimeout(timeoutId);
    // Executes the callback after the specified delay.
    timeoutId = setTimeout(() => {
      callback(...args);
    }, delay);
  };
}
/**
 * Initialises the application.
 * Renders equipment and active loans and attaches event listeners
 * to the search field, category filter and checkout form.
 */

function start() {
  renderEquipmentList();
  renderActiveLoans();
  // Listens for changes to the equipment category filter.

  const categoryFilter = document.getElementById(`category-filter`);
  categoryFilter.addEventListener(`change`, renderEquipmentList);
  // Sets up live equipment searching with a 300 ms debounce delay.

  const searchInput = document.getElementById(`equipment-search`);
  const debounceSearch = debounce(renderEquipmentList, 300);

  searchInput.addEventListener(`input`, debounceSearch);

  // Handles equipment checkout form submissions.
  const checkoutForm = document.getElementById(`checkout-form`);
  checkoutForm.addEventListener(`submit`, handleCheckoutSubmit);

  // Closes the checkout modal when the Cancel button is clicked.
  const closeButton = document.getElementById(`close-checkout`);
  closeButton.addEventListener(`click`, closeCheckoutModal);
}

/**
 * GT-102 and GT-106:
 * Retrieves equipment through dataService.js and displays it on the page.
 * Filters equipment by category, name and ID.
 * Uses safe DOM methods to prevent DOM-based XSS.
 * Displays a message when no equipment matches the filters.
 */
async function renderEquipmentList() {
  const container = document.getElementById("equipment-list");
  // Retrieves equipment data through the data service.
  const items = await dataService.getEquipment();
  const categoryFilter = document.getElementById(`category-filter`);

  // Creates the category filter options the first time equipment is loaded.
  if (categoryFilter.options.length === 1) {
    const categories = [...new Set(items.map((item) => item.category))];
    categoryFilter.replaceChildren(); // Removes the existing options before adding the categories.

    // Creates the default All categories option.
    const allOption = document.createElement(`option`);
    allOption.value = `all`;
    allOption.textContent = `All`;
    categoryFilter.appendChild(allOption);

    // Adds each unique equipment category to the dropdown.
    categories.forEach((category) => {
      const option = document.createElement(`option`);
      option.value = category;
      option.textContent = category;
      categoryFilter.appendChild(option);
    });
  }
  // Gets the currently selected category.
  const selectedCategory = categoryFilter.value;
  // Gets the search term and converts it to lowercase for case-insensitive matching.
  const searchInput = document.getElementById(`equipment-search`);
  const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : ``;
  // Filters equipment using both the selected category and search term.
  const filterItems = items.filter((item) => {
    const matchesCategory =
      selectedCategory === `all` || item.category === selectedCategory;
    // Filters equipment using both the selected category and search term.
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm) ||
      String(item.id).toLowerCase().includes(searchTerm);
    // Equipment must match both conditions to be displayed.
    return matchesCategory && matchesSearch;
  });
  // Clears the previous equipment cards before displaying updated results.
  container.replaceChildren();
  // Displays a message if no equipment matches the search or category filter.
  if (filterItems.length === 0) {
    const message = document.createElement(`p`);
    message.textContent = searchTerm
      ? "No equipment matching your search"
      : "No equipment found.";
    container.appendChild(message);
    return;
  }
  // Creates and displays a card for each matching equipment item.
  filterItems.forEach((item) => {
    const card = document.createElement(`li`);
    card.className = `equipment-card status-${item.status}`;
    // Displays the equipment name safely as plain text.
    const title = document.createElement(`h3`);
    title.textContent = item.name;
    // Displays the equipment category badge.
    const badge = document.createElement(`span`);
    badge.className = `badge`;
    badge.textContent = item.category;
    // Displays the current equipment availability status.
    const status = document.createElement(`p`);
    status.textContent = `Status: `;

    const statusValue = document.createElement(`strong`);
    statusValue.textContent = item.status;

    status.appendChild(statusValue);
    // Adds the equipment details to the card.
    card.appendChild(title);
    card.appendChild(badge);
    card.appendChild(status);
    // GT-101: Only available equipment can be checked out.
    if (item.status === `available`) {
      const button = document.createElement(`button`);
      button.className = `checkout-btn`;
      button.dataset.id = item.id;
      button.textContent = `Checkout`;
      // Opens the checkout modal for the selected equipment.
      button.addEventListener(`click`, () => {
        openCheckoutModal(item.id);
      });

      card.appendChild(button);
    }
    // Adds the completed equipment card to the list.
    container.appendChild(card);
  });
}

/**
 * GT-104 and GT-105:
 * Retrieves and displays active equipment loans.
 * Identifies overdue loans and highlights them visually.
 * Provides a button to mark equipment as returned.
 */
async function renderActiveLoans() {
  const container = document.getElementById(`active-loans-list`);
  // Retrieves loan and equipment information through the data service.
  const loans = await dataService.getLoans();
  const equipment = await dataService.getEquipment();
  // Clears the previous loan cards before rendering updated information.
  container.replaceChildren();
  // Gets today's date in YYYY-MM-DD format for overdue comparisons.
  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, `0`),
    String(now.getDate()).padStart(2, `0`),
  ].join(`-`);

  // Displays only loans that are currently active.
  const activeLoans = loans.filter((loan) => loan.status === `active`);

  // Identifies active loans with a due date earlier than today's date.
  const overdueLoans = activeLoans.filter((loan) => loan.dueDate < today);

  // Creates a summary showing the total number of overdue loans.
  const overdueSummary = document.createElement(`span`);
  overdueSummary.className = `overdue-summary`;
  overdueSummary.textContent = `${overdueLoans.length} Overdue Loans`;

  container.appendChild(overdueSummary);

  // Displays a message when there are no active loans.
  if (activeLoans.length === 0) {
    const message = document.createElement("p");
    message.textContent = "No active Loans.";
    container.appendChild(message);
    return;
  }
  // Creates a card for each active loan.
  activeLoans.forEach((loan) => {
    // Finds the equipment name associated with the current loan.
    const item = equipment.find((e) => e.id === loan.equipmentId);

    const loanCard = document.createElement(`div`);

    // Applies overdue styling when the loan has passed its due date.
    loanCard.className =
      loan.dueDate < today ? `loan-card overdue` : `loan-card`;

    loanCard.dataset.loanId = loan.id;

    // Displays the equipment name or a fallback message if it is unavailable.
    const title = document.createElement(`h4`);
    title.textContent = item ? item.name : `Unknown Equipment`;

    // Displays the borrower's name and email address safely.
    const borrower = document.createElement(`p`);
    borrower.textContent = `Borrower: `;

    const borrowerDetails = document.createElement(`strong`);
    borrowerDetails.textContent = `${loan.borrowerName} (${loan.borrowerEmail})`;
    // Displays the expected return date.
    const dueDate = document.createElement(`p`);
    dueDate.textContent = `Due Date: ${loan.dueDate}`;

    borrower.appendChild(borrowerDetails);

    // Adds the loan information to the loan card.
    loanCard.appendChild(title);
    loanCard.appendChild(borrower);
    loanCard.appendChild(dueDate);

    // GT-104: Creates a button to mark the equipment as returned.
    const returnButton = document.createElement(`button`);
    returnButton.textContent = `Mark Returned`;
    returnButton.className = `return-btn`;

    // Updates the loan and equipment status when the button is clicked.
    returnButton.addEventListener(`click`, async () => {
      await dataService.returnLoan(loan.id);
      // Refreshes both lists to show the updated equipment and loan information.
      await renderEquipmentList();
      await renderActiveLoans();
    });

    loanCard.appendChild(returnButton);

    // Adds the completed loan card to the Active Loans section.
    container.appendChild(loanCard);
  });
}
/**
 * GT-101:
 * Opens the checkout modal for the selected equipment.
 *
 * @param {string} equipmentId - ID of the equipment being checked out.
 */

function openCheckoutModal(equipmentId) {
  // Stores the selected equipment ID in the hidden form field.
  document.getElementById(`equipment-id`).value = equipmentId;

  // Makes the checkout modal visible.
  document.getElementById(`checkout-modal`).classList.remove(`hidden`);

  // Moves keyboard focus to the borrower name input.
  document.getElementById("borrower-name").focus();
}

/**
 * GT-101:
 * Handles checkout form submission and validates the entered information.
 * Saves the loan through dataService.js and refreshes the application lists.
 *
 * @param {Event} event - Form submission event.
 */
async function handleCheckoutSubmit(event) {
  // Prevents the browser from submitting the form and reloading the page.
  event.preventDefault();

  // Retrieves the values entered in the checkout form.
  const equipmentId = document.getElementById(`equipment-id`).value;
  const borrowerName = document.getElementById("borrower-name").value.trim();
  const borrowerEmail = document.getElementById("borrower-email").value.trim();
  const dueDate = document.getElementById(`return-date`).value;

  // Checks that all required checkout fields have been completed.
  if (!borrowerName || !borrowerEmail || !dueDate) {
    alert("Please complete all checkout fields.");
    return;
  }
  // Validates that the borrower email address has a basic valid format.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(borrowerEmail)) {
    alert("Please enter a valid email address.");
    return;
  }

  // Gets today's date in YYYY-MM-DD format.
  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  // Prevents the user from selecting a return date in the past.
  if (dueDate < today) {
    alert("Return date cannot be in the past.");
    return;
  }

  // Finds the submit button so it can be disabled during processing.
  const submitButton =
    event.submitter || event.currentTarget.querySelector(`[type="submit"]`);

  if (submitButton) {
    submitButton.disabled = true;
  }

  try {
    // Saves the new equipment loan through the data service.
    await dataService.saveLoan({
      equipmentId,
      borrowerName,
      borrowerEmail,
      dueDate,
    });
    alert("Equipment successfully checked out!");

    // Resets the form and closes the checkout modal.
    document.getElementById(`checkout-form`).reset();
    closeCheckoutModal();

    // Refreshes the equipment and active loans after checkout.
    await renderEquipmentList();
    await renderActiveLoans();
  } catch (error) {
    // Displays an error if the checkout operation fails.
    alert(error.message || "Unable to checkout equipment.");
  } finally {
    // Re-enables the submit button after the operation has finished.
    if (submitButton) {
      submitButton.disabled = false;
    }
  }
}

/**
 * Closes the checkout modal by adding the hidden CSS class.
 */
function closeCheckoutModal() {
  document.getElementById(`checkout-modal`).classList.add(`hidden`);
}
