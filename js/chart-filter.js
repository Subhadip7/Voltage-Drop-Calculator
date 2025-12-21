/**
 * chart-filter.js
 * Filters the Wire Size Reference Table
 */

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('wireSearch');
    const tabs = document.querySelectorAll('.filter-tab');
    const tableRows = document.querySelectorAll('.modern-table tbody tr');

    // Filter Logic
    function filterTable() {
        const query = searchInput.value.toLowerCase().trim();
        const activeTab = document.querySelector('.filter-tab.active').dataset.filter; // 'all', 'common', 'heavy'

        // Define groups
        const commonSizes = ['14 awg', '12 awg', '10 awg'];

        tableRows.forEach(row => {
            const wireName = row.cells[0].textContent.toLowerCase();
            const rowText = row.textContent.toLowerCase();

            // 1. Tab Check
            let tabMatch = true;
            if (activeTab === 'common') {
                tabMatch = commonSizes.includes(wireName);
            } else if (activeTab === 'heavy') {
                // Assuming heavy is anything NOT common and NOT small (18-16)
                tabMatch = !commonSizes.includes(wireName) && !['16 awg', '18 awg'].includes(wireName);
            }

            // 2. Search Check
            const searchMatch = rowText.includes(query);

            // Toggle Visibility
            if (tabMatch && searchMatch) {
                row.style.display = "";
            } else {
                row.style.display = "none";
            }
        });
    }

    // Event Listeners
    if (searchInput) {
        searchInput.addEventListener('keyup', filterTable);
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            // Remove active class from all
            tabs.forEach(t => t.classList.remove('active'));
            // Add to clicked
            e.target.classList.add('active');
            filterTable();
        });
    });
});