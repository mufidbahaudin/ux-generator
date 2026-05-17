
/**
 * Simple Accessibility Checker for generated HTML
 * @param {string} htmlCode - The HTML string to analyze
 * @returns {object} - { score: number, issues: Array<{type: 'error'|'warning', message: string}> }
 */
export const checkAccessibility = (htmlCode) => {
    const issues = [];
    let score = 100;

    if (!htmlCode) return { score: 0, issues: [] };


    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlCode, 'text/html');

    // 1. Check Image Alt Text
    const images = doc.querySelectorAll('img');
    images.forEach((img, index) => {
        if (!img.getAttribute('alt')) {
            issues.push({
                type: 'error',
                message: `Image ${index + 1} is missing an 'alt' description.`,
                selector: 'img',
                index: index
            });
            score -= 10;
        }
    });

    // 2. Check Buttons for accesible names
    const buttons = doc.querySelectorAll('button');
    buttons.forEach((btn, index) => {
        const textProxy = btn.textContent.trim();
        const ariaLabel = btn.getAttribute('aria-label');
        const ariaLabelledBy = btn.getAttribute('aria-labelledby');

        if (!textProxy && !ariaLabel && !ariaLabelledBy) {
             issues.push({
                type: 'error',
                message: `Button ${index + 1} is empty and missing 'aria-label'.`,
                selector: 'button',
                index: index
            });
            score -= 15;
        }
    });

    // 3. Check Links
    const links = doc.querySelectorAll('a');
    links.forEach((link, index) => {
        const textProxy = link.textContent.trim();
        const ariaLabel = link.getAttribute('aria-label');
        
        if (!textProxy && !ariaLabel) {
             issues.push({
                type: 'warning',
                message: `Link ${index + 1} has no text content or 'aria-label'.`,
                selector: 'a',
                index: index
            });
            score -= 5;
        }
        
        if (textProxy.toLowerCase() === 'click here' || textProxy.toLowerCase() === 'more') {
             issues.push({
                type: 'warning',
                message: `Link "${textProxy}" text is too generic. Use descriptive text.`,
                selector: 'a',
                index: index
            });
            score -= 5;
        }
    });

    // 4. Check Inputs for labels
    const inputSelector = 'input, select, textarea';
    const inputs = doc.querySelectorAll(inputSelector);
    inputs.forEach((input, index) => {
        const id = input.getAttribute('id');
        const ariaLabel = input.getAttribute('aria-label');
        const hasLabel = id && doc.querySelector(`label[for="${id}"]`);

        if (!ariaLabel && !hasLabel) {
             issues.push({
                type: 'error',
                message: `Input/Form element ${index + 1} is missing a label or 'aria-label'.`,
                selector: inputSelector,
                index: index
            });
            score -= 10;
        }
    });

    // 5. Check Iframes
    const frames = doc.querySelectorAll('iframe');
    frames.forEach((frame, index) => {
        if (!frame.getAttribute('title')) {
            issues.push({
                type: 'error',
                message: `Iframe ${index + 1} is missing a 'title' attribute.`,
                selector: 'iframe',
                index: index
            });
            score -= 10;
        }
    });

    return {
        score: Math.max(0, score),
        issues
    };
};
