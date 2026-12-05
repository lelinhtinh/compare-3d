import { Product, SettingProps } from '@/common/types';
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Layers3, Plus, SquarePen } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { ProductForm } from './ProductForm';
import SortableItem from './SortableItem';
import { Button } from './ui/button';

export function Setting({ products, setProducts }: SettingProps) {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const formSection = useRef<HTMLElement>(null);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const clearTrigger = useRef<HTMLButtonElement>(null);
  const formHeadingId = useId();
  const listHeadingId = useId();
  const clearConfirmationId = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function finishEditing() {
    setEditingProduct(null);
  }

  function handleRemove(name: string) {
    setProducts(products.filter((product) => product.name !== name));
    if (editingProduct?.name === name) finishEditing();
    if (products.length === 1) {
      setConfirmClear(false);
      listHeading.current?.focus();
    }
  }

  function handleEdit(name: string) {
    const product = products.find((item) => item.name === name);
    if (product) {
      setEditingProduct({ ...product, idx: product.idx ?? name });
      formSection.current?.scrollIntoView({ block: 'start', inline: 'nearest' });
    }
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const oldIndex = products.findIndex((product) => product.name === active.id);
    const newIndex = products.findIndex((product) => product.name === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    setProducts(arrayMove(products, oldIndex, newIndex));
  }

  function handleClear() {
    setProducts([]);
    finishEditing();
    setConfirmClear(false);
    listHeading.current?.focus();
  }

  return (
    <div className="space-y-6 p-3 sm:p-5">
      <section
        aria-labelledby={formHeadingId}
        className="scroll-mt-3 rounded-2xl border bg-card p-3.5 text-card-foreground shadow-xs sm:p-4"
        ref={formSection}
      >
        <div className="mb-4 flex items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            {editingProduct ? (
              <SquarePen size={16} aria-hidden="true" />
            ) : (
              <Plus size={18} aria-hidden="true" />
            )}
          </span>
          <h2 id={formHeadingId} className="text-base font-semibold tracking-tight">
            {editingProduct ? 'Edit product' : 'Add a product'}
          </h2>
        </div>
        <ProductForm
          products={products}
          setProducts={setProducts}
          editingProduct={editingProduct}
          onEditingDone={finishEditing}
        />
      </section>

      <section aria-labelledby={listHeadingId}>
        <div className="mb-2.5 flex min-h-8 items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2
              ref={listHeading}
              tabIndex={-1}
              id={listHeadingId}
              className="text-base font-semibold tracking-tight"
            >
              Products
            </h2>
            <span className="min-w-6 rounded-full bg-muted px-1.5 py-0.5 text-center text-xs font-semibold tabular-nums text-muted-foreground">
              {products.length}
            </span>
          </div>
          {products.length > 0 && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="text-muted-foreground hover:text-destructive"
              ref={clearTrigger}
              aria-expanded={confirmClear}
              aria-controls={confirmClear ? clearConfirmationId : undefined}
              onClick={() => setConfirmClear((open) => !open)}
            >
              Clear all
            </Button>
          )}
        </div>

        {products.length === 0 ? (
          <div className="flex items-center gap-3 rounded-xl border border-dashed bg-card/60 p-3.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
              <Layers3 size={17} aria-hidden="true" />
            </span>
            <p className="text-sm font-medium">No products yet</p>
          </div>
        ) : (
          <>
            {confirmClear && (
              <div
                id={clearConfirmationId}
                role="group"
                aria-label="Confirm clear all"
                className="mb-2.5 space-y-2 rounded-xl border border-destructive/35 bg-card p-3"
              >
                <p className="text-sm">
                  Remove all products from this comparison?
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setConfirmClear(false);
                      clearTrigger.current?.focus();
                    }}
                  >
                    Keep products
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={handleClear}
                  >
                    Remove all
                  </Button>
                </div>
              </div>
            )}
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={products.map((product) => product.name)}
                strategy={verticalListSortingStrategy}
              >
                <ul role="list" className="space-y-2">
                  {products.map((product) => (
                    <SortableItem
                      key={product.name}
                      product={product}
                      onRemove={handleRemove}
                      onEdit={handleEdit}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          </>
        )}
      </section>
    </div>
  );
}
