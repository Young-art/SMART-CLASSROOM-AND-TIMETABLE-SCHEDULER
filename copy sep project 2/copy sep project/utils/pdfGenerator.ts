
declare const jspdf: any;
declare const html2canvas: any;

export const generatePdf = (elementId: string, fileName: string) => {
  const { jsPDF } = jspdf;
  const input = document.getElementById(elementId);

  if (!input) {
    console.error(`Element with id "${elementId}" not found.`);
    return;
  }

  html2canvas(input, { scale: 2 }).then((canvas: HTMLCanvasElement) => {
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('l', 'mm', 'a4'); // Landscape, millimeters, A4
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const ratio = canvasWidth / canvasHeight;
    const width = pdfWidth;
    const height = width / ratio;

    // If height is bigger than page, scale down
    let finalHeight = height;
    let finalWidth = width;
    if (height > pdfHeight) {
        finalHeight = pdfHeight;
        finalWidth = finalHeight * ratio;
    }

    const x = (pdfWidth - finalWidth) / 2;
    const y = (pdfHeight - finalHeight) / 2;

    pdf.addImage(imgData, 'PNG', x, y, finalWidth, finalHeight);
    pdf.save(`${fileName}.pdf`);
  });
};
