const { validateFeedback } = require('../lib/validation');

const good = { subject: 'Broken fan', message: 'Room fan is not working', category: 'Facilities' };

describe('validateFeedback', () => {
    it('accepts a valid report', () => {
        expect(validateFeedback(good).errors).toEqual([]);
    });

    it.each([
        [0, false], [1, true], [800, true], [801, false]
    ])('message of %i characters -> valid: %s', (length, expected) => {
        expect(validateFeedback({ ...good, message: 'x'.repeat(length) }).valid).toBe(expected);
    });

    it.each([
        [100, true], [101, false]
    ])('subject of %i characters -> valid: %s', (length, expected) => {
        expect(validateFeedback({ ...good, subject: 'x'.repeat(length) }).valid).toBe(expected);
    });

    it('rejects a subject of only spaces', () => {
        expect(validateFeedback({ ...good, subject: '   ' }).valid).toBe(false);
    });

    it('rejects an unknown category', () => {
        expect(validateFeedback({ ...good, category: 'Parking' }).errors)
            .toContain('Please select a valid feedback category.');
    });

    it('rejects an urgency that is not a preset', () => {
        expect(validateFeedback({ ...good, urgency: '<h1 onclick=alert()>' }).errors)
            .toContain('Please select a valid urgency level.');
    });

    it.each(['Normal', 'High', 'Critical'])('accepts urgency %s', (urgency) => {
        expect(validateFeedback({ ...good, urgency }).valid).toBe(true);
    });

    it('trims surrounding spaces', () => {
        expect(validateFeedback({ ...good, subject: '  Broken fan  ' }).value.subject).toBe('Broken fan');
    });

    it("accepts ñ and apostrophes", () => {
        expect(validateFeedback({ ...good, subject: "Peñafrancia O'Brien" }).valid).toBe(true);
    });

    it('handles a missing body without throwing', () => {
        expect(validateFeedback().valid).toBe(false);
    });
});
