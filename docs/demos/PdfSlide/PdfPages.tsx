import React, { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// react-pdf asks for the worker to be set in the module that renders its components
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface PdfPagesProps {
  url: string;

  /** Width of every page, in px */
  width: number;
  loading: React.ReactNode;
  error: React.ReactNode;
  onLoad: (pages: number) => void;
}

/** Every page of a PDF file, one under the other, with react-pdf (pdf.js). Loaded in the browser only: see PdfSlide */
export default function PdfPages({ url, width, loading, error, onLoad }: PdfPagesProps) {
  const [pages, setPages] = useState(0);

  return (
    <Document
      file={url}
      loading={loading}
      error={error}
      onLoadSuccess={({ numPages }) => {
        setPages(numPages);
        onLoad(numPages);
      }}
    >
      {Array.from({ length: pages }, (_, index) => (
        <Page key={index} pageNumber={index + 1} width={width} loading={null} />
      ))}
    </Document>
  );
}
