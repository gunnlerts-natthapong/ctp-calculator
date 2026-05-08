document.addEventListener('DOMContentLoaded', () => {
    const calculateBtn = document.getElementById('calculate-btn');
    const resetBtn = document.getElementById('reset-btn');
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

    const parameterScoreElements = {
        bilirubin: document.getElementById('score-bilirubin'),
        albumin: document.getElementById('score-albumin'),
        inr: document.getElementById('score-inr'),
        ascites: document.getElementById('score-ascites'),
        encephalopathy: document.getElementById('score-encephalopathy')
    };

    const fieldElements = {
        bilirubin: bilirubinInput,
        albumin: albuminInput,
        inr: inrInput,
        ascites: ascitesSelect,
        encephalopathy: encephalopathySelect
    };

    const messages = {
        requiredPrefix: '\u0e01\u0e23\u0e38\u0e13\u0e32\u0e01\u0e23\u0e2d\u0e01\u0e04\u0e48\u0e32 ',
        rangeSeparator: ' \u0e15\u0e49\u0e2d\u0e07\u0e2d\u0e22\u0e39\u0e48\u0e23\u0e30\u0e2b\u0e27\u0e48\u0e32\u0e07 ',
        selectAscites: '\u0e01\u0e23\u0e38\u0e13\u0e32\u0e40\u0e25\u0e37\u0e2d\u0e01 Ascites',
        selectEncephalopathy: '\u0e01\u0e23\u0e38\u0e13\u0e32\u0e40\u0e25\u0e37\u0e2d\u0e01 Hepatic Encephalopathy'
    };

    function clearFieldError(fieldId) {
        fieldElements[fieldId].classList.remove('input-error');
        document.getElementById(`error-${fieldId}`).textContent = '';
    }

    function clearErrors() {
        formErrorBanner.hidden = true;
        fieldIds.forEach(clearFieldError);
    }

    function setFieldError(fieldId, message) {
        fieldElements[fieldId].classList.add('input-error');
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

    function getNumericValue(input) {
        return parseFloat(input.value);
    }

    function getSelectValue(select) {
        return parseInt(select.value, 10);
    }

    function isOutOfRange(value, min, max) {
        return !Number.isFinite(value) || value < min || value > max;
    }

    function getBilirubinScore(value) {
        if (isOutOfRange(value, 0, 80)) return null;
        if (value < 2) return 1;
        if (value <= 3) return 2;
        return 3;
    }

    function getAlbuminScore(value) {
        if (isOutOfRange(value, 0, 6)) return null;
        if (value > 3.5) return 1;
        if (value >= 2.8) return 2;
        return 3;
    }

    function getInrScore(value) {
        if (isOutOfRange(value, 0, 10)) return null;
        if (value < 1.7) return 1;
        if (value <= 2.2) return 2;
        return 3;
    }

    function getSelectScore(value) {
        return [1, 2, 3].includes(value) ? value : null;
    }

    function getParameterScore(fieldId) {
        if (fieldId === 'bilirubin') {
            return getBilirubinScore(getNumericValue(bilirubinInput));
        }

        if (fieldId === 'albumin') {
            return getAlbuminScore(getNumericValue(albuminInput));
        }

        if (fieldId === 'inr') {
            return getInrScore(getNumericValue(inrInput));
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
        const numericRanges = {
            bilirubin: { value: getNumericValue(bilirubinInput), min: 0, max: 80, label: 'Bilirubin' },
            albumin: { value: getNumericValue(albuminInput), min: 0, max: 6, label: 'Albumin' },
            inr: { value: getNumericValue(inrInput), min: 0, max: 10, label: 'INR' }
        };

        if (fieldId in numericRanges) {
            const { value, min, max, label } = numericRanges[fieldId];

            if (Number.isNaN(value)) {
                return `${messages.requiredPrefix}${label}`;
            }

            if (value < min || value > max) {
                return `${label}${messages.rangeSeparator}${min}-${max}${label === 'INR' ? '' : fieldId === 'bilirubin' ? ' mg/dL' : ' g/dL'}`;
            }

            return '';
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

    function updateParameterScore(fieldId) {
        const score = getParameterScore(fieldId);
        parameterScoreElements[fieldId].textContent = score ?? '-';
    }

    function updateAllParameterScores() {
        fieldIds.forEach(updateParameterScore);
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

        return `Bili ${pBili} \u00b7 Alb ${pAlb} \u00b7 INR ${pInr} \u00b7 Asc ${pAsc} \u00b7 HE ${pEnc}`;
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

        updateAllParameterScores();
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

        fieldIds.forEach((fieldId) => {
            parameterScoreElements[fieldId].textContent = '-';
        });

        hideResult();

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function initializeUi() {
        hideResult();
        fieldIds.forEach((fieldId) => {
            updateParameterScore(fieldId);
            clearFieldError(fieldId);
        });
        formErrorBanner.hidden = true;
    }

    function handleFieldInput(fieldId) {
        updateParameterScore(fieldId);
        validateField(fieldId);
        hideResult();
    }

    function handleFieldBlur(fieldId) {
        validateField(fieldId, { showError: true });
    }

    initializeUi();

    window.addEventListener('pageshow', () => {
        hideResult();
    });

    calculateBtn.addEventListener('click', calculateScore);
    resetBtn.addEventListener('click', resetForm);

    bilirubinInput.addEventListener('input', () => handleFieldInput('bilirubin'));
    albuminInput.addEventListener('input', () => handleFieldInput('albumin'));
    inrInput.addEventListener('input', () => handleFieldInput('inr'));
    ascitesSelect.addEventListener('change', () => handleFieldInput('ascites'));
    encephalopathySelect.addEventListener('change', () => handleFieldInput('encephalopathy'));

    bilirubinInput.addEventListener('blur', () => handleFieldBlur('bilirubin'));
    albuminInput.addEventListener('blur', () => handleFieldBlur('albumin'));
    inrInput.addEventListener('blur', () => handleFieldBlur('inr'));
    ascitesSelect.addEventListener('blur', () => handleFieldBlur('ascites'));
    encephalopathySelect.addEventListener('blur', () => handleFieldBlur('encephalopathy'));

    const inputs = [bilirubinInput, albuminInput, inrInput];
    inputs.forEach((input) => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                calculateScore();
            }
        });
    });
});
