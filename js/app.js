
/**
 * Application entry point for rendering equipment and loan data.
 * @module app
 */

import { dataService } from './dataService.js';

window.addEventListener("DOMContentLoaded", start);

/**
 * Render the equipment and loans.
 */

function start() {
    renderEquipmentList();
    renderActiveLoans();
    
    const categoryFilter = document.getElementById(`category-filter`);
    categoryFilter.addEventListener(`change`, renderEquipmentList);

    const checkoutForm = document.getElementById(`checkout-form`);
    checkoutForm.addEventListener(`submit`, handleCheckoutSubmit);

    const closeButton = document.getElementById(`close-checkout`);
    closeButton.addEventListener(`click`, closeCheckoutModal);
}

/**
 * Render the equipment list into the page.
 * This loads all equipment items from localStorage via dataService,
 * then creates HTML cards for each item.
 */
async function renderEquipmentList() {
    const container = document.getElementById('equipment-list');
    const items = await dataService.getEquipment();
    const categoryFilter = document.getElementById(`category-filter`);

    if (categoryFilter.options.length === 1) {
        const categories = [...new Set(items.map(item => item.category))];

        categoryFilter.innerHTML = `
        <option value="all">All</option>
        ${categories.map(category => `
            <option value="${category}">${category}</option>


        `).join(``)}`;
    }

    const selectedCategory = categoryFilter.value;
    
    const filterItems = selectedCategory === `all` 
        ? items 
        : items.filter(item => item.category === selectedCategory);
    container.innerHTML = filterItems.map(item => `

    <li class="equipment-card status-${item.status}">
        <h3>${item.name}</h3>
        <span class="badge">${item.category}</span>
        <p>Status: <strong>${item.status}</strong></p>
        ${item.status === `available` 
            ? `<button class="checkout-btn" data-id="${item.id}">
                Checkout
            </button>` 
            :``

        }
    </li>`).join('');

    const buttons = container.querySelectorAll(`.checkout-btn`);

    buttons.forEach(button => {
        button.addEventListener(`click`, () => {
            openCheckoutModal(button.dataset.id);
        });
    });
}

/**
 * Render the list of active loans into the page.
 * It also looks up the equipment name for each loan.
 */
async function renderActiveLoans() {
    const container = document.getElementById('active-loans-list');
    const loans = await dataService.getLoans();
    const equipment = await dataService.getEquipment();

    if (loans.length === 0) {
        container.innerHTML = '<p>No active loans.</p>';
        return;
    }

    container.innerHTML = loans.map(loan => {
        const item = equipment.find(e => e.id === loan.equipmentId);
        return `
    <div class="loan-card" data-loan-id="${loan.id}">
        <h4>${item ? item.name : 'Unknown Equipment'}</h4>
        <p><strong>Borrower:</strong> ${loan.borrowerName} (${loan.borrowerEmail})</p>
        <p><strong>Due Date:</strong> ${loan.dueDate}</p>
    </div>
    `;
    }).join('');
}
function openCheckoutModal(equipmentId) {
    document.getElementById(`equipment-id`).value = equipmentId;

    document.getElementById(`checkout-modal`).classList.remove(`hidden`);}

async function  handleCheckoutSubmit(event) {
    event.preventDefault();

    const equipmentId = document.getElementById(`equipment-id`).value;
    const borrowerName = document.getElementById('borrower-name').value;
    const borrowerEmail = document.getElementById('borrower-email').value;
    const dueDate = document.getElementById(`return-date`).value;

    await dataService.saveLoan({
        equipmentId,
        borrowerName,
        borrowerEmail,
        dueDate
    });

    document.getElementById(`checkout-form`).reset();
    closeCheckoutModal();

    // Refresh the equipment and active loans
    renderEquipmentList();
    renderActiveLoans();

}
function closeCheckoutModal(){
    document.getElementById(`checkout-modal`).classList.add(`hidden`);
}
    


