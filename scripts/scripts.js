const searchInput = document.getElementById('card-search');

if (searchInput) {
    const cards = [];
    const tabs = document.querySelectorAll('.collection-tabs button');
    const tableBody = document.getElementById('card-list');
    const searchStatus = document.getElementById('search-status');
    const pageStatus = document.getElementById('page-status');
    const pageNumber = document.getElementById('page-number');
    const pagination = document.getElementById('pagination');
    const previousButton = document.getElementById('previous-page');
    const nextButton = document.getElementById('next-page');
    const sortButton = document.getElementById('sort-button');
    const cardsPerPage = 25;

    let selectedRarity = 'All';
    let sortMode = 'Alphabetical';
    let currentPage = 1;

    function loadCards() {
        for (const rarity of ['Common', 'Uncommon', 'Rare', 'Mythic']) {
            for (const line of collectionEntries[rarity]) {
                // A line looks like: "2 Lightning Bolt (M11) 146"
                const words = line.split(' ');
                const setPosition = words.findIndex(function (word) {
                    return word.startsWith('(') && word.endsWith(')');
                });

                if (setPosition < 2 || !words[setPosition + 1]) continue;

                cards.push({
                    rarity: rarity,
                    quantity: words[0],
                    name: words.slice(1, setPosition).join(' '),
                    set: words[setPosition].slice(1, -1),
                    number: words[setPosition + 1]
                });
            }
        }

        showCards();
    }

    function getMatchingCards() {
        const search = searchInput.value.toLowerCase().trim();
        const results = [];

        for (const card of cards) {
            const cardText = (card.name + ' ' + card.set + ' ' + card.number).toLowerCase();
            const matchesRarity = selectedRarity === 'All' || card.rarity === selectedRarity;

            if (matchesRarity && cardText.includes(search)) {
                results.push(card);
            }
        }

        results.sort(function (first, second) {
            if (sortMode === 'Set') {
                const setOrder = first.set.localeCompare(second.set);
                if (setOrder !== 0) return setOrder;

                const numberOrder = first.number.localeCompare(second.number, undefined, { numeric: true });
                if (numberOrder !== 0) return numberOrder;
            }

            return first.name.localeCompare(second.name) || first.set.localeCompare(second.set);
        });

        return results;
    }

    function addTextCell(row, text) {
        const cell = document.createElement('td');
        cell.textContent = text;
        row.appendChild(cell);
    }

    function addCardRow(card) {
        const row = document.createElement('tr');
        const nameCell = document.createElement('td');
        const link = document.createElement('a');

        link.textContent = card.name;
        link.href = 'https://scryfall.com/card/' + card.set.toLowerCase() + '/' + card.number;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';

        nameCell.appendChild(link);
        row.appendChild(nameCell);
        addTextCell(row, card.set);
        addTextCell(row, card.number);
        addTextCell(row, card.quantity);
        tableBody.appendChild(row);
    }

    function showCards() {
        const results = getMatchingCards();
        const totalPages = Math.max(1, Math.ceil(results.length / cardsPerPage));
        currentPage = Math.min(currentPage, totalPages);

        tableBody.innerHTML = '';
        const firstCard = (currentPage - 1) * cardsPerPage;
        const lastCard = Math.min(currentPage * cardsPerPage, results.length);
        for (let i = firstCard; i < lastCard; i++) {
            addCardRow(results[i]);
        }

        searchStatus.textContent = results.length + ' Cards.';
        pageStatus.textContent = 'Page ' + currentPage + ' of ' + totalPages;
        pageNumber.value = currentPage;
        pageNumber.max = totalPages;
        pagination.hidden = totalPages === 1;
        previousButton.disabled = currentPage === 1;
        nextButton.disabled = currentPage === totalPages;
    }

    for (const tab of tabs) {
        tab.addEventListener('click', function () {
            selectedRarity = tab.dataset.rarity;
            currentPage = 1;

            for (const otherTab of tabs) {
                otherTab.setAttribute('aria-selected', otherTab === tab);
                otherTab.tabIndex = otherTab === tab ? 0 : -1;
            }

            document.getElementById('card-list-panel').setAttribute('aria-labelledby', tab.id);
            showCards();
        });
    }

    for (let i = 0; i < tabs.length; i++) {
        tabs[i].addEventListener('keydown', function (event) {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

            event.preventDefault();
            const nextTab = (i + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
            tabs[nextTab].click();
            tabs[nextTab].focus();
        });
    }

    searchInput.addEventListener('input', function () {
        currentPage = 1;
        showCards();
    });

    sortButton.addEventListener('click', function () {
        sortMode = sortMode === 'Alphabetical' ? 'Set' : 'Alphabetical';
        sortButton.textContent = 'Sort: ' + sortMode;
        currentPage = 1;
        showCards();
    });

    previousButton.addEventListener('click', function () {
        currentPage--;
        showCards();
    });

    nextButton.addEventListener('click', function () {
        currentPage++;
        showCards();
    });

    document.getElementById('page-jump').addEventListener('submit', function (event) {
        event.preventDefault();
        currentPage = Number(pageNumber.value);
        showCards();
    });

    loadCards();
}

// The trade form opens the visitors email with their info filled in
const tradeForm = document.getElementById('trade-form');

if (tradeForm) {
    tradeForm.addEventListener('submit', function (event) {
        event.preventDefault();

        const data = new FormData(tradeForm);
        const subject = 'MTG card trade offer: ' + data.get('card');
        const body = 'Email: ' + data.get('email') +
            '\nCard wanted: ' + data.get('card') +
            '\n\nDetails:\n' + data.get('details');

        window.location.href = 'mailto:placeholder@example.com?subject=' +
            encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
}
