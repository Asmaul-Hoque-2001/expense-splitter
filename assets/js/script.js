document.addEventListener('DOMContentLoaded', function () {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');

    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', function () {
            sidebar.classList.toggle('show');
        });
    }

    const flashAlerts = document.querySelectorAll('.alert');
    flashAlerts.forEach(function (alertEl) {
        setTimeout(function () {
            if (alertEl && alertEl.parentNode) {
                alertEl.remove();
            }
        }, 5000);
    });

    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirm_password');
    if (passwordInput && confirmPasswordInput) {
        const validatePasswords = function () {
            if (confirmPasswordInput.value.length > 0 && passwordInput.value !== confirmPasswordInput.value) {
                confirmPasswordInput.setCustomValidity('Passwords do not match.');
            } else {
                confirmPasswordInput.setCustomValidity('');
            }
        };
        passwordInput.addEventListener('input', validatePasswords);
        confirmPasswordInput.addEventListener('input', validatePasswords);
    }

    const equalSplitSelect = document.getElementById('splitType');
    const expenseAmountInput = document.getElementById('amount');
    const participantCheckboxes = document.querySelectorAll('.participant-checkbox');
    const equalSplitSummary = document.getElementById('equalSplitSummary');
    const individualTotal = document.getElementById('individualTotal');
    const remainingAmount = document.getElementById('remainingAmount');
    const expenseAmountDisplay = document.getElementById('expenseAmountDisplay');

    function getSelectedParticipantsCount() {
        return document.querySelectorAll('.participant-checkbox:checked').length;
    }

    function formatMoney(value) {
        return '₹' + Number(value || 0).toFixed(2);
    }

    function updateEqualSplit() {
        if (!equalSplitSummary || !expenseAmountInput) return;
        const selectedCount = getSelectedParticipantsCount();
        const amount = parseFloat(expenseAmountInput.value) || 0;
        const perPerson = selectedCount > 0 ? amount / selectedCount : 0;
        equalSplitSummary.innerHTML = '<strong>Selected Members:</strong> ' + selectedCount + '<br>' +
            '<strong>Expense Amount:</strong> ' + formatMoney(amount) + '<br>' +
            '<strong>Each person:</strong> ' + formatMoney(perPerson);
    }

    function updateIndividualSplit() {
        const rows = document.querySelectorAll('.individual-row');
        const totalExpense = parseFloat(expenseAmountInput ? expenseAmountInput.value : 0) || 0;
        let enteredTotal = 0;

        rows.forEach(function (row) {
            const checkbox = row.querySelector('.participant-checkbox');
            const amountInput = row.querySelector('.participant-share');
            if (checkbox && checkbox.checked && amountInput) {
                const value = parseFloat(amountInput.value) || 0;
                enteredTotal += value;
            }
        });

        if (expenseAmountDisplay) expenseAmountDisplay.textContent = formatMoney(totalExpense);
        if (individualTotal) individualTotal.textContent = formatMoney(enteredTotal);
        if (remainingAmount) remainingAmount.textContent = formatMoney(totalExpense - enteredTotal);

        rows.forEach(function (row) {
            const checkbox = row.querySelector('.participant-checkbox');
            const amountInput = row.querySelector('.participant-share');
            if (checkbox && amountInput) {
                amountInput.disabled = !checkbox.checked;
            }
        });
    }

    if (expenseAmountInput) {
        expenseAmountInput.addEventListener('input', function () {
            updateEqualSplit();
            updateIndividualSplit();
        });
    }

    if (participantCheckboxes.length) {
        participantCheckboxes.forEach(function (checkbox) {
            checkbox.addEventListener('change', function () {
                updateEqualSplit();
                updateIndividualSplit();
            });
        });
    }

    if (equalSplitSelect) {
        equalSplitSelect.addEventListener('change', function () {
            const mode = equalSplitSelect.value;
            document.querySelectorAll('.equal-split-box').forEach(function (el) {
                el.style.display = mode === 'equal' ? 'block' : 'none';
            });
            document.querySelectorAll('.individual-split-box').forEach(function (el) {
                el.style.display = mode === 'individual' ? 'block' : 'none';
            });
            updateEqualSplit();
            updateIndividualSplit();
        });
    }

    const participantShareInputs = document.querySelectorAll('.participant-share');
    participantShareInputs.forEach(function (input) {
        input.addEventListener('input', updateIndividualSplit);
    });

    const deleteForms = document.querySelectorAll('[data-confirm-delete]');
    deleteForms.forEach(function (form) {
        form.addEventListener('submit', function (event) {
            const msg = form.getAttribute('data-confirm-delete') || 'Are you sure you want to delete this item?';
            if (!window.confirm(msg)) {
                event.preventDefault();
            }
        });
    });

    const forms = document.querySelectorAll('form');
    forms.forEach(function (form) {
        form.addEventListener('submit', function (event) {
            const splitType = document.getElementById('splitType');
            if (splitType && splitType.value === 'individual') {
                const total = parseFloat((document.getElementById('amount') || {}).value || 0);
                let entered = 0;
                document.querySelectorAll('.individual-row').forEach(function (row) {
                    const checkbox = row.querySelector('.participant-checkbox');
                    const input = row.querySelector('.participant-share');
                    if (checkbox && checkbox.checked && input) {
                        entered += parseFloat(input.value || 0);
                    }
                });
                if (Math.abs(total - entered) > 0.01) {
                    alert('Individual split total must equal the expense amount.');
                    event.preventDefault();
                }
            }
        });
    });

    updateEqualSplit();
    updateIndividualSplit();
});
