function performSearch(query) {
    query = query.toLowerCase().trim();

    const filtered = subjects.filter(subject =>
        subject.name.toLowerCase().includes(query) ||
        subject.code.toLowerCase().includes(query)
    );

    $('#subjectGrid').innerHTML = filtered.map(s => {
        const count = docsFor(s.code).length;

        return `
        <article class="card subject" data-code="${s.code}">
            <div class="subject-top">
                <span class="code mono">${s.code}</span>
                <span class="badge ${creditClass(s.credits)}">
                    ${s.credits.toFixed(1)} cr
                </span>
            </div>

            <h3>${s.name}</h3>

            <span class="type ${
                s.type === 'Lecture' ? 'lecture' : ''
            }">
                ${s.type}
            </span>

            <p>
                <strong>${count}</strong>
                uploaded document${count === 1 ? '' : 's'}
            </p>

            <button class="view">
                Open Subject
            </button>
        </article>
        `;
    }).join('');

    $$('.subject').forEach(card =>
        card.onclick = () => openSubject(card.dataset.code)
    );
}

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = $('#globalSearch');

    if (!searchInput) return;

    searchInput.addEventListener('input', e => {
        performSearch(e.target.value);
    });
});