
/**
 * Storage keys used in localStorage for this application.
 * @readonly
 * @enum {string}
 */
const STORAGE_KEYS = {
    EQUIPMENT: 'geartrack_equipment',
    LOANS: 'geartrack_loans'
};

/**
 * @typedef {Object} Equipment
 * @property {string} id - Unique equipment identifier.
 * @property {string} name - Human-readable equipment name.
 * @property {string} category - The equipment category, such as Cameras or Laptops.
 * @property {'available'|'loaned'} status - Current availability of the equipment.
 */

/**
 * @typedef {Object} Loan
 * @property {string} id - Unique loan identifier.
 * @property {string} equipmentId - The ID of the equipment being loaned.
 * @property {string} borrowerName - Name of the person borrowing the equipment.
 * @property {string} borrowerEmail - Email address of the borrower.
 * @property {string} dueDate - Due date for returning the equipment.
 * @property {'active'|'returned'} status - Current status of the loan.
 */

/**
 * @typedef {Object} NewLoanData
 * @property {string} equipmentId - The ID of the equipment being loaned.
 * @property {string} borrowerName - Name of the person borrowing the equipment.
 * @property {string} borrowerEmail - Email address of the borrower.
 * @property {string} dueDate - Due date for returning the equipment.
 */

/**
 * The initial equipment list used when localStorage is empty.
 * @type {Equipment[]}
 */
const initialEquipment = [
    { id: 'EQ-101', name: 'Canon EOS R6', category: 'Cameras', status: 'available' },
    { id: 'EQ-102', name: 'Sony FX3', category: 'Cameras', status: 'loaned' },
    { id: 'EQ-103', name: 'Manfrotto Tripod', category: 'Accessories', status: 'available' },
    { id: 'EQ-104', name: 'MacBook Pro 16"', category: 'Laptops', status: 'available' },
    { id: 'EQ-105', name: 'Acer Nitro GTX1650', category: 'Laptops', status: 'available' },
    { id: 'EQ-106', name: 'Kodak PIXPRO AZ255', category: 'Cameras', status: 'loaned' },
    { id: 'EQ-107', name: 'Hohem iSteady M7', category: 'Accessories', status: 'loaned' }
];

/**
 * The initial loan list used when localStorage is empty.
 * @type {Loan[]}
 */
const initialLoans = [
    {
        id: 'LN-501',
        equipmentId: 'EQ-102',
        borrowerName: 'Alex Root',
        borrowerEmail: 'alexroot@college.ac.uk',
        dueDate: '2026-08-15',
        status: 'active'
    },
    {
        id: 'LN-502',
        equipmentId: 'EQ-106',
        borrowerName: 'Alex Root',
        borrowerEmail: 'alexroot@college.ac.uk',
        dueDate: '2026-11-15',
        status: 'active'
    },
    {
        id: 'LN-503',
        equipmentId: 'EQ-107',
        borrowerName: 'Alex Root',
        borrowerEmail: 'alexroot@college.ac.uk',
        dueDate: '2026-12-15',
        status: 'active'
    }
];

/**
 * Seed localStorage with default equipment and loans if none exist yet.
 * This ensures the app has initial data to display on first load.
 */
function seedInitialData() {
    if (!localStorage.getItem(STORAGE_KEYS.EQUIPMENT)) {
        localStorage.setItem(STORAGE_KEYS.EQUIPMENT, JSON.stringify(initialEquipment));
    }
    if (!localStorage.getItem(STORAGE_KEYS.LOANS)) {
        localStorage.setItem(STORAGE_KEYS.LOANS, JSON.stringify(initialLoans));
    }
}

seedInitialData();

export const dataService = {
    /**
     * Load equipment data from localStorage.
     * @returns {Promise<Equipment[]>} Array of equipment items.
     */
    async getEquipment() {
        const data = localStorage.getItem(STORAGE_KEYS.EQUIPMENT);
        return JSON.parse(data) || [];
    },

    /**
     * Load loan data from localStorage.
     * @returns {Promise<Loan[]>} Array of loan records.
     */
    async getLoans() {
        const data = localStorage.getItem(STORAGE_KEYS.LOANS);
        return JSON.parse(data) || [];
    },

    /**
     * Save a new loan record and update the equipment status.
     * @param {NewLoanData} loanData - Information about the new loan.
     * @returns {Promise<Loan>} The newly created loan record.
     */
    async saveLoan(loanData) {
        const loans = await this.getLoans();
        const newLoan = {
            id: `LN-${Date.now().toString().slice(-4)}`,
            status: 'active',
            ...loanData
        };

        
        loans.push(newLoan);
        localStorage.setItem(STORAGE_KEYS.LOANS, JSON.stringify(loans));

        const equipment = await this.getEquipment();
        const item = equipment.find(e => e.id === loanData.equipmentId);
        if (item) {
            item.status = 'loaned';
            localStorage.setItem(STORAGE_KEYS.EQUIPMENT, JSON.stringify(equipment));
        }

        return newLoan;
    },
    /**
     * The function deletes loan, updates the items status and save them to the local storage
     * @async
     * @param {string[]} loansToRemove - This contains the ids of the loan that are going to be deleted
     * 
     */
    async deleteLoan(loansToRemove) {
        let loans = await this.getLoans();
        
        const equipment = await this.getEquipment();
        /*This filter out any loan that has the id included in the loanToRemove array
        the remaining loans will be saved to the local storage*/
        const newLoans = loans.filter(loan => !loansToRemove.includes(loan.id))
        //This filter out any loan id that is not in the loanToRemove array
        const removedLoans = loans.filter(loan => loansToRemove.includes(loan.id));
        localStorage.setItem(STORAGE_KEYS.LOANS, JSON.stringify(newLoans));
        let item;
        removedLoans.forEach(loan => {
            /*For each loan removed it checks the equipmentId of the current loan and compares it 
            with id of the current item to find the correct item*/
            item = equipment.find(e => e.id === loan.equipmentId)
            item.status = 'available';
            localStorage.setItem(STORAGE_KEYS.EQUIPMENT, JSON.stringify(equipment));
        })
    },
    /**
     * This function retrieves the equipment list to calculate the stats and return them
     * @async
     * @returns {@Object} returns stats object
     */
    async getStats() {
        const items = await this.getEquipment();
        /*The stats object is initally created with the total items of any category and loaned item from any category
        the specific category stats are added dynamically*/
        const stats = {
            totalItems: items.length,
            loaned: items.filter(i => i.status == 'loaned').length
            

        }
        /* This will store the name of categories
        Set is used to prevent from adding duplicate categories names from items that share the same category*/
        let categories = new Set();
        items.forEach(item => categories.add(item.category))
        categories = Array.from(categories);
        /*This creates a new key value for each category and add it to the stats object */
        categories.forEach(category => {
            let total, loaned;
            total = items.filter(i => i.category == category).length;
            loaned = items.filter(i => i.status == "loaned" && i.category == category).length;
            stats["available" + category] = total - loaned; 
            stats["loaned" + category] = loaned; 

        })
        return stats;

    }
};