document.addEventListener('DOMContentLoaded', () => {
    const calculatorForm = document.getElementById('calculator-form');
    const resetBtn = document.getElementById('reset-btn');
    const disclaimerModal = document.getElementById('disclaimer-modal');
    const disclaimerCloseBtn = document.getElementById('disclaimer-close-btn');
    const resultContainer = document.getElementById('result-container');
    const totalScoreElement = document.getElementById('total-score');
    const scoreBreakdownElement = document.getElementById('score-breakdown');
    const classElement = document.getElementById('child-pugh-class');
    const survival1yrElement = document.getElementById('survival-1yr');
    const survival2yrElement = document.getElementById('survival-2yr');
    const formErrorBanner = document.getElementById('form-error-banner');

    const bilirubinInput = document.getElementById('bilirubin');
    const albuminInput = document.getElementById('albumin');
    const inrInput = document.getElementById('inr');
    const ascitesSelect = document.getElementById('ascites');
    const encephalopathySelect = document.getElementById('encephalopathy');

    const fieldIds = ['bilirubin', 'albumin', 'inr', 'ascites', 'encephalopathy'];

    const fieldElements = {
        bilirubin: bilirubinInput,
        albumin: albuminInput,
        inr: inrInput,
        ascites: ascitesSelect,
        encephalopathy: encephalopathySelect
    };

    const messages = {
        selectBilirubin: '\u0e01\u0e23\u0e38\u0e13\u0e32\u0e40\u0e25\u0e37\u0e2d\u0e01 Total Bilirubin',
        selectAlbumin: '\u0e01\u0e23\u0e38\u0e13\u0e32\u0e40\u0e25\u0e37\u0e2d\u0e01 Albumin',
        selectInr: '\u0e01\u0e23\u0e38\u0e13\u0e32\u0e40\u0e25\u0e37\u0e2d\u0e01 INR',
        selectAscites: '\u0e01\u0e23\u0e38\u0e13\u0e32\u0e40\u0e25\u0e37\u0e2d\u0e01 Ascites',
        selectEncephalopathy: '\u0e01\u0e23\u0e38\u0e13\u0e32\u0e40\u0e25\u0e37\u0e2d\u0e01 Hepatic Encephalopathy'
    };

    const toneClasses = ['score-tone-1', 'score-tone-2', 'score-tone-3'];

    function clearFieldError(fieldId) {
        fieldElements[fieldId].classList.remove('input-error');
        fieldElements[fieldId].removeAttribute('aria-invalid');
        document.getElementById(`error-${fieldId}`).textContent = '';
    }

    function updateFieldTone(fieldId) {
        const field = fieldElements[fieldId];
        const score = getParameterScore(fieldId);

        field.classList.remove(...toneClasses);

        if (score !== null) {
            field.classList.add(`score-tone-${score}`);
        }
    }

    function clearErrors() {
        formErrorBanner.hidden = true;
        fieldIds.forEach(clearFieldError);
    }

    function setFieldError(fieldId, message) {
        fieldElements[fieldId].classList.add('input-error');
        fieldElements[fieldId].setAttribute('aria-invalid', 'true');
        document.getElementById(`error-${fieldId}`).textContent = message;
    }

    function resetResultDisplay() {
        totalScoreElement.textContent = '-';
        scoreBreakdownElement.textContent = '-';
        classElement.className = 'class-value';
        classElement.textContent = '-';
        survival1yrElement.textContent = '-';
        survival2yrElement.textContent = '-';
    }

    function hideResult() {
        resultContainer.classList.remove('is-visible');
        resultContainer.classList.add('is-hidden');
        resultContainer.setAttribute('aria-hidden', 'true');
        resetResultDisplay();
    }

    function showResult() {
        resultContainer.classList.remove('is-hidden');
        resultContainer.classList.add('is-visible');
        resultContainer.setAttribute('aria-hidden', 'false');
    }

    function getSelectValue(select) {
        return parseInt(select.value, 10);
    }

    function getSelectScore(value) {
        return [1, 2, 3].includes(value) ? value : null;
    }

    function getParameterScore(fieldId) {
        if (fieldId === 'bilirubin') {
            return getSelectScore(getSelectValue(bilirubinInput));
        }

        if (fieldId === 'albumin') {
            return getSelectScore(getSelectValue(albuminInput));
        }

        if (fieldId === 'inr') {
            return getSelectScore(getSelectValue(inrInput));
        }

        if (fieldId === 'ascites') {
            return getSelectScore(getSelectValue(ascitesSelect));
        }

        if (fieldId === 'encephalopathy') {
            return getSelectScore(getSelectValue(encephalopathySelect));
        }

        return null;
    }

    function getFieldErrorMessage(fieldId) {
        if (fieldId === 'bilirubin' && getParameterScore(fieldId) === null) {
            return messages.selectBilirubin;
        }

        if (fieldId === 'albumin' && getParameterScore(fieldId) === null) {
            return messages.selectAlbumin;
        }

        if (fieldId === 'inr' && getParameterScore(fieldId) === null) {
            return messages.selectInr;
        }

        if (fieldId === 'ascites' && getParameterScore(fieldId) === null) {
            return messages.selectAscites;
        }

        if (fieldId === 'encephalopathy' && getParameterScore(fieldId) === null) {
            return messages.selectEncephalopathy;
        }

        return '';
    }

    function validateField(fieldId, options = {}) {
        const { showError = false } = options;
        const message = getFieldErrorMessage(fieldId);

        if (!message) {
            clearFieldError(fieldId);
            return true;
        }

        if (showError) {
            setFieldError(fieldId, message);
        }

        return false;
    }

    function validateForm(options = {}) {
        const { showErrors = false } = options;
        let isValid = true;

        if (showErrors) {
            formErrorBanner.hidden = true;
        }

        fieldIds.forEach((fieldId) => {
            const fieldIsValid = validateField(fieldId, { showError: showErrors });
            if (!fieldIsValid) {
                isValid = false;
            }
        });

        if (showErrors && !isValid) {
            formErrorBanner.hidden = false;
        }

        return isValid;
    }

    function getTotalScore() {
        const scores = fieldIds.map(getParameterScore);

        if (scores.some((score) => score === null)) {
            return null;
        }

        return scores.reduce((sum, score) => sum + score, 0);
    }

    function getScoreBreakdownText() {
        const pBili = getParameterScore('bilirubin');
        const pAlb = getParameterScore('albumin');
        const pInr = getParameterScore('inr');
        const pAsc = getParameterScore('ascites');
        const pEnc = getParameterScore('encephalopathy');

        return `Bili ${pBili} | Alb ${pAlb} | INR ${pInr} | Asc ${pAsc} | HE ${pEnc}`;
    }

    function calculateScore() {
        const isValid = validateForm({ showErrors: true });

        if (!isValid) {
            hideResult();
            return;
        }

        const totalScore = getTotalScore();

        if (totalScore === null) {
            hideResult();
            return;
        }

        displayResult(totalScore);
    }

    function displayResult(score) {
        showResult();
        totalScoreElement.textContent = score;
        scoreBreakdownElement.textContent = getScoreBreakdownText();

        let cpClass = '';
        let survival1yr = '-';
        let survival2yr = '-';

        classElement.className = 'class-value';

        if (score >= 5 && score <= 6) {
            cpClass = 'A';
            classElement.classList.add('class-a');
            survival1yr = '100%';
            survival2yr = '85%';
        } else if (score >= 7 && score <= 9) {
            cpClass = 'B';
            classElement.classList.add('class-b');
            survival1yr = '80%';
            survival2yr = '60%';
        } else if (score >= 10 && score <= 15) {
            cpClass = 'C';
            classElement.classList.add('class-c');
            survival1yr = '45%';
            survival2yr = '35%';
        }

        classElement.textContent = cpClass;
        survival1yrElement.textContent = survival1yr;
        survival2yrElement.textContent = survival2yr;

        if (window.innerWidth <= 480) {
            setTimeout(() => {
                resultContainer.scrollIntoView({ behavior: 'smooth', block: 'end' });
            }, 100);
        }
    }

    function resetForm() {
        clearErrors();

        bilirubinInput.value = '';
        albuminInput.value = '';
        inrInput.value = '';
        ascitesSelect.value = '';
        encephalopathySelect.value = '';

        hideResult();

        fieldIds.forEach(updateFieldTone);

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function initializeUi() {
        hideResult();
        fieldIds.forEach((fieldId) => {
            clearFieldError(fieldId);
            updateFieldTone(fieldId);
        });
        formErrorBanner.hidden = true;
    }

    function handleFieldInput(fieldId) {
        updateFieldTone(fieldId);
        validateField(fieldId);
        hideResult();
    }

    function handleFieldBlur(fieldId) {
        validateField(fieldId, { showError: true });
    }

    function closeDisclaimer() {
        disclaimerModal.classList.add('is-hidden');
    }

    initializeUi();

    window.addEventListener('pageshow', () => {
        hideResult();
    });

    calculatorForm.addEventListener('submit', (event) => {
        event.preventDefault();
        calculateScore();
    });

    resetBtn.addEventListener('click', resetForm);

    bilirubinInput.addEventListener('change', () => handleFieldInput('bilirubin'));
    bilirubinInput.addEventListener('input', () => handleFieldInput('bilirubin'));
    albuminInput.addEventListener('change', () => handleFieldInput('albumin'));
    albuminInput.addEventListener('input', () => handleFieldInput('albumin'));
    inrInput.addEventListener('change', () => handleFieldInput('inr'));
    inrInput.addEventListener('input', () => handleFieldInput('inr'));
    ascitesSelect.addEventListener('change', () => handleFieldInput('ascites'));
    ascitesSelect.addEventListener('input', () => handleFieldInput('ascites'));
    encephalopathySelect.addEventListener('change', () => handleFieldInput('encephalopathy'));
    encephalopathySelect.addEventListener('input', () => handleFieldInput('encephalopathy'));

    bilirubinInput.addEventListener('blur', () => handleFieldBlur('bilirubin'));
    albuminInput.addEventListener('blur', () => handleFieldBlur('albumin'));
    inrInput.addEventListener('blur', () => handleFieldBlur('inr'));
    ascitesSelect.addEventListener('blur', () => handleFieldBlur('ascites'));
    encephalopathySelect.addEventListener('blur', () => handleFieldBlur('encephalopathy'));

    disclaimerCloseBtn.addEventListener('click', closeDisclaimer);
});
