import { checkAccessibility } from '../a11yChecker';

describe('checkAccessibility Validator (Automated Unit Testing Laporan Bab 4)', () => {

  // Test Scenario 6: Missing alt on img
  test('Skenario 6: <img> tanpa atribut alt terdeteksi', () => {
    const html = '<img src="profile.jpg">';
    const result = checkAccessibility(html);
    expect(result.issues.some(issue => issue.message.includes("missing an 'alt' description"))).toBe(true);
  });

  // Test Scenario 7: Button empty text
  test('Skenario 7: <button></button> tanpa teks dapat dideteksi', () => {
    const html = '<button></button>';
    const result = checkAccessibility(html);
    expect(result.issues.some(issue => issue.message.includes("is empty and missing 'aria-label'"))).toBe(true);
  });

  // Test Scenario 8: Form input without matching label (id vs for)
  test('Skenario 8: Input tanpa label for=... yang sesuai terdeteksi (Mismatch ID)', () => {
    // Label for is "username" but input id is "email" -> mismatch!
    const html = '<label for="username">User</label><input id="email">';
    const result = checkAccessibility(html);
    expect(result.issues.some(issue => issue.message.includes("missing a label or 'aria-label'"))).toBe(true);
  });

  // Test Scenario 11: Edge case, valid button passes
  test('Skenario 11 (Edge Case): Button ber-aria-label harus lolos uji aksesibilitas tanpa isu khusus terkait tombol', () => {
    const html = '<button aria-label="Tutup"></button>';
    const result = checkAccessibility(html);
    // Score checks functionality - result.issues should not have related button errors
    expect(result.issues.some(issue => issue.message.includes("is empty and missing 'aria-label'"))).toBe(false);
  });

  test('Skenario 12: Link tanpa teks atau aria-label terdeteksi (Warning)', () => {
    const html = '<a></a>';
    const result = checkAccessibility(html);
    expect(result.issues.some(issue => issue.message.includes("has no text content or 'aria-label'"))).toBe(true);
  });

  test('Skenario 13: Link dengan teks generik "click here" terdeteksi (Warning)', () => {
    const html = '<a href="#">Click here</a>';
    const result = checkAccessibility(html);
    expect(result.issues.some(issue => issue.message.includes("text is too generic. Use descriptive text"))).toBe(true);
  });

  test('Skenario 14: Iframe tanpa atribut title terdeteksi', () => {
    const html = '<iframe src="https://example.com"></iframe>';
    const result = checkAccessibility(html);
    expect(result.issues.some(issue => issue.message.includes("is missing a 'title' attribute"))).toBe(true);
  });

  test('Skenario 15: Kode HTML valid mendapatkan skor 100', () => {
    const html = `
      <img src="test.jpg" alt="Test Image">
      <button>Submit</button>
      <a href="/home">Go to Home</a>
      <label for="username">User</label><input id="username">
      <iframe src="test" title="Test Frame"></iframe>
    `;
    const result = checkAccessibility(html);
    expect(result.score).toBe(100);
    expect(result.issues.length).toBe(0);
  });
});
