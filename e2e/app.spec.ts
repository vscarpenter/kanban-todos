import { test, expect, column } from './fixtures'

test.describe('Kanban App', () => {
  test('loads homepage and shows kanban board', async ({ page }) => {
    // Check that the app loads with basic structure
    await expect(page.getByRole('heading', { name: 'Work Tasks' })).toBeVisible()

    // Check for basic kanban structure
    await expect(column(page, 'To Do')).toBeVisible()
    await expect(column(page, 'In Progress')).toBeVisible()
    await expect(column(page, 'Done')).toBeVisible()
  })
})