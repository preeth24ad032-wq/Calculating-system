import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Generate a formal VTU Grade Card / Academic Transcript PDF
 */
export function exportGradeCardPDF(studentData) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // University Header Banner
  doc.setFillColor(15, 43, 92); // VTU Royal Navy #0F2B5C
  doc.rect(0, 0, pageWidth, 28, 'F');

  // University Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('VISVESVARAYA TECHNOLOGICAL UNIVERSITY', pageWidth / 2, 12, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(245, 158, 11); // Gold accent
  doc.text('“Jnana Sangama”, Belagavi - 590018, Karnataka, India', pageWidth / 2, 18, { align: 'center' });
  doc.text('ACADEMIC GRADE CARD & PERFORMANCE REPORT (CBCS SCHEME)', pageWidth / 2, 24, { align: 'center' });

  // Student Information Box
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(12, 33, pageWidth - 24, 28, 2, 2, 'FD');

  // Left Column
  doc.setFont('helvetica', 'bold');
  doc.text('University Seat No (USN):', 16, 40);
  doc.setFont('helvetica', 'normal');
  doc.text(studentData.usn || 'N/A', 66, 40);

  doc.setFont('helvetica', 'bold');
  doc.text('Student / Candidate:', 16, 47);
  doc.setFont('helvetica', 'normal');
  doc.text(studentData.studentName || 'VTU Student', 66, 47);

  doc.setFont('helvetica', 'bold');
  doc.text('Branch / Discipline:', 16, 54);
  doc.setFont('helvetica', 'normal');
  doc.text(`${studentData.branchName || 'Engineering'} (${studentData.branchCode || ''})`, 66, 54);

  // Right Column
  doc.setFont('helvetica', 'bold');
  doc.text('Institution / College:', 115, 40);
  doc.setFont('helvetica', 'normal');
  doc.text(studentData.collegeName ? studentData.collegeName.substring(0, 38) : 'VTU Affiliated College', 115, 46);

  doc.setFont('helvetica', 'bold');
  doc.text('CBCS Scheme:', 115, 54);
  doc.setFont('helvetica', 'normal');
  doc.text(`${studentData.scheme || '2021'} Scheme CBCS`, 148, 54);

  // Summary Metrics Bar
  doc.setFillColor(15, 43, 92);
  doc.roundedRect(12, 65, pageWidth - 24, 18, 2, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);

  // CGPA
  doc.text(`CGPA: ${studentData.cgpa?.toFixed(2) || '0.00'} / 10.00`, 20, 74);
  // Percentage
  doc.text(`Percentage: ${studentData.percentageVTU?.toFixed(2) || '0.00'}%`, 75, 74);
  // Credits
  doc.text(`Total Credits: ${studentData.totalCredits || 0}`, 130, 74);
  // Classification
  doc.setFontSize(9);
  doc.setTextColor(245, 158, 11);
  doc.text(`Class: ${studentData.classification || 'Pass Class'}`, 20, 80);

  let startY = 88;

  // Add tables for each semester
  const semesters = studentData.semesters || [];

  semesters.forEach((sem) => {
    // Check if new page needed
    if (startY > pageHeight - 60) {
      doc.addPage();
      startY = 20;
    }

    // Semester Header
    doc.setTextColor(15, 43, 92);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(
      `${sem.semesterLabel || `Semester ${sem.semester}`}  |  SGPA: ${sem.sgpa?.toFixed(2) || '0.00'}  |  Semester Credits: ${sem.credits || 0}`,
      12,
      startY
    );

    const tableRows = (sem.subjects || []).map(sub => [
      sub.code || '',
      sub.name || '',
      sub.credits || 0,
      sub.cieMarks ?? '-',
      sub.seeMarks ?? '-',
      sub.totalMarks ?? '-',
      sub.grade || '-',
      sub.gradePoints ?? 0,
      sub.weightedPoints ?? 0
    ]);

    autoTable(doc, {
      startY: startY + 2,
      margin: { left: 12, right: 12 },
      head: [['Course Code', 'Course Title', 'Credits', 'CIE', 'SEE', 'Total', 'Grade', 'GP', 'Weight']],
      body: tableRows,
      theme: 'grid',
      headStyles: {
        fillColor: [30, 58, 138],
        textColor: 255,
        fontSize: 8,
        halign: 'center',
        cellPadding: 1.5
      },
      bodyStyles: {
        fontSize: 7.5,
        cellPadding: 1.5,
        textColor: [30, 41, 59]
      },
      columnStyles: {
        0: { cellWidth: 22, halign: 'center' },
        1: { cellWidth: 'auto' },
        2: { cellWidth: 14, halign: 'center' },
        3: { cellWidth: 12, halign: 'center' },
        4: { cellWidth: 12, halign: 'center' },
        5: { cellWidth: 12, halign: 'center' },
        6: { cellWidth: 14, halign: 'center' },
        7: { cellWidth: 12, halign: 'center' },
        8: { cellWidth: 14, halign: 'center' }
      },
      styles: {
        overflow: 'linebreak'
      }
    });

    startY = doc.lastAutoTable.finalY + 8;
  });

  // Disclaimer & Verification Footer
  const footerY = Math.min(startY + 4, pageHeight - 20);
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'italic');
  doc.text(
    'Disclaimer: This Grade Card is auto-generated by VTU GPA Tracker for academic evaluation and planning purposes.',
    pageWidth / 2,
    footerY,
    { align: 'center' }
  );
  doc.text(
    `Official Formula: SGPA = Σ(Ci × GPi)/ΣCi  |  CGPA = Σ(Ci × GPi)/ΣCi  |  Percentage = (CGPA - 0.75) × 10  |  Generated on ${new Date().toLocaleDateString('en-IN')}`,
    pageWidth / 2,
    footerY + 4,
    { align: 'center' }
  );

  // Save the PDF
  const filename = `VTU_${studentData.usn || 'GradeCard'}_Report.pdf`;
  doc.save(filename);
}
