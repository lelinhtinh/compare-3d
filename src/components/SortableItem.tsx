import { SortableItemProps } from '@/common/types';
import { cn } from '@/lib/utils';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, SquarePen, Trash2 } from 'lucide-react';
import { Button } from './ui/button';

function SortableItem({ product, onEdit, onRemove }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: product.name });

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn(
        'relative flex items-center gap-1.5 rounded-xl border bg-card p-1.5 text-card-foreground shadow-xs',
        isDragging && 'z-10 border-ring shadow-md'
      )}
    >
      <Button
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        type="button"
        size="icon"
        variant="ghost"
        aria-label={`Reorder product: ${product.name}`}
        title="Reorder product"
        data-vaul-no-drag
        className="size-10 touch-none cursor-grab text-muted-foreground active:cursor-grabbing sm:size-9"
      >
        <GripVertical aria-hidden="true" />
      </Button>

      <div className="flex min-w-0 flex-1 items-start gap-2">
        <span
          aria-hidden="true"
          className="mt-1 size-3 shrink-0 rounded-full border"
          style={{ backgroundColor: product.color }}
        />
        <div className="min-w-0">
          <strong className="block text-sm font-semibold [overflow-wrap:anywhere]">
            {product.name}
          </strong>
          <span className="block text-xs tabular-nums text-muted-foreground [overflow-wrap:anywhere]">
            {product.width}x{product.height}x{product.length} {product.unit}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onEdit(product.name)}
          className="size-10 cursor-pointer text-muted-foreground sm:size-9"
          aria-label={`Edit product: ${product.name}`}
          title="Edit product"
        >
          <SquarePen aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onRemove(product.name)}
          className="size-10 cursor-pointer text-muted-foreground hover:text-destructive sm:size-9"
          aria-label={`Remove product: ${product.name}`}
          title="Remove product"
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
    </li>
  );
}

export default SortableItem;
