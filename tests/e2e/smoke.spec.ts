import { expect, test } from '@playwright/test';

test('beranda menampilkan 71 kartu game dan navigasi', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Potongan kecil');
  await expect(page.locator('.game-card')).toHaveCount(71);
  if (testInfo.project.name === 'mobile') {
    await expect(page.locator('.bottom-nav')).toBeVisible();
  } else {
    await expect(page.getByRole('navigation', { name: 'Navigasi utama' })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('filter kategori menyaring kartu', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Ruang', exact: true }).click();
  await expect(page.locator('.game-card')).toHaveCount(11);
});

test('halaman game stub bisa dibuka dari kartu', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Main Kata,/ }).click();
  await expect(page).toHaveURL(/\/g\/kata-lima-huruf$/);
  await expect(page.getByRole('heading', { level: 2 })).toContainText('Kata');
});

test('halaman 404 tampil untuk slug asing', async ({ page }) => {
  await page.goto('/g/tidak-ada-game-ini');
  await expect(page.getByText('Potongan ini hilang dari meja.')).toBeVisible();
});

test('tema bisa diganti lewat tombol header', async ({ page }) => {
  await page.goto('/');
  const before = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.getByRole('button', { name: /Tema:/ }).click();
  const after = await page.evaluate(() => document.documentElement.dataset.theme);
  expect(after).not.toBe(before);
});
