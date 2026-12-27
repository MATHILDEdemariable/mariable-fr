// Fond de plan du plan de table : un PDF (1re page) ou une image devient une image JPEG légère
export interface FloorPlanImage {
  blob: Blob;
  /** hauteur / largeur de l'image */
  ratio: number;
}

export const FLOOR_PLAN_MAX_FILE_SIZE = 15 * 1024 * 1024;
const FLOOR_PLAN_MAX_SIDE = 2200;

export const isFloorPlanFileAccepted = (file: Pick<File, 'type' | 'size' | 'name'>): boolean => {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  const isImage = file.type.startsWith('image/');
  return (isPdf || isImage) && file.size > 0 && file.size <= FLOOR_PLAN_MAX_FILE_SIZE;
};

/** Taille de rendu : le plus grand côté est ramené à la limite, sans jamais agrandir */
export const fitFloorPlanSize = (width: number, height: number, maxSide = FLOOR_PLAN_MAX_SIDE) => {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
};

const canvasToJpeg = (canvas: HTMLCanvasElement): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Conversion du plan impossible'))), 'image/jpeg', 0.88);
  });

const renderPdfFirstPage = async (file: File): Promise<HTMLCanvasElement> => {
  const pdfjs: any = await import('pdfjs-dist/legacy/build/pdf.mjs');
  // Chargé à la demande : le lecteur PDF ne s'évalue que dans le navigateur, au moment de l'import d'un plan
  const { default: pdfWorkerUrl } = await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
  const pdfDocument = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
  try {
    const page = await pdfDocument.getPage(1);
    const baseViewport = page.getViewport({ scale: 1 });
    const scale = FLOOR_PLAN_MAX_SIDE / Math.max(baseViewport.width, baseViewport.height);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas indisponible');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: context, viewport }).promise;
    return canvas;
  } finally {
    await pdfDocument.destroy();
  }
};

const renderImage = async (file: File): Promise<HTMLCanvasElement> => {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Image illisible'));
      element.src = objectUrl;
    });
    const size = fitFloorPlanSize(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas indisponible');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, size.width, size.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
};

export const fileToFloorPlanImage = async (file: File): Promise<FloorPlanImage> => {
  if (!isFloorPlanFileAccepted(file)) throw new Error('Fichier non accepté');
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  const canvas = isPdf ? await renderPdfFirstPage(file) : await renderImage(file);
  return { blob: await canvasToJpeg(canvas), ratio: canvas.height / canvas.width };
};
