import { PDFDocument } from 'pdf-lib';

// แสดงชื่อไฟล์ที่เลือกบนหน้าจอ
document.getElementById('pdfInput').addEventListener('change', (e) => {
  document.getElementById('pdfName').innerText = e.target.files[0] ? e.target.files[0].name : 'ยังไม่ได้เลือกไฟล์';
});
document.getElementById('watermarkInput').addEventListener('change', (e) => {
  document.getElementById('wmName').innerText = e.target.files[0] ? e.target.files[0].name : 'ยังไม่ได้เลือกไฟล์';
});

document.getElementById('processBtn').addEventListener('click', async () => {
  const pdfInput = document.getElementById('pdfInput').files[0];
  const watermarkInput = document.getElementById('watermarkInput').files[0];
  const statusDiv = document.getElementById('status');

  if (!pdfInput || !watermarkInput) {
    alert('กรุณาเลือกให้ครบทั้งสองไฟล์ก่อนนะคะคุณกฤษฏ์');
    return;
  }

  statusDiv.innerText = '⏳ กำลังประมวลผลไฟล์...';

  try {
    const pdfBytes = await pdfInput.arrayBuffer();
    const watermarkBytes = await watermarkInput.arrayBuffer();

    const mainPdfDoc = await PDFDocument.load(pdfBytes);
    const watermarkPdfDoc = await PDFDocument.load(watermarkBytes);

    const [watermarkPage] = await mainPdfDoc.embedPdf(watermarkPdfDoc.getPages()[0]);

    const pages = mainPdfDoc.getPages();
    for (const page of pages) {
      const { width, height } = page.getSize();
      page.drawPage(watermarkPage, { x: 0, y: 0, width: width, height: height });
    }

    const modifiedPdfBytes = await mainPdfDoc.save();
    const blob = new Blob([modifiedPdfBytes], { type: 'application/pdf' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `watermarked_${pdfInput.name}`;
    link.click();

    statusDiv.innerText = '✅ สำเร็จ! ดาวน์โหลดเรียบร้อยแล้วค่ะ';
  } catch (error) {
    console.error(error);
    statusDiv.innerText = '❌ เกิดข้อผิดพลาด ลองตรวจสอบไฟล์ดูอีกครั้งนะคะ';
  }
});