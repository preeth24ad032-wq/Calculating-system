import React from 'react';

export default function Footer() {
  return (
    <footer className="relative z-10 w-full mt-auto bg-[#e9ecef] border-t border-[#ced4da] text-[#495057] py-5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2 text-center sm:text-left">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <div>
            <strong className="text-[#003366]">Visvesvaraya Technological University (VTU)</strong>
            {' '}· “Jnana Sangama”, Belagavi - 590 018, Karnataka, India.
          </div>
          <div className="font-mono text-[11px] text-slate-600">
            SGPA = Σ(C × GP) / ΣC &nbsp;|&nbsp; CGPA = Σ(C × GP) / ΣC<sub>total</sub>
          </div>
        </div>
        <div className="text-[11px] text-[#6c757d] border-t border-[#dee2e6] pt-2 flex flex-col sm:flex-row items-center justify-between gap-1">
          <span>Student Examination Results &amp; GPA Tracking Portal (CBCS)</span>
          <span>Authenticated records are protected under private student access policies.</span>
        </div>
      </div>
    </footer>
  );
}
