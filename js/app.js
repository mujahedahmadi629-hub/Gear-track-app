/**
 * Application entry point for rendering equipment and loan data.
 * @module app
 */

import { dataService } from "./dataService.js";

window.addEventListener("DOMContentLoaded", start);

/**
 * Delays execution of a function until the user stops triggering it.
 * @param {function} callback
 * @param {number} Delay
 * @returns {function}
 */
function debounce(callback, delay) {
  let timeoutId;

  return (...args) => {
    clearTimeout(timeoutId);

    timeoutId = setTimeout(() => {
      callback(...args);
    }, delay);
  };
}
/**
 * Render the equipment and loans.
 */

function start() {
  renderEquipmentList();
  renderActiveLoans();

  const categoryFilter = document.getElementById(`category-filter`);
  categoryFilter.addEventListener(`change`, renderEquipmentList);

  const searchInput = document.getElementById(`equipment-search`);
  const debounceSearch = debounce(renderEquipmentList, 300);

  searchInput.addEventListener(`input`, debounceSearch);

  const checkoutForm = document.getElementById(`checkout-form`);
  checkoutForm.addEventListener(`submit`, handleCheckoutSubmit);

  const closeButton = document.getElementById(`close-checkout`);
  closeButton.addEventListener(`click`, closeCheckoutModal);
}

/**
 * Render the equipment list into the page.
 *Retrieves equipment through dataservice.
 *Filter equipment by category,name and ID.
 *Displays a message when no equipment matches.
 */
async function renderEquipmentList() {
  const container = document.getElementById("equipment-list");
  const items = await dataService.getEquipment();
  const categoryFilter = document.getElementById(`category-filter`);

  if (categoryFilter.options.length === 1) {
    const categories = [...new Set(items.map((item) => item.category))];
    categoryFilter.replaceChildren();

    const allOption = document.createElement(`option`);
    allOption.value = `all`;
    allOption.textContent = `All`;
    categoryFilter.appendChild(allOption);

    categories.forEach((category) => {
      const option = document.createElement(`option`);
      option.value = category;
      option.textContent = category;
      categoryFilter.appendChild(option);
    });
  }

  const selectedCategory = categoryFilter.value;
  const searchInput = document.getElementById(`equipment-search`);
  const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : ``;

  const filterItems = items.filter((item) => {
    const matchesCategory =
      selectedCategory === `all` || item.category === selectedCategory;

    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm) ||
      String(item.id).toLowerCase().includes(searchTerm);

    return matchesCategory && matchesSearch;
  });

  container.replaceChildren();
  if (filterItems.length === 0) {
    const message = document.createElement(`p`);
    message.textContent = searchTerm
      ? "No equipment matching your search"
      : "No equipment found.";
    container.appendChild(message);
    return;
  }

  filterItems.forEach((item) => {
    const card = document.createElement(`li`);
    card.className = `equipment-card status-${item.status}`;

    const title = document.createElement(`h3`);
    title.textContent = item.name;

    const badge = document.createElement(`span`);
    badge.className = `badge`;
    badge.textContent = item.category;

    const status = document.createElement(`p`);
    status.textContent = `Status: `;

    const statusValue = document.createElement(`strong`);
    statusValue.textContent = item.status;

    status.appendChild(statusValue);

    card.appendChild(title);
    card.appendChild(badge);
    card.appendChild(status);

    if (item.status === `available`) {
      const button = document.createElement(`button`);
      button.className = `checkout-btn`;
      button.dataset.id = item.id;
      button.textContent = `Checkout`;

      button.addEventListener(`click`, () => {
        openCheckoutModal(item.id);
      });

      card.appendChild(button);
    }

    container.appendChild(card);
  });
}

/**
 * Render the list of active loans into the page.
 * It also looks up the equipment name for each loan.
 */
async function renderActiveLoans() {
  const container = document.getElementById(`active-loans-list`);
  const loans = await dataService.getLoans();
  const equipment = await dataService.getEquipment();

  container.replaceChildren();

  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, `0`),
    String(now.getDate()).padStart(2, `0`),
  ].join(`-`);

  const activeLoans = loans.filter((loan) => loan.status === `active`);

  const overdueLoans = activeLoans.filter((loan) => loan.dueDate < today);

  const overdueSummary = document.createElement(`span`);
  overdueSummary.className = `overdue-summary`;
  overdueSummary.textContent = `${overdueLoans.length} Overdue Loans`;

  container.appendChild(overdueSummary);

  if (activeLoans.length === 0) {
    const message = document.createElement("p");
    message.textContent = "No active Loans.";
    container.appendChild(message);
    return;
  }

  activeLoans.forEach((loan) => {
    const item = equipment.find((e) => e.id === loan.equipmentId);

    const loanCard = document.createElement(`div`);

    loanCard.className =
      loan.dueDate < today ? `loan-card overdue` : `loan-card`;

    loanCard.dataset.loanId = loan.id;

    const title = document.createElement(`h4`);
    title.textContent = item ? item.name : `Unknown Equipment`;

    const borrower = document.createElement(`p`);
    borrower.textContent = `Borrower: `;

    const borrowerDetails = document.createElement(`strong`);
    borrowerDetails.textContent = `${loan.borrowerName} (${loan.borrowerEmail})`;

    const dueDate = document.createElement(`p`);
    dueDate.textContent = `Due Date: ${loan.dueDate}`;

    borrower.appendChild(borrowerDetails);

    loanCard.appendChild(title);
    loanCard.appendChild(borrower);
    loanCard.appendChild(dueDate);

    const returnButton = document.createElement(`button`);
    returnButton.textContent = `Mark Returned`;
    returnButton.className = `return-btn`;

    returnButton.addEventListener(`click`, async () => {
      await dataService.returnLoan(loan.id);

      await renderEquipmentList();
      await renderActiveLoans();
    });

    loanCard.appendChild(returnButton);

    container.appendChild(loanCard);
  });
}

function openCheckoutModal(equipmentId) {
  document.getElementById(`equipment-id`).value = equipmentId;

  document.getElementById(`checkout-modal`).classList.remove(`hidden`);

  document.getElementById("borrower-name").focus();
}

async function handleCheckoutSubmit(event) {
  event.preventDefault();

  const equipmentId = document.getElementById(`equipment-id`).value;
  const borrowerName = document.getElementById("borrower-name").value.trim();
  const borrowerEmail = document.getElementById("borrower-email").value.trim();
  const dueDate = document.getElementById(`return-date`).value;

  if (!borrowerName || !borrowerEmail || !dueDate) {
    alert("Please complete all checkout fields.");
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(borrowerEmail)) {
    alert("Please enter a valid email address.");
    return;
  }

  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  if (dueDate < today) {
    alert("Return date cannot be in the past.");
    return;
  }
  const submitButton =
    event.submitter || event.currentTarget.querySelector(`[type="submit"]`);

  if (submitButton) {
    submitButton.disabled = true;
  }

  try {
    await dataService.saveLoan({
      equipmentId,
      borrowerName,
      borrowerEmail,
      dueDate,
    });
    alert("Equipment successfully checked out!");

    document.getElementById(`checkout-form`).reset();
    closeCheckoutModal();

    // Refresh the equipment and active loans
    await renderEquipmentList();
    await renderActiveLoans();
  } catch (error) {
    alert(error.message || "Unable to checkout equipment.");
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
    }
  }
}

function closeCheckoutModal() {
  document.getElementById(`checkout-modal`).classList.add(`hidden`);
}
