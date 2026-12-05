import { Position, PreviewProps } from '@/common/types';
import { calculateSceneParameters } from '@/helpers/calculateSceneParameters';
import { OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Box, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import ProductBox from './ProductBox';
import { Button } from './ui/button';

function Preview({ products }: PreviewProps) {
  const { scaleFactor, positions } = useMemo(
    () => calculateSceneParameters(products),
    [products]
  );
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const [webglAvailable, setWebglAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    const context = document.createElement('canvas').getContext('webgl2');
    setWebglAvailable(context !== null);
    context?.getExtension('WEBGL_lose_context')?.loseContext();
  }, []);

  function resetView() {
    const orbit = controls.current;
    if (!orbit) return;

    // Consume any remaining rotation or pan before restoring the initial view.
    const damping = orbit.enableDamping;
    orbit.enableDamping = false;
    orbit.update();
    orbit.reset();
    orbit.enableDamping = damping;
  }

  return (
    <section
      aria-labelledby="preview-title"
      className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border bg-card"
    >
      <header className="flex min-h-14 shrink-0 items-center justify-between gap-2 border-b px-4">
        <h2 id="preview-title" className="flex items-center gap-2 text-sm font-semibold">
          <Box className="size-4 text-primary" aria-hidden="true" /> 3D preview
        </h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9"
          disabled={!webglAvailable}
          onClick={resetView}
        >
          <RotateCcw aria-hidden="true" /> Reset view
        </Button>
      </header>

      <div className="relative isolate min-h-0 flex-1 bg-muted/50 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:20px_20px] dark:bg-background/40">
        {webglAvailable && (
          <Canvas
            camera={{ position: [5, 5, 10], fov: 50 }}
            frameloop="demand"
          >
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 10]} intensity={0.7} />
            {products.map((product, index) => (
              <ProductBox
                key={product.name}
                product={product}
                position={(positions[index] as Position) || [0, 0, 0]}
                scaleFactor={scaleFactor}
              />
            ))}
            <gridHelper args={[20, 20, '#7889ad', '#a6b4d1']} material-transparent material-opacity={0.3} />
            <OrbitControls ref={controls} />
          </Canvas>
        )}
        {(webglAvailable === false || (webglAvailable && products.length === 0)) && (
          <div className="pointer-events-none absolute inset-x-4 top-1/3 flex justify-center">
            <div className="max-w-64 rounded-xl border bg-card/95 px-5 py-4 text-center shadow-sm">
              <Box className="mx-auto mb-2 size-6 text-primary" aria-hidden="true" />
              <p className="text-sm font-semibold">
                {webglAvailable ? 'Nothing to compare yet' : '3D preview unavailable'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {webglAvailable
                  ? 'Add a product to see its dimensions as a 3D block.'
                  : 'This browser cannot start WebGL. You can still compare dimensions in the product list.'}
              </p>
            </div>
          </div>
        )}
      </div>

      {webglAvailable && (
        <footer className="flex min-h-10 shrink-0 items-center border-t px-4 text-xs text-muted-foreground">
          <p className="hidden md:block">Drag to rotate · Scroll to zoom · Right-drag to pan</p>
          <p className="md:hidden">Drag to rotate · Pinch to zoom</p>
        </footer>
      )}
    </section>
  );
}

export default Preview;
