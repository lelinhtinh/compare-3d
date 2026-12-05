import { ProductBoxProps } from '@/common/types';
import { convertToMM } from '@/utils/convertToMM';
import { Box, Edges, Html } from '@react-three/drei';
import { useState } from 'react';

function ProductBox({ product, position, scaleFactor }: ProductBoxProps) {
  const { width, height, length, unit, color } = product;

  const boxWidth = convertToMM(width!, unit) * scaleFactor;
  const boxHeight = convertToMM(height!, unit) * scaleFactor;
  const boxLength = convertToMM(length!, unit) * scaleFactor;

  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <group>
      <Box
        position={position}
        material-color={color}
        args={[boxWidth, boxHeight, boxLength]}
        onPointerOver={() => setShowTooltip(true)}
        onPointerOut={() => setShowTooltip(false)}
      >
        <Edges visible scale={1} color="black" />
      </Box>
      {showTooltip && (
        <Html position={position} center style={{ pointerEvents: 'none' }}>
          <div className="flex max-w-50 items-center gap-2 rounded-lg border bg-popover px-2.5 py-1.5 text-xs font-medium text-popover-foreground shadow-md">
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-full border"
              style={{ backgroundColor: color }}
            />
            <span className="wrap-anywhere">{product.name}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

export default ProductBox;
