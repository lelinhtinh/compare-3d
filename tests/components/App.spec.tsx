/* eslint-disable @typescript-eslint/no-explicit-any */
import { description } from '@/../package.json';
import App from '@/App';
import { page } from '@vitest/browser/context';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';

vi.mock('nuqs', () => {
  return {
    parseAsArrayOf: () => ({
      withDefault: (defaultValue: any) => ({
        withOptions: () => defaultValue,
      }),
    }),
    createParser: (obj: any) => obj,
    parseAsBase64: (schema: any) => schema,
    useQueryState: (_key: string, parser: any) => {
      const [state, setState] = useState(parser);
      return [state, setState];
    },
  };
});

describe('App', () => {
  it('opens and closes the product editor on a narrow screen', async () => {
    const { innerWidth, innerHeight } = window;
    await page.viewport(320, 720);
    try {
      const { getByRole } = render(<App />);
      const trigger = getByRole('button', { name: 'Manage products' });
      await trigger.click();

      const drawer = page.getByRole('dialog', { name: 'Manage products' });
      await expect.element(drawer).toBeVisible();
      await expect.element(drawer.getByRole('combobox', { name: 'Unit' })).toBeVisible();
      await drawer.getByRole('button', { name: 'Back to preview' }).click();
      await expect.element(drawer).not.toBeInTheDocument();
    } finally {
      await page.viewport(innerWidth, innerHeight);
    }
  });

  it('renders header with title and subtitle', async () => {
    const { getByText } = render(<App />);
    await expect.element(getByText('Compare 3D')).toBeInTheDocument();
    await expect.element(getByText(description)).toBeInTheDocument();
  });

  it('renders Preview component with a canvas', async () => {
    const { container } = render(<App />);
    await expect.poll(() => container.querySelector('canvas')).not.toBeNull();
  });

  it('should CRUD the product successfully', async () => {
    const { getByText, getByPlaceholder, getByLabelText } = render(<App />);

    // Create
    await getByPlaceholder('Enter a unique name').fill('Test Product');
    await getByLabelText('Width').fill('100');
    await getByLabelText('Height').fill('50');
    await getByLabelText('Length').fill('200');
    await getByText('Add product', { exact: true }).click();

    await expect
      .element(getByPlaceholder('Enter a unique name'))
      .toHaveValue('');
    await expect.element(getByText('Test Product', { exact: true })).toBeInTheDocument();
    await expect.element(getByText('100x50x200 mm')).toBeInTheDocument();
    await expect.element(getByLabelText('Edit product: Test Product')).toBeInTheDocument();
    await expect.element(getByLabelText('Remove product: Test Product')).toBeInTheDocument();

    // Edit
    await getByLabelText('Edit product: Test Product').click();
    await expect
      .element(getByPlaceholder('Enter a unique name'))
      .toHaveValue('Test Product');
    await getByPlaceholder('Enter a unique name').fill('Modified Product');
    await getByLabelText('Sort dimensions').click();
    await getByText('Save changes').click();

    await expect.element(getByText('Modified Product', { exact: true })).toBeInTheDocument();
    await expect.element(getByText('50x200x100 mm')).toBeInTheDocument();

    // Remove
    await getByLabelText('Remove product: Modified Product').click();
    await expect.element(getByText('Modified Product', { exact: true })).not.toBeInTheDocument();
  });
});
