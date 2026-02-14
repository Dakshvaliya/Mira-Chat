export function GrainOverlay() {
  // Generate noise SVG as base64 data URI
  const noiseSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">
    <filter id="noise">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <rect width="200" height="200" filter="url(#noise)" opacity="1"/>
  </svg>`;
  
  const noiseDataUri = `data:image/svg+xml;base64,${btoa(noiseSvg)}`;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-[9999]"
      style={{
        opacity: 0.03,
        backgroundImage: `url("${noiseDataUri}")`,
        backgroundRepeat: 'repeat',
        backgroundSize: '200px 200px',
      }}
    />
  );
}
