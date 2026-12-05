import { Product, UnitEnum } from '@/common/types';
import { Setting } from '@/components/Setting';
import { userEvent } from '@vitest/browser/context';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';

const productA = {
  idx: 'legacy-product-id',
  name: 'Product A',
  width: 10,
  height: 20,
  length: 30,
  unit: UnitEnum.mm,
  sortable: false,
  color: '#ff0000',
};
const productB = {
  idx: 'Product B',
  name: 'Product B',
  width: 40,
  height: 50,
  length: 60,
  unit: UnitEnum.mm,
  sortable: false,
  color: '#00ff00',
};
const sampleProducts: Product[] = [productA, productB];
const mockSetProducts = vi.fn();

describe('Setting', () => {
  beforeEach(() => {
    mockSetProducts.mockClear();
  });

  it('renders Setting with products', async () => {
    const { getByText } = render(
      <Setting products={sampleProducts} setProducts={mockSetProducts} />
    );
    await expect.element(getByText(productA.name)).toBeInTheDocument();
    await expect.element(getByText(productB.name)).toBeInTheDocument();
  });

  it('removes a product when handleRemove is called', async () => {
    const { getByRole } = render(
      <Setting products={sampleProducts} setProducts={mockSetProducts} />
    );
    await getByRole('button', { name: 'Remove product: Product A' }).click();
    expect(mockSetProducts).toHaveBeenCalledWith([productB]);
  });

  it('edits a product whose stored ID differs from its name', async () => {
    const { getByRole, getByPlaceholder } = render(
      <Setting products={sampleProducts} setProducts={mockSetProducts} />
    );
    await getByRole('button', { name: 'Edit product: Product A' }).click();
    await expect
      .element(getByPlaceholder('Enter a unique name'))
      .toHaveValue(productA.name);

    await getByRole('button', { name: 'Save changes' }).click();
    const update = mockSetProducts.mock.lastCall?.[0];
    expect(update(sampleProducts)).toEqual([
      { ...productA, idx: productA.name },
      productB,
    ]);
  });

  it('clears all products only after confirmation', async () => {
    const { getByRole } = render(
      <Setting products={sampleProducts} setProducts={mockSetProducts} />
    );
    const clearAll = getByRole('button', { name: 'Clear all' });
    const confirmation = getByRole('group', { name: 'Confirm clear all' });

    await clearAll.click();
    await expect.element(confirmation).toBeVisible();
    await getByRole('button', { name: 'Keep products' }).click();
    await expect.element(confirmation).not.toBeInTheDocument();
    await expect.element(clearAll).toHaveFocus();
    expect(mockSetProducts).not.toHaveBeenCalled();

    await clearAll.click();
    await getByRole('button', { name: 'Remove all' }).click();
    expect(mockSetProducts).toHaveBeenCalledWith([]);
  });

  it('reorders products with the keyboard drag handle', async () => {
    const { getByRole, getByText } = render(
      <Setting products={sampleProducts} setProducts={mockSetProducts} />
    );
    const handle = getByRole('button', { name: 'Reorder product: Product A' });
    (handle.element() as HTMLButtonElement).focus();
    await userEvent.keyboard(' ');
    await expect.element(handle).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard('{ArrowDown}');
    await expect
      .element(getByText('Draggable item Product A was moved over droppable area Product B.'))
      .toBeInTheDocument();
    await userEvent.keyboard(' ');
    expect(mockSetProducts).toHaveBeenCalledWith([productB, productA]);
  });
});
