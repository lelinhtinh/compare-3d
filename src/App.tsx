import { description, repository } from '@/../package.json';
import { productSchema } from '@/common/schemas';
import { parseProductAsTuple } from '@/helpers/parseProductAsTuple';
import gh from 'github-url-from-git';
import { Github, Layers3 } from 'lucide-react';
import { parseAsArrayOf, useQueryState } from 'nuqs';
import { useState, type ReactNode } from 'react';
import { useMediaQuery, useWindowSize } from 'usehooks-ts';
import logo from '/logo.svg?url';
import Preview from './components/Preview';
import { Setting } from './components/Setting';
import { Button } from './components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
} from './components/ui/drawer';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from './components/ui/resizable';

export default function App({ headerActions }: { headerActions?: ReactNode }) {
  const [products, setProducts] = useQueryState(
    'data',
    parseAsArrayOf(parseProductAsTuple(productSchema.parse), ';')
      .withDefault([])
      .withOptions({ history: 'push' })
  );

  const [open, setOpen] = useState(false);
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { width } = useWindowSize();
  const availableWidth = Math.max(width - 64, 704);

  const editor = <Setting products={products} setProducts={setProducts} />;
  const preview = <Preview products={products} />;

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex min-h-16 shrink-0 items-center justify-between gap-3 border-b bg-card px-4 sm:min-h-18 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <img src={logo} alt="" className="size-10 shrink-0 rounded-xl border bg-white p-1" />
          <div className="min-w-0">
            <h1 className="text-lg leading-tight font-semibold tracking-tight">Compare 3D</h1>
            <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">{description}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Button asChild variant="ghost" size="icon" className="size-10">
            <a href={gh(repository.url)} target="_blank" rel="noopener noreferrer" aria-label="View project on GitHub">
              <Github aria-hidden="true" />
            </a>
          </Button>
          {headerActions}
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col gap-3 p-3 sm:px-6 sm:py-5">
        {isDesktop ? (
          <ResizablePanelGroup direction="horizontal">
            <ResizablePanel
              defaultSize={(Math.min(390, availableWidth - 320) / availableWidth) * 100}
              minSize={(320 / availableWidth) * 100}
              maxSize={(Math.min(500, availableWidth - 320) / availableWidth) * 100}
            >
              <aside aria-label="Product editor" className="h-full min-w-0 overflow-auto rounded-2xl border bg-card">
                {editor}
              </aside>
            </ResizablePanel>
            <ResizableHandle withHandle className="mx-1 w-2 bg-transparent" aria-label="Resize product editor" />
            <ResizablePanel>{preview}</ResizablePanel>
          </ResizablePanelGroup>
        ) : (
          <>
            <Drawer open={open} onOpenChange={setOpen}>
              <DrawerTrigger asChild>
                <Button type="button" className="h-11 self-start">
                  <Layers3 aria-hidden="true" /> Manage products
                </Button>
              </DrawerTrigger>
              <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[90dvh]">
                <DrawerTitle className="sr-only">Manage products</DrawerTitle>
                <DrawerDescription className="sr-only">
                  Add or edit the products shown in the 3D preview.
                </DrawerDescription>
                <div className="min-h-0 overflow-y-auto">
                  {editor}
                </div>
                <DrawerFooter className="shrink-0 border-t pb-[max(1rem,env(safe-area-inset-bottom))]">
                  <DrawerClose asChild>
                    <Button type="button" variant="outline" className="h-11">Back to preview</Button>
                  </DrawerClose>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
            {preview}
          </>
        )}
      </main>
    </div>
  );
}
