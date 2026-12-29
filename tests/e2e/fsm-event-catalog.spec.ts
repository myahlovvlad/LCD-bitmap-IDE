import { test, expect } from '@playwright/test';
import { AppShellPage } from './pages/AppShellPage';
import { FsmWorkspacePage } from './pages/FsmWorkspacePage';

test('event catalogue creates, searches, renames and deletes an unused event', async ({ page }) => {
  const app = new AppShellPage(page);
  const fsm = new FsmWorkspacePage(page);
  await app.openDemo();
  await app.openFsmWorkspace();
  const catalog = page.getByTestId('fsm-event-catalog');
  await catalog.locator('summary').click();
  const newName = catalog.getByTestId('event-catalog-new-name');
  await expect(newName).toBeDisabled();
  await fsm.enableEditing();
  await newName.fill('Lab event fixture');
  await catalog.getByTestId('event-catalog-create').click();
  const name = catalog.getByTestId('event-catalog-name');
  await expect(name).toHaveValue('Lab event fixture');
  await name.fill('Renamed lab fixture');
  await name.blur();
  await expect(name).toHaveValue('Renamed lab fixture');
  await catalog.getByTestId('event-catalog-search').fill('Renamed lab fixture');
  await expect(catalog.getByTestId('event-catalog-selection').locator('option')).toHaveCount(2);
  page.once('dialog', dialog => dialog.accept());
  await catalog.getByTestId('event-catalog-delete').click();
  await expect(catalog.getByTestId('event-catalog-selection').locator('option')).toHaveCount(1);
});
