declare module 'react-simple-maps' {
  import * as React from 'react';

  interface ProjectionConfig {
    scale?: number;
    center?: [number, number];
    rotate?: [number, number, number];
    parallels?: [number, number];
    precision?: number;
  }

  interface ComposableMapProps {
    projection?: string | ((width: number, height: number, config: ProjectionConfig) => unknown);
    projectionConfig?: ProjectionConfig;
    width?: number;
    height?: number;
    viewBox?: string;
    style?: React.CSSProperties;
    className?: string;
    children?: React.ReactNode;
  }

  export const ComposableMap: React.FC<ComposableMapProps>;

  interface GeographyProps {
    geography: unknown;
    style?: {
      default?: React.CSSProperties;
      hover?: React.CSSProperties;
      pressed?: React.CSSProperties;
    };
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    onClick?: () => void;
    onMouseEnter?: (event: React.MouseEvent) => void;
    onMouseMove?: (event: React.MouseEvent) => void;
    onMouseLeave?: () => void;
  }

  export const Geography: React.FC<GeographyProps>;

  interface GeographiesProps {
    geography: string | object;
    children: (props: { geographies: unknown[] }) => React.ReactNode;
  }

  export const Geographies: React.FC<GeographiesProps>;

  interface ZoomableGroupProps {
    center?: [number, number];
    zoom?: number;
    minZoom?: number;
    maxZoom?: number;
    translateExtent?: [[number, number], [number, number]];
    onMoveStart?: (event: unknown, position: { coordinates: [number, number]; zoom: number }) => void;
    onMove?: (event: unknown, position: { coordinates: [number, number]; zoom: number }) => void;
    onMoveEnd?: (event: unknown, position: { coordinates: [number, number]; zoom: number }) => void;
    className?: string;
    style?: React.CSSProperties;
    children?: React.ReactNode;
  }

  export const ZoomableGroup: React.FC<ZoomableGroupProps>;
}
