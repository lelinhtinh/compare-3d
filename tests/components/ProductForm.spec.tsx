import { Product, UnitEnum } from '@/common/types';
import { ProductForm } from '@/components/ProductForm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';

const mockSetProducts = vi.fn();

describe('ProductForm', () => {
  beforeEach(() => {
    mockSetProducts.mockClear();
  });

  it('should render the form fields correctly', async () => {
    const { getByPlaceholder, getByLabelText, getByRole } = render(
      <ProductForm
        products={[]}
        setProducts={mockSetProducts}
        editingProduct={null}
      />
    );

    await expect
      .element(getByPlaceholder('Enter a unique name'))
      .toBeInTheDocument();
    await expect.element(getByLabelText('Width')).toBeInTheDocument();
    await expect.element(getByLabelText('Height')).toBeInTheDocument();
    await expect.element(getByLabelText('Length')).toBeInTheDocument();
    await expect.element(getByRole('button', { name: 'Add product' })).toBeInTheDocument();
  });

  it('should call setProducts with a new product on form submission', async () => {
    const { getByPlaceholder, getByLabelText, getByRole } = render(
      <ProductForm
        products={[]}
        setProducts={mockSetProducts}
        editingProduct={null}
      />
    );

    await getByPlaceholder('Enter a unique name').fill('Test Product');
    await getByLabelText('Width').fill('100');
    await getByLabelText('Height').fill('50');
    await getByLabelText('Length').fill('200');
    await getByRole('button', { name: 'Add product' }).click();

    expect(mockSetProducts).toHaveBeenCalledWith(expect.any(Function));
  });

  it('should reset the form after submission', async () => {
    const { getByPlaceholder, getByLabelText, getByRole } = render(
      <ProductForm
        products={[]}
        setProducts={mockSetProducts}
        editingProduct={null}
      />
    );

    await getByPlaceholder('Enter a unique name').fill('Test Product');
    await getByLabelText('Width').fill('100');
    await getByLabelText('Height').fill('50');
    await getByLabelText('Length').fill('200');
    await getByRole('button', { name: 'Add product' }).click();

    await expect
      .element(getByPlaceholder('Enter a unique name'))
      .toHaveValue('');
  });

  it('should populate fields when editing a product', async () => {
    const editingProduct: Product = {
      idx: 'Test Product',
      name: 'Test Product',
      width: 100,
      height: 50,
      length: 200,
      unit: UnitEnum.mm,
      sortable: false,
      color: '#000000',
    };

    const { getByPlaceholder } = render(
      <ProductForm
        products={[editingProduct]}
        setProducts={mockSetProducts}
        editingProduct={editingProduct}
      />
    );

    await expect
      .element(getByPlaceholder('Enter a unique name'))
      .toHaveValue(editingProduct.name);
  });

  it('should validate dimensions before submission', async () => {
    const { getByText, getByRole, getByLabelText } = render(
      <ProductForm
        products={[]}
        setProducts={mockSetProducts}
        editingProduct={null}
      />
    );

    await getByRole('button', { name: 'Add product' }).click();

    expect(mockSetProducts).not.toHaveBeenCalled();
    await expect.element(getByText('Name is required')).toBeInTheDocument();

    await getByLabelText('Product name').fill('Test Product');
    await getByRole('button', { name: 'Add product' }).click();
    await expect.element(getByText('Width is required')).toBeInTheDocument();
  });
});
