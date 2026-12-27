const CATEGORIES = [
    'Facilities', 'Academic', 'Administrative', 'Student Life',
    'Cafeteria & Dining', 'Campus Safety', 'Technical Support', 'Guidance & Personal'
];
const URGENCIES = ['Normal', 'High', 'Critical'];

function checkText(value, field, max, errors) {
    const text = typeof value === 'string' ? value.trim() : '';
    if (typeof value !== 'string') errors.push(`${field} is required.`);
    else if (text.length < 1 || text.length > max) {
        errors.push(`${field} must be between 1 and ${max} characters.`);
    }
    return text;
}

function validateFeedback(body = {}) {
    const errors = [];
    const subject = checkText(body.subject, 'Subject', 100, errors);
    const message = checkText(body.message, 'Message', 800, errors);
    const category = checkText(body.category, 'Category', 40, errors);
    const urgency = body.urgency ? checkText(body.urgency, 'Urgency', 20, errors) : 'Normal';

    if (category && !CATEGORIES.includes(category)) {
        errors.push('Please select a valid feedback category.');
    }

    if (urgency && !URGENCIES.includes(urgency)) {
        errors.push('Please select a valid urgency level.');
    }

    return {
        valid: errors.length === 0,
        errors,
        value: { subject, message, category, urgency, anonymous: body.anonymous === true }
    };
}

module.exports = { CATEGORIES, validateFeedback };
