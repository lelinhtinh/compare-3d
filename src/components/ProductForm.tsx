import { productFormSchema } from '@/common/schemas';
import { Product, ProductFormProps, UnitEnum } from '@/common/types';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { extractDimensionsFromClipboard } from '@/helpers/extractDimensionsFromClipboard';
import { generateColor } from '@/helpers/generateColor';
import { getExistingNames } from '@/helpers/getExistingNames';
import { sortDimensions } from '@/helpers/sortDimensions';
import { validateDimensions } from '@/helpers/validateDimensions';
import { validateName } from '@/helpers/validateName';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Plus } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Switch } from './ui/switch';

const newProduct: Product = {
  idx: '',
  name: '',
  width: null,
  height: null,
  length: null,
  unit: UnitEnum.mm,
  sortable: false,
};

function generateProductColor(products: Product[]) {
  return generateColor(products.flatMap(({ color }) => (color ? [color] : [])));
}

export function ProductForm({
  products,
  setProducts,
  editingProduct,
  onEditingDone,
}: ProductFormProps) {
  const hintId = useId();
  const [draftColor, setDraftColor] = useState(() => generateProductColor(products));
  const [status, setStatus] = useState('');
  const form = useForm<Product>({
    resolver: zodResolver(productFormSchema),
    defaultValues: newProduct,
  });

  useEffect(() => {
    form.reset(editingProduct ?? { ...newProduct, sortable: form.getValues('sortable') });
    if (editingProduct) {
      const frame = requestAnimationFrame(() => form.setFocus('name'));
      return () => cancelAnimationFrame(frame);
    }
  }, [form, editingProduct]);

  function resetDraft() {
    form.reset({ ...newProduct, sortable: form.getValues('sortable') });
  }

  function onSubmit(values: Product) {
    if (!validateDimensions(form, values)) return;
    if (!validateName(form, values, getExistingNames(products, values.idx))) return;

    if (values.sortable) sortDimensions(values);
    const product = { ...values, idx: values.name, color: values.color || draftColor };

    if (values.idx) {
      setProducts((previous) =>
        previous.map((item) => ((item.idx ?? item.name) === values.idx ? product : item))
      );
      setStatus(`Saved changes to ${product.name}.`);
      onEditingDone?.();
    } else {
      setProducts((previous) => [...previous, product]);
      setDraftColor(generateProductColor([...products, product]));
      setStatus(`Added ${product.name}.`);
    }

    resetDraft();
    if (window.matchMedia('(pointer: fine)').matches) {
      requestAnimationFrame(() => form.setFocus('name'));
    }
  }

  function renderDimensionField(
    name: 'width' | 'height' | 'length',
    label: string
  ) {
    return (
      <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
          <FormItem className="min-w-0">
            <FormLabel>{label}</FormLabel>
            <FormControl>
              <Input
                className="h-10 px-2 font-mono tabular-nums"
                type="number"
                inputMode="decimal"
                step="any"
                {...field}
                value={field.value ?? ''}
                onChange={(event) => {
                  const value = event.currentTarget.valueAsNumber;
                  field.onChange(Number.isNaN(value) ? null : value);
                }}
                onPaste={(event) => {
                  const text = event.clipboardData.getData('text/plain').toLowerCase().trim();
                  if (extractDimensionsFromClipboard(form, text)) {
                    event.preventDefault();
                  }
                }}
              />
            </FormControl>
            <FormMessage className="text-xs" />
          </FormItem>
        )}
      />
    );
  }

  return (
    <Form {...form}>
      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Product name</FormLabel>
                <FormControl>
                  <Input className="h-10" placeholder="Enter a unique name" {...field} />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="color"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Color</FormLabel>
                <FormControl>
                  <Input
                    type="color"
                    className="h-10 w-12 cursor-pointer p-1.5"
                    {...field}
                    value={field.value || draftColor}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <fieldset className="min-w-0" aria-describedby={hintId}>
          <legend className="sr-only">Dimensions</legend>
          <div className="grid grid-cols-3 gap-2">
            {renderDimensionField('width', 'Width')}
            {renderDimensionField('height', 'Height')}
            {renderDimensionField('length', 'Length')}
          </div>
          <p id={hintId} className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Paste 10 × 20 × 30 mm into any dimension field.
          </p>
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <FormField
            control={form.control}
            name="unit"
            render={({ field }) => (
              <FormItem className="flex items-center gap-2">
                <FormLabel>Unit</FormLabel>
                <FormControl>
                  <select
                    className="h-9 min-w-16 rounded-md border border-input bg-card px-2 text-base shadow-xs focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none md:text-sm"
                    {...field}
                  >
                    {Object.values(UnitEnum).map((unit) => (
                      <option key={unit} value={unit}>{unit}</option>
                    ))}
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="sortable"
            render={({ field }) => (
              <FormItem className="flex items-center gap-2">
                <FormLabel>Sort dimensions</FormLabel>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <div className="flex gap-2">
          <Button type="submit" className="h-10 flex-1">
            {editingProduct ? <Check /> : <Plus />}
            {editingProduct ? 'Save changes' : 'Add product'}
          </Button>
          {editingProduct && onEditingDone && (
            <Button
              className="h-10"
              type="button"
              variant="outline"
              onClick={() => {
                resetDraft();
                onEditingDone();
              }}
            >
              Cancel
            </Button>
          )}
        </div>
      </form>
      <p role="status" className="sr-only">{status}</p>
    </Form>
  );
}
